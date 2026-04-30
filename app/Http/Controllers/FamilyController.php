<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\MembershipStatus;
use App\Enums\MembershipType;
use App\Http\Requests\ArchiveFamilyRequest;
use App\Http\Requests\AttachFamilyMemberRequest;
use App\Http\Requests\StoreFamilyMemberRequest;
use App\Http\Requests\StoreFamilyRequest;
use App\Http\Requests\UpdateFamilyRequest;
use App\Models\ChurchSetting;
use App\Models\Family;
use App\Models\Member;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class FamilyController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Family::class);

        $filters = $this->validatedFilters($request);
        $perPage = $this->validatedPerPage($request);

        $families = Family::query()
            ->filter($filters)
            ->with(['head:id,first_name,last_name,email,phone'])
            ->withCount('members')
            ->orderByDesc('is_archived')
            ->orderBy('name')
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('app/families', [
            'families' => collect($families->items())
                ->map(fn (Family $family): array => $this->familyIndexRow($family))
                ->values()
                ->all(),
            'pagination' => [
                'current_page' => $families->currentPage(),
                'last_page' => $families->lastPage(),
                'per_page' => $families->perPage(),
                'total' => $families->total(),
                'from' => $families->firstItem(),
                'to' => $families->lastItem(),
            ],
            'filters' => [
                ...$filters,
                'per_page' => $perPage,
            ],
            'stats' => fn (): array => [
                'total' => Family::query()->count(),
                'active' => Family::query()->where('is_archived', false)->count(),
                'archived' => Family::query()->where('is_archived', true)->count(),
                'incomplete' => Family::query()
                    ->where(function ($query): void {
                        $query
                            ->whereNull('head_id')
                            ->orWhere(function ($contact): void {
                                $contact->whereNull('primary_phone')->whereNull('primary_email');
                            })
                            ->orWhereDoesntHave('members');
                    })
                    ->count(),
            ],
            'can' => [
                'create' => $request->user()?->can('create', Family::class) ?? false,
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        Gate::authorize('create', Family::class);

        return Inertia::render('app/families/create', [
            'form' => $this->familyFormPayload($request),
        ]);
    }

    public function store(StoreFamilyRequest $request): RedirectResponse
    {
        Gate::authorize('create', Family::class);

        $family = Family::query()->create([
            ...$request->validated(),
            'church_id' => $request->user()?->church_id,
            'is_archived' => false,
        ]);

        return to_route('families.show', $family)->with('success', sprintf(
            'Family %s was created.',
            $family->name,
        ));
    }

    public function show(Family $family): Response
    {
        Gate::authorize('view', $family);

        $family->load([
            'head:id,first_name,last_name,email,phone',
            'archivedBy:id,name',
            'members:id,family_id,first_name,last_name,email,phone,membership_status,membership_type,date_of_birth,joined_at',
        ]);

        $members = $family->members()
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->get();

        $availableMembers = Member::query()
            ->where('id', '!=', $family->head_id)
            ->where(function ($query) use ($family): void {
                $query
                    ->whereNull('family_id')
                    ->orWhere('family_id', '!=', $family->id);
            })
            ->orderByRaw('case when family_id is null then 0 else 1 end')
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->limit(250)
            ->get([
                'id',
                'family_id',
                'first_name',
                'last_name',
                'email',
                'phone',
                'membership_status',
            ]);

        $familyNameById = Family::query()
            ->whereIn('id', $availableMembers->pluck('family_id')->filter()->unique()->values()->all())
            ->pluck('name', 'id');

        return Inertia::render('app/families/show', [
            'family' => $this->familyDetailsPayload(
                $family
                    ->fresh(['head:id,first_name,last_name,email,phone', 'archivedBy:id,name'])
                    ->loadCount('members'),
            ),
            'members' => $members->map(fn (Member $member): array => $this->familyMemberPayload($member, $family))->values()->all(),
            'available_members' => $availableMembers->map(fn (Member $member): array => [
                'id' => $member->id,
                'display_name' => $member->display_name,
                'email' => $member->email,
                'phone' => $member->phone,
                'membership_status' => $member->membership_status?->value,
                'current_family' => $member->family_id ? [
                    'id' => $member->family_id,
                    'name' => $familyNameById[$member->family_id] ?? 'Current family',
                ] : null,
            ])->values()->all(),
            'head_options' => $members->map(fn (Member $member): array => [
                'id' => $member->id,
                'display_name' => $member->display_name,
            ])->values()->all(),
            'form' => $this->familyFormPayload(request()),
            'can' => [
                'update' => request()->user()?->can('update', $family) ?? false,
                'archive' => request()->user()?->can('archive', $family) ?? false,
            ],
        ]);
    }

    public function edit(Family $family): Response
    {
        Gate::authorize('update', $family);

        return Inertia::render('app/families/edit', [
            'family' => $this->familyEditPayload($family),
            'head_options' => $family->members()
                ->orderBy('last_name')
                ->orderBy('first_name')
                ->get(['id', 'first_name', 'last_name'])
                ->map(fn (Member $member): array => [
                    'id' => $member->id,
                    'display_name' => $member->display_name,
                ])
                ->values()
                ->all(),
            'form' => $this->familyFormPayload(request()),
        ]);
    }

    public function update(UpdateFamilyRequest $request, Family $family): RedirectResponse
    {
        Gate::authorize('update', $family);

        $family->update($request->validated());

        return to_route('families.show', $family)->with('success', sprintf(
            'Family %s was updated.',
            $family->name,
        ));
    }

    public function attachMember(AttachFamilyMemberRequest $request, Family $family): RedirectResponse
    {
        Gate::authorize('update', $family);

        if ($family->is_archived) {
            return back()->with('error', 'Archived families cannot accept new members.');
        }

        $member = Member::query()->findOrFail($request->validated('member_id'));
        $replaceExistingFamily = (bool) $request->validated('replace_existing_family', false);

        if ($member->family_id !== null && $member->family_id !== $family->id && ! $replaceExistingFamily) {
            return back()->withErrors([
                'member_id' => sprintf(
                    '%s already belongs to another family. Confirm move before linking.',
                    $member->display_name,
                ),
            ]);
        }

        DB::transaction(function () use ($member, $family, $request): void {
            $member->update(['family_id' => $family->id]);

            if ($family->head_id === null || (bool) $request->validated('make_head', false)) {
                $family->update(['head_id' => $member->id]);
            }
        });

        return back()->with('success', sprintf(
            '%s was linked to %s.',
            $member->display_name,
            $family->name,
        ));
    }

    public function storeMember(StoreFamilyMemberRequest $request, Family $family): RedirectResponse
    {
        Gate::authorize('update', $family);

        if ($family->is_archived) {
            return back()->with('error', 'Archived families cannot accept new members.');
        }

        $settings = $request->user()?->church?->setting()->firstOrCreate([]);
        $validated = $request->validated();

        $member = Member::query()->create([
            'church_id' => $request->user()?->church_id,
            'family_id' => $family->id,
            'added_by' => $request->user()?->id,
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            'email' => $validated['email'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'membership_status' => $validated['membership_status']
                ?? $settings?->default_membership_status
                ?? ChurchSetting::MEMBERSHIP_DEFAULTS['default_membership_status'],
            'membership_type' => $validated['membership_type']
                ?? $settings?->default_membership_type
                ?? ChurchSetting::MEMBERSHIP_DEFAULTS['default_membership_type'],
            'joined_at' => $validated['joined_at'] ?? null,
        ]);

        if ($family->head_id === null || (bool) ($validated['make_head'] ?? false)) {
            $family->update(['head_id' => $member->id]);
        }

        return back()->with('success', sprintf(
            'Member %s was added to %s.',
            $member->display_name,
            $family->name,
        ));
    }

    public function detachMember(Family $family, Member $member): RedirectResponse
    {
        Gate::authorize('update', $family);

        if ($member->family_id !== $family->id) {
            abort(404);
        }

        DB::transaction(function () use ($family, $member): void {
            $member->update(['family_id' => null]);

            if ($family->head_id === $member->id) {
                $family->update(['head_id' => null]);
            }
        });

        return back()->with('success', sprintf(
            '%s was removed from %s.',
            $member->display_name,
            $family->name,
        ));
    }

    public function archive(ArchiveFamilyRequest $request, Family $family): RedirectResponse
    {
        Gate::authorize('archive', $family);

        $archiveNote = trim((string) $request->validated('archive_note', ''));
        $notes = $family->notes;

        if ($archiveNote !== '') {
            $timestamp = now()->format('Y-m-d H:i');
            $notes = trim(
                ($notes ? "{$notes}\n\n" : '')
                ."Archived on {$timestamp}: {$archiveNote}",
            );
        }

        $family->update([
            'is_archived' => true,
            'archived_at' => now(),
            'archived_by' => $request->user()?->id,
            'notes' => $notes,
        ]);

        return to_route('families.index')->with('success', sprintf(
            'Family %s was archived.',
            $family->name,
        ));
    }

    /**
     * @return array<string, mixed>
     */
    private function validatedFilters(Request $request): array
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'string', 'in:active,archived,incomplete'],
            'state' => ['nullable', 'string', 'max:120'],
            'size' => ['nullable', 'string', 'in:1,2_4,5_plus'],
        ]);

        return array_filter(
            $validated,
            static fn (mixed $value): bool => $value !== null && $value !== '',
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
     * @return array<string, mixed>
     */
    private function familyIndexRow(Family $family): array
    {
        return [
            'id' => $family->id,
            'name' => $family->name,
            'head' => $family->head ? [
                'id' => $family->head->id,
                'display_name' => $family->head->display_name,
            ] : null,
            'member_count' => $family->members_count ?? $family->member_count,
            'primary_contact' => [
                'phone' => $family->primary_phone,
                'email' => $family->primary_email,
            ],
            'address' => $family->fullAddress(),
            'state' => $family->state,
            'status_flags' => $family->statusFlags(),
            'is_archived' => $family->is_archived,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function familyDetailsPayload(Family $family): array
    {
        return [
            'id' => $family->id,
            'name' => $family->name,
            'preferred_salutation' => $family->preferred_salutation,
            'primary_phone' => $family->primary_phone,
            'primary_email' => $family->primary_email,
            'address_line_one' => $family->address_line_one,
            'address_line_two' => $family->address_line_two,
            'city' => $family->city,
            'state' => $family->state,
            'country' => $family->country,
            'address' => $family->fullAddress(),
            'notes' => $family->notes,
            'tags' => $family->tags ?? [],
            'head' => $family->head ? [
                'id' => $family->head->id,
                'display_name' => $family->head->display_name,
                'email' => $family->head->email,
                'phone' => $family->head->phone,
            ] : null,
            'member_count' => $family->members_count ?? $family->member_count,
            'status_flags' => $family->statusFlags(),
            'is_archived' => $family->is_archived,
            'archived_at' => $family->archived_at?->toDateTimeString(),
            'archived_by_name' => $family->archivedBy?->name,
            'created_at' => $family->created_at?->toDateTimeString(),
            'updated_at' => $family->updated_at?->toDateTimeString(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function familyEditPayload(Family $family): array
    {
        return [
            'id' => $family->id,
            'name' => $family->name,
            'preferred_salutation' => $family->preferred_salutation,
            'primary_phone' => $family->primary_phone,
            'primary_email' => $family->primary_email,
            'address_line_one' => $family->address_line_one,
            'address_line_two' => $family->address_line_two,
            'city' => $family->city,
            'state' => $family->state,
            'country' => $family->country,
            'notes' => $family->notes,
            'tags' => $family->tags ?? [],
            'head_id' => $family->head_id,
            'is_archived' => $family->is_archived,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function familyMemberPayload(Member $member, Family $family): array
    {
        return [
            'id' => $member->id,
            'display_name' => $member->display_name,
            'email' => $member->email,
            'phone' => $member->phone,
            'membership_status' => $member->membership_status?->value,
            'membership_type' => $member->membership_type?->value,
            'age' => $member->age,
            'joined_at' => $member->joined_at?->toDateString(),
            'is_head' => $family->head_id === $member->id,
        ];
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    private function familyFormPayload(Request $request): array
    {
        $church = $request->user()?->church;
        $setting = $church?->setting()->firstOrCreate([]);

        return [
            'localization' => [
                'timezone' => $church?->timezone ?? config('app.timezone', 'UTC'),
                'date_format' => $setting?->date_format ?? ChurchSetting::LOCALIZATION_DEFAULTS['date_format'],
                'time_format' => $setting?->time_format ?? ChurchSetting::LOCALIZATION_DEFAULTS['time_format'],
                'locale' => $setting?->locale ?? ChurchSetting::LOCALIZATION_DEFAULTS['locale'],
            ],
            'membership' => [
                'default_membership_status' => $setting?->default_membership_status
                    ?? ChurchSetting::MEMBERSHIP_DEFAULTS['default_membership_status'],
                'default_membership_type' => $setting?->default_membership_type
                    ?? ChurchSetting::MEMBERSHIP_DEFAULTS['default_membership_type'],
                'status_options' => array_map(
                    static fn (MembershipStatus $status): array => [
                        'value' => $status->value,
                        'label' => $status->label(),
                    ],
                    MembershipStatus::cases(),
                ),
                'type_options' => array_map(
                    static fn (MembershipType $type): array => [
                        'value' => $type->value,
                        'label' => $type->label(),
                    ],
                    MembershipType::cases(),
                ),
            ],
        ];
    }
}
