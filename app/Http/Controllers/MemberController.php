<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\MembershipStatus;
use App\Enums\MembershipType;
use App\Http\Requests\StoreMemberRequest;
use App\Http\Requests\UpdateMemberRequest;
use App\Http\Resources\MemberResource;
use App\Models\ChurchSetting;
use App\Models\Family;
use App\Models\FollowUp;
use App\Models\Group;
use App\Models\Member;
use App\Models\MemberNote;
use App\Permissions\Permission;
use App\Services\Visitors\VisitorPipelineService;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class MemberController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Member::class);

        $filters = $this->validatedFilters($request);
        $perPage = $this->validatedPerPage($request);
        $settings = $this->settingsPayload($request);

        $members = Member::query()
            ->select([
                'id',
                'member_number',
                'first_name',
                'last_name',
                'middle_name',
                'gender',
                'email',
                'phone',
                'city',
                'state',
                'membership_status',
                'membership_type',
                'joined_at',
                'profile_photo_path',
                'date_of_birth',
                'family_id',
            ])
            ->filter($filters)
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('app/members', [
            'members' => MemberResource::collection($members->items())->resolve(),
            'pagination' => [
                'current_page' => $members->currentPage(),
                'last_page' => $members->lastPage(),
                'per_page' => $members->perPage(),
                'total' => $members->total(),
                'from' => $members->firstItem(),
                'to' => $members->lastItem(),
            ],
            'filters' => [
                ...$filters,
                'per_page' => $perPage,
            ],
            'stats' => fn (): array => $this->buildStats($request),
            'groups' => fn (): array => Group::query()
                ->active()
                ->orderBy('name')
                ->get(['id', 'name'])
                ->toArray(),
            'families' => fn (): array => Family::query()
                ->orderBy('name')
                ->get(['id', 'name'])
                ->toArray(),
            'settings' => $settings,
            'can' => [
                'create' => $request->user()?->can('create', Member::class) ?? false,
                'export' => $request->user()?->can('export', Member::class) ?? false,
            ],
        ]);
    }

    public function create(): void
    {
        //
    }

    public function store(StoreMemberRequest $request): RedirectResponse
    {
        Gate::authorize('create', Member::class);

        $member = Member::query()->create([
            ...$request->validated(),
            'church_id' => $request->user()?->church_id,
            'added_by' => $request->user()?->id,
        ]);

        return to_route('members.index')->with('success', sprintf(
            'Member %s was created.',
            $member->display_name,
        ));
    }

    public function exportMembers(Request $request): StreamedResponse
    {
        Gate::authorize('export', Member::class);

        $idsValidated = $request->validate([
            'ids' => ['nullable', 'array', 'max:500'],
            'ids.*' => ['uuid'],
        ]);

        $ids = $idsValidated['ids'] ?? [];

        $query = Member::query()
            ->orderBy('last_name')
            ->orderBy('first_name');

        if ($ids !== []) {
            $query->whereIn('id', $ids);
        } else {
            $query->filter($this->validatedFilters($request));
        }

        $members = $query->get([
            'member_number',
            'first_name',
            'last_name',
            'email',
            'phone',
            'membership_status',
            'membership_type',
            'joined_at',
            'created_at',
        ]);

        $filename = 'members-'.now()->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($members): void {
            $stream = fopen('php://output', 'wb');

            if ($stream === false) {
                return;
            }

            fputcsv($stream, [
                'Member Number',
                'First Name',
                'Last Name',
                'Email',
                'Phone',
                'Status',
                'Type',
                'Joined At',
                'Created At',
            ],
                escape: '\\');

            foreach ($members as $member) {
                fputcsv($stream, [
                    $member->member_number,
                    $member->first_name,
                    $member->last_name,
                    $member->email,
                    $member->phone,
                    $member->membership_status?->value,
                    $member->membership_type?->value,
                    $member->joined_at?->toDateString(),
                    $member->created_at?->toDateTimeString(),
                ],
                    escape: '\\');
            }

            fclose($stream);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function show(Member $member): Response
    {
        Gate::authorize('view', $member);

        $hasLinkedUserAccount = $member->user_id !== null;
        $canDelete = (request()->user()?->can('delete', $member) ?? false) && ! $hasLinkedUserAccount;

        $member->load([
            'family:id,name',
            'groups:id,name,type',
        ]);

        $notes = MemberNote::query()
            ->where('member_id', $member->id)
            ->where('church_id', $member->church_id)
            ->with('author:id,name')
            ->latest()
            ->get();

        return Inertia::render('app/members/show', [
            'member' => $this->memberDetails($member),
            'notes' => $notes->map(fn (MemberNote $note): array => [
                'id' => $note->id,
                'type' => $note->type,
                'content' => $note->content,
                'is_private' => $note->is_private,
                'author_name' => $note->author?->name,
                'created_at' => $note->created_at?->toDateTimeString(),
                'updated_at' => $note->updated_at?->toDateTimeString(),
            ])->values()->all(),
            'activity' => [
                'groups' => $member->groups->map(fn (Group $group): array => [
                    'id' => $group->id,
                    'name' => $group->name,
                    'type' => $group->type?->value,
                    'role' => $group->pivot?->role,
                    'joined_at' => $group->pivot?->joined_at,
                ])->values()->all(),
            ],
            'attendance' => [
                'attended_count' => $member->attendances()
                    ->whereIn('status', ['present', 'late'])
                    ->count(),
                'last_services' => $member->attendances()
                    ->with('service:id,name,service_date')
                    ->whereIn('status', ['present', 'late'])
                    ->latest()
                    ->limit(5)
                    ->get()
                    ->map(fn ($a) => [
                        'id' => $a->service->id,
                        'name' => $a->service->name,
                        'date' => $a->service->service_date,
                        'status' => $a->status->value,
                    ]),
            ],
            'pipeline' => $member->pipeline_stage ? [
                'stage' => $member->pipeline_stage->value,
                'stage_label' => $member->pipeline_stage->label(),
                'stage_suggestion' => $member->pipeline_stage_suggestion?->value,
                'stage_suggestion_label' => $member->pipeline_stage_suggestion?->label(),
                'first_visit_at' => $member->first_visit_at?->toDateString(),
                'visit_count' => app(VisitorPipelineService::class)->resolvedVisitCount($member),
                'referral_source' => $member->referral_source?->value,
                'referral_source_label' => $member->referral_source?->label(),
                'referral_source_detail' => $member->referral_source_detail,
                'last_follow_up_at' => $member->last_follow_up_at?->toDateString(),
            ] : null,
            'followUps' => Inertia::defer(fn () => FollowUp::withoutGlobalScopes()
                ->where('member_id', $member->id)
                ->where('church_id', $member->church_id)
                ->with(['assignedTo:id,name', 'createdBy:id,name'])
                ->latest()
                ->limit(10)
                ->get()
                ->map(fn (FollowUp $f) => [
                    'id' => $f->id,
                    'type' => $f->type->value,
                    'type_label' => $f->type->label(),
                    'priority' => $f->priority->value,
                    'priority_color' => $f->priority->color(),
                    'status' => $f->status->value,
                    'status_label' => $f->status->label(),
                    'subject' => $f->subject,
                    'notes' => $f->notes,
                    'outcome_notes' => $f->outcome_notes,
                    'due_date' => $f->due_date?->toDateString(),
                    'completed_at' => $f->completed_at?->toDateTimeString(),
                    'assigned_to' => $f->assignedTo ? ['id' => $f->assignedTo->id, 'name' => $f->assignedTo->name] : null,
                    'created_by' => $f->createdBy ? ['id' => $f->createdBy->id, 'name' => $f->createdBy->name] : null,
                    'is_overdue' => $f->isOverdue(),
                ])->all(),
                'follow_ups',
            ),
            'can' => [
                'update' => request()->user()?->can('update', $member) ?? false,
                'manageNotes' => request()->user()?->can('manageNotes', $member) ?? false,
                'manage_pipeline' => request()->user()?->hasPermission(Permission::VISITORS_MANAGE) ?? false,
                'delete' => $canDelete,
                'delete_blocked_reason' => $hasLinkedUserAccount
                    ? 'This member is linked to a user account. Unlink the account before deletion.'
                    : null,
            ],
        ]);
    }

    public function edit(Member $member): Response
    {
        Gate::authorize('update', $member);

        $member->load('family:id,name');

        return Inertia::render('app/members/edit', [
            'member' => $this->memberDetails($member),
            'families' => Family::query()
                ->orderBy('name')
                ->get(['id', 'name'])
                ->toArray(),
        ]);
    }

    public function update(UpdateMemberRequest $request, Member $member): RedirectResponse
    {
        Gate::authorize('update', $member);

        $member->update($request->validated());

        return $this->redirectBackToMember($member)->with('success', sprintf(
            'Member %s was updated.',
            $member->display_name,
        ));
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        Gate::authorize('viewAny', Member::class);

        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1', 'max:200'],
            'ids.*' => ['uuid'],
        ]);

        $members = Member::query()
            ->whereIn('id', $validated['ids'])
            ->get();

        $deleted = 0;
        $skipped = 0;

        foreach ($members as $member) {
            if (! ($request->user()?->can('delete', $member) ?? false)) {
                $skipped++;

                continue;
            }

            if ($member->user_id !== null) {
                $skipped++;

                continue;
            }

            $member->delete();
            $deleted++;
        }

        $message = match (true) {
            $deleted > 0 && $skipped === 0 => sprintf(
                '%d %s deleted.',
                $deleted,
                $deleted === 1 ? 'member' : 'members',
            ),
            $deleted > 0 && $skipped > 0 => sprintf(
                '%d deleted, %d skipped (linked accounts or missing permission).',
                $deleted,
                $skipped,
            ),
            default => 'No members were deleted.',
        };

        $type = $deleted > 0 ? 'success' : 'error';

        return back(303)->with($type, $message);
    }

    public function destroy(Member $member): RedirectResponse
    {
        Gate::authorize('delete', $member);

        if ($member->user_id !== null) {
            return $this->redirectBackToMember($member)->with(
                'error',
                'This member is linked to a user account. Unlink the account before deletion.',
            );
        }

        $memberName = $member->display_name;
        $member->delete();

        return to_route('members.index')->with('success', sprintf(
            'Member %s was deleted.',
            $memberName,
        ));
    }

    public function storeNote(Request $request, Member $member): RedirectResponse
    {
        Gate::authorize('manageNotes', $member);

        $validated = $request->validate([
            'type' => ['required', 'string', 'max:50'],
            'content' => ['required', 'string', 'max:5000'],
            'is_private' => ['nullable', 'boolean'],
        ]);

        MemberNote::query()->create([
            'church_id' => $member->church_id,
            'member_id' => $member->id,
            'author_id' => $request->user()?->id,
            'type' => $validated['type'],
            'content' => $validated['content'],
            'is_private' => (bool) ($validated['is_private'] ?? false),
        ]);

        return $this->redirectBackToMember($member)->with('success', 'Note added.');
    }

    public function updateNote(Request $request, Member $member, MemberNote $note): RedirectResponse
    {
        Gate::authorize('manageNotes', $member);

        if ($note->member_id !== $member->id || $note->church_id !== $member->church_id) {
            abort(404);
        }

        $validated = $request->validate([
            'type' => ['required', 'string', 'max:50'],
            'content' => ['required', 'string', 'max:5000'],
            'is_private' => ['nullable', 'boolean'],
        ]);

        $note->update([
            'type' => $validated['type'],
            'content' => $validated['content'],
            'is_private' => (bool) ($validated['is_private'] ?? false),
        ]);

        return $this->redirectBackToMember($member)->with('success', 'Note updated.');
    }

    public function destroyNote(Member $member, MemberNote $note): RedirectResponse
    {
        Gate::authorize('manageNotes', $member);

        if ($note->member_id !== $member->id || $note->church_id !== $member->church_id) {
            abort(404);
        }

        $note->forceDelete();

        return $this->redirectBackToMember($member)->with('success', 'Note deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validatedFilters(Request $request): array
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'string', 'in:'.implode(',', MembershipStatus::values())],
            'type' => ['nullable', 'string', 'in:'.implode(',', MembershipType::values())],
            'gender' => ['nullable', 'string', 'in:male,female,other'],
            'group_id' => ['nullable', 'uuid'],
            'family_id' => ['nullable', 'uuid'],
            'joined_period' => ['nullable', 'string', 'in:past_7_days,past_1_month,past_3_months,past_quarter,custom'],
            'joined_from' => ['nullable', 'date'],
            'joined_to' => ['nullable', 'date', 'after_or_equal:joined_from'],
        ]);

        // Drop null/empty entries so the frontend mirrors exactly what's applied.
        return array_filter(
            $validated,
            static fn ($v): bool => $v !== null && $v !== '',
        );
    }

    private function validatedPerPage(Request $request): int
    {
        $validated = $request->validate([
            'per_page' => ['nullable', 'integer', 'in:15,30,50,100'],
        ]);

        return (int) ($validated['per_page'] ?? 15);
    }

    /**
     * @return array{total:int, active:int, visitors:int, new_this_month:int}
     */
    private function buildStats(Request $request): array
    {
        $monthStart = CarbonImmutable::now($this->churchTimezone($request))->startOfMonth();

        $stats = Member::query()
            ->selectRaw('COUNT(*) as total')
            ->selectRaw(
                'SUM(CASE WHEN membership_status = ? THEN 1 ELSE 0 END) as active',
                [MembershipStatus::Active->value],
            )
            ->selectRaw(
                'SUM(CASE WHEN membership_status = ? THEN 1 ELSE 0 END) as visitors',
                [MembershipStatus::Visitor->value],
            )
            ->selectRaw(
                'SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) as new_this_month',
                [$monthStart],
            )
            ->first();

        return [
            'total' => (int) ($stats?->total ?? 0),
            'active' => (int) ($stats?->active ?? 0),
            'visitors' => (int) ($stats?->visitors ?? 0),
            'new_this_month' => (int) ($stats?->new_this_month ?? 0),
        ];
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    private function settingsPayload(Request $request): array
    {
        $church = $request->user()?->church;
        $setting = $church?->resolveSetting();

        return [
            'membership' => [
                'default_membership_status' => $setting?->default_membership_status
                    ?? ChurchSetting::MEMBERSHIP_DEFAULTS['default_membership_status'],
                'default_membership_type' => $setting?->default_membership_type
                    ?? ChurchSetting::MEMBERSHIP_DEFAULTS['default_membership_type'],
                'required_member_fields' => $setting?->required_member_fields
                    ?? ChurchSetting::MEMBERSHIP_DEFAULTS['required_member_fields'],
                'custom_member_fields' => $setting?->custom_member_fields
                    ?? ChurchSetting::MEMBERSHIP_DEFAULTS['custom_member_fields'],
            ],
            'localization' => [
                'timezone' => $church?->timezone ?? config('app.timezone', 'UTC'),
                'currency' => $church?->currency ?? 'NGN',
                'date_format' => $setting?->date_format ?? ChurchSetting::LOCALIZATION_DEFAULTS['date_format'],
                'time_format' => $setting?->time_format ?? ChurchSetting::LOCALIZATION_DEFAULTS['time_format'],
                'locale' => $setting?->locale ?? ChurchSetting::LOCALIZATION_DEFAULTS['locale'],
            ],
        ];
    }

    private function churchTimezone(Request $request): string
    {
        return $request->user()?->church?->timezone ?? config('app.timezone', 'UTC');
    }

    /**
     * @return array<string, mixed>
     */
    private function memberDetails(Member $member): array
    {
        return [
            ...MemberResource::make($member)->resolve(),
            'address' => $member->address,
            'date_of_birth' => $member->date_of_birth?->toDateString(),
            'family' => $member->family ? [
                'id' => $member->family->id,
                'name' => $member->family->name,
            ] : null,
        ];
    }

    private function redirectBackToMember(Member $member): RedirectResponse
    {
        $previousUrl = url()->previous();

        if ($previousUrl === '' || $previousUrl === null) {
            return to_route('members.show', $member);
        }

        return redirect()->to($previousUrl);
    }
}
