<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\GroupType;
use App\Http\Requests\StoreGroupRequest;
use App\Http\Requests\UpdateGroupRequest;
use App\Http\Resources\GroupResource;
use App\Models\ChurchSetting;
use App\Models\Group;
use App\Models\Member;
use App\Permissions\Permission;
use Carbon\CarbonImmutable;
use Closure;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class GroupController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Group::class);

        $filters = $this->validatedFilters($request);
        $groupSettings = $this->groupSettings($request);

        $groups = Group::query()
            ->with('leader:id,first_name,last_name')
            ->with('parent:id,name')
            ->withCount('members')
            ->filter($filters)
            ->orderBy('name')
            ->limit(100)
            ->get();

        return Inertia::render('app/groups', [
            'groups' => GroupResource::collection($groups)->resolve(),
            'filters' => $filters,
            'stats' => fn (): array => $this->buildStats($request),
            'parents' => fn (): array => Group::query()
                ->orderBy('name')
                ->get(['id', 'name'])
                ->toArray(),
            'leaders' => fn (): array => Member::query()
                ->active()
                ->whereIn('id', Group::query()->whereNotNull('leader_id')->distinct()->pluck('leader_id'))
                ->orderBy('last_name')
                ->orderBy('first_name')
                ->get(['id', 'first_name', 'last_name'])
                ->map(fn (Member $m): array => [
                    'id' => $m->id,
                    'display_name' => $m->display_name,
                ])
                ->all(),
            'all_members' => fn (): array => Member::query()
                ->active()
                ->orderBy('last_name')
                ->orderBy('first_name')
                ->get(['id', 'first_name', 'last_name'])
                ->map(fn (Member $m): array => [
                    'id' => $m->id,
                    'display_name' => $m->display_name,
                ])
                ->all(),
            'settings' => $groupSettings,
            'can' => [
                'create' => $request->user()?->can('create', Group::class) ?? false,
                'update' => $request->user()?->hasPermission(Permission::GROUPS_UPDATE) ?? false,
                'delete' => $request->user()?->hasPermission(Permission::GROUPS_DELETE) ?? false,
                'export' => $request->user()?->can('export', Group::class) ?? false,
            ],
        ]);
    }

    public function store(StoreGroupRequest $request): RedirectResponse
    {
        Gate::authorize('create', Group::class);

        $group = DB::transaction(function () use ($request) {
            $group = Group::query()->create([
                ...$request->validated(),
                'church_id' => $request->user()?->church_id,
                'is_active' => $request->boolean('is_active', true),
            ]);

            $this->syncLeaderMembership($group);

            return $group;
        });

        return to_route('groups.show', $group)->with('success', sprintf(
            'Group %s was created.',
            $group->name,
        ));
    }

    public function show(Request $request, Group $group): Response
    {
        Gate::authorize('view', $group);

        $groupSettings = $this->groupSettings($request);
        $maxMembers = $groupSettings['group_max_members'];

        $group->load([
            'leader:id,first_name,last_name,profile_photo_path',
            'parent:id,name',
            'children:id,name,type,parent_group_id',
        ]);

        $members = $group->members()
            ->select('members.id', 'members.first_name', 'members.last_name', 'members.profile_photo_path')
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->get();

        $activeMemberIds = $members->pluck('id')->all();

        return Inertia::render('app/groups/show', [
            'group' => $this->groupDetails($group),
            'members' => $members->map(fn (Member $m): array => [
                'id' => $m->id,
                'display_name' => $m->display_name,
                'profile_photo_url' => $m->profile_photo_url,
                'role' => $m->pivot?->role,
                'joined_at' => $m->pivot?->joined_at,
            ])->values()->all(),
            'children' => $group->children->map(fn (Group $child): array => [
                'id' => $child->id,
                'name' => $child->name,
                'type' => $child->type?->value,
            ])->values()->all(),
            'settings' => $groupSettings,
            'capacity' => [
                'max_members' => $maxMembers,
                'current_members' => $members->count(),
                'remaining_slots' => is_int($maxMembers)
                    ? max(0, $maxMembers - $members->count())
                    : null,
            ],
            'addable_members' => fn (): array => Member::query()
                ->active()
                ->when($activeMemberIds !== [], fn ($q) => $q->whereNotIn('id', $activeMemberIds))
                ->orderBy('last_name')
                ->orderBy('first_name')
                ->get(['id', 'first_name', 'last_name'])
                ->map(fn (Member $m): array => [
                    'id' => $m->id,
                    'display_name' => $m->display_name,
                ])
                ->all(),
            'can' => [
                'update' => request()->user()?->can('update', $group) ?? false,
                'delete' => request()->user()?->can('delete', $group) ?? false,
                'manageMembers' => request()->user()?->can('manageMembers', $group) ?? false,
            ],
        ]);
    }

    public function edit(Group $group): Response
    {
        Gate::authorize('update', $group);

        $group->load('leader:id,first_name,last_name');

        return Inertia::render('app/groups/edit', [
            'group' => $this->groupDetails($group),
            'parents' => Group::query()
                ->where('id', '!=', $group->id)
                ->orderBy('name')
                ->get(['id', 'name'])
                ->toArray(),
            'leaders' => Member::query()
                ->active()
                ->orderBy('last_name')
                ->orderBy('first_name')
                ->get(['id', 'first_name', 'last_name'])
                ->map(fn (Member $m): array => [
                    'id' => $m->id,
                    'display_name' => $m->display_name,
                ])
                ->all(),
        ]);
    }

    public function update(UpdateGroupRequest $request, Group $group): RedirectResponse
    {
        Gate::authorize('update', $group);

        DB::transaction(function () use ($request, $group) {
            $previousLeaderId = $group->leader_id;

            $group->update([
                ...$request->validated(),
                'is_active' => $request->boolean('is_active', $group->is_active),
            ]);

            if ($previousLeaderId !== $group->leader_id || $group->leader_id !== null) {
                $this->syncLeaderMembership($group);
            }
        });

        return $this->redirectBackToGroup($group)->with('success', sprintf(
            'Group %s was updated.',
            $group->name,
        ));
    }

    public function destroy(Group $group): RedirectResponse
    {
        Gate::authorize('delete', $group);

        $name = $group->name;
        $group->delete();

        return to_route('groups.index')->with('success', sprintf(
            'Group %s was deleted.',
            $name,
        ));
    }

    /**
     * Attach one or more members to the group.
     * - Skips members already active in the group.
     * - Restores (nulls `left_at`) members that had previously left.
     */
    public function attachMembers(Request $request, Group $group): RedirectResponse
    {
        Gate::authorize('manageMembers', $group);

        $churchId = $request->user()?->church_id;
        $groupSettings = $this->groupSettings($request);

        $validated = $request->validate([
            'member_ids' => ['required', 'array', 'min:1'],
            'member_ids.*' => [
                'uuid',
                'distinct',
                function (string $attribute, mixed $value, Closure $fail) use ($churchId): void {
                    $exists = Member::query()
                        ->active()
                        ->where('id', $value)
                        ->where('church_id', $churchId)
                        ->exists();

                    if (! $exists) {
                        $fail('The selected member is invalid or not active.');
                    }
                },
            ],
            'role' => ['nullable', 'string', 'max:50', Rule::in($this->memberRoles())],
            'joined_at' => ['nullable', 'date'],
        ]);

        $role = $validated['role'] ?? 'member';
        $joinedAt = $validated['joined_at'] ?? now()->toDateString();

        if ($role === 'leader') {
            throw ValidationException::withMessages([
                'role' => ['Use the group leader field to assign the leader role.'],
            ]);
        }

        $maxMembers = $groupSettings['group_max_members'];

        if (is_int($maxMembers)) {
            $existingMemberships = DB::table('group_member')
                ->where('group_id', $group->id)
                ->whereIn('member_id', $validated['member_ids'])
                ->get(['member_id', 'left_at'])
                ->keyBy('member_id');

            $additionalMembers = 0;

            foreach ($validated['member_ids'] as $memberId) {
                $existingMembership = $existingMemberships->get($memberId);

                if ($existingMembership === null || $existingMembership->left_at !== null) {
                    $additionalMembers++;
                }
            }

            $activeMemberCount = $group->members()->count();

            if ($additionalMembers > 0 && ($activeMemberCount + $additionalMembers) > $maxMembers) {
                $availableSlots = max(0, $maxMembers - $activeMemberCount);

                throw ValidationException::withMessages([
                    'member_ids' => [
                        $availableSlots === 0
                            ? "This group has reached the {$maxMembers} member limit from settings."
                            : "This group allows {$maxMembers} members. You can add {$availableSlots} more.",
                    ],
                ]);
            }
        }

        DB::transaction(function () use ($group, $validated, $role, $joinedAt): void {
            foreach ($validated['member_ids'] as $memberId) {
                $existing = DB::table('group_member')
                    ->where('group_id', $group->id)
                    ->where('member_id', $memberId)
                    ->first();

                if ($existing === null) {
                    $group->members()->attach($memberId, [
                        'id' => (string) Str::uuid(),
                        'role' => $role,
                        'joined_at' => $joinedAt,
                    ]);

                    continue;
                }

                if ($existing->left_at !== null) {
                    $group->allMembers()->updateExistingPivot($memberId, [
                        'role' => $role,
                        'joined_at' => $joinedAt,
                        'left_at' => null,
                    ]);
                }
            }
        });

        return $this->redirectBackToGroup($group)->with('success', 'Members added.');
    }

    public function updateMemberRole(Request $request, Group $group, Member $member): RedirectResponse
    {
        Gate::authorize('manageMembers', $group);

        $validated = $request->validate([
            'role' => ['required', 'string', 'max:50', Rule::in($this->memberRoles())],
        ]);

        if ($group->leader_id === $member->id) {
            throw ValidationException::withMessages([
                'role' => ['The leader role cannot be changed.'],
            ]);
        }

        if ($validated['role'] === 'leader') {
            throw ValidationException::withMessages([
                'role' => ['Use the group leader field to assign the leader role.'],
            ]);
        }

        $updated = $group->members()->updateExistingPivot($member->id, [
            'role' => $validated['role'],
        ]);

        if ($updated === 0) {
            abort(404);
        }

        return $this->redirectBackToGroup($group)->with('success', 'Member role updated.');
    }

    public function detachMember(Group $group, Member $member): RedirectResponse
    {
        Gate::authorize('manageMembers', $group);

        $updated = $group->members()->updateExistingPivot($member->id, [
            'left_at' => now()->toDateString(),
        ]);

        if ($updated === 0) {
            abort(404);
        }

        if ($group->leader_id === $member->id) {
            $group->forceFill(['leader_id' => null])->save();
        }

        return $this->redirectBackToGroup($group)->with('success', 'Member removed from group.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validatedFilters(Request $request): array
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'type' => ['nullable', 'string', 'in:'.implode(',', GroupType::values())],
            'is_active' => ['nullable', 'in:0,1,true,false'],
            'parent_group_id' => ['nullable', 'uuid'],
            'leader_id' => ['nullable', 'uuid'],
        ]);

        if (array_key_exists('is_active', $validated) && $validated['is_active'] !== null) {
            $validated['is_active'] = in_array($validated['is_active'], ['1', 'true', true], true);
        }

        return array_filter(
            $validated,
            static fn ($v): bool => $v !== null && $v !== '',
        );
    }

    /**
     * @return array{total:int, active:int, inactive:int, new_this_month:int, by_type:array<string,int>}
     */
    private function buildStats(Request $request): array
    {
        $monthStart = CarbonImmutable::now($this->churchTimezone($request))->startOfMonth();

        $byType = Group::query()
            ->selectRaw('type, COUNT(*) as count')
            ->groupBy('type')
            ->pluck('count', 'type')
            ->map(fn ($v) => (int) $v)
            ->all();

        return [
            'total' => Group::query()->count(),
            'active' => Group::query()->where('is_active', true)->count(),
            'inactive' => Group::query()->where('is_active', false)->count(),
            'new_this_month' => Group::query()
                ->where('created_at', '>=', $monthStart)
                ->count(),
            'by_type' => $byType,
        ];
    }

    /**
     * @return array<string, bool|int|null|string>
     */
    private function groupSettings(Request $request): array
    {
        $defaults = ChurchSetting::GROUP_DEFAULTS;
        $church = $request->user()?->church;

        if (! $church) {
            return $defaults;
        }

        $setting = $church->resolveSetting();
        $resolved = [];

        foreach ($defaults as $key => $defaultValue) {
            $resolved[$key] = $setting->{$key} ?? $defaultValue;
        }

        return $resolved;
    }

    private function churchTimezone(Request $request): string
    {
        return $request->user()?->church?->timezone ?? config('app.timezone', 'UTC');
    }

    /**
     * @return array<string, mixed>
     */
    private function groupDetails(Group $group): array
    {
        return [
            ...GroupResource::make($group)->resolve(),
            'description' => $group->description,
            'leader' => $group->leader ? [
                'id' => $group->leader->id,
                'display_name' => $group->leader->display_name,
            ] : null,
            'parent' => $group->parent ? [
                'id' => $group->parent->id,
                'name' => $group->parent->name,
            ] : null,
        ];
    }

    private function redirectBackToGroup(Group $group): RedirectResponse
    {
        $previousUrl = url()->previous();

        if ($previousUrl === '' || $previousUrl === null) {
            return to_route('groups.show', $group);
        }

        return redirect()->to($previousUrl);
    }

    public function exportGroups(Request $request): StreamedResponse
    {
        Gate::authorize('export', Group::class);

        $idsValidated = $request->validate([
            'ids' => ['nullable', 'array', 'max:500'],
            'ids.*' => ['uuid'],
        ]);

        $ids = $idsValidated['ids'] ?? [];

        $query = Group::query()
            ->with('leader:id,first_name,last_name')
            ->with('parent:id,name')
            ->withCount('members')
            ->orderBy('name');

        if ($ids !== []) {
            $query->whereIn('id', $ids);
        } else {
            $query->filter($this->validatedFilters($request));
        }

        $groups = $query->get([
            'id',
            'name',
            'type',
            'is_active',
            'leader_id',
            'parent_group_id',
            'meeting_day',
            'meeting_time',
            'meeting_location',
            'created_at',
        ]);

        $filename = 'groups-'.now()->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($groups): void {
            $stream = fopen('php://output', 'wb');

            if ($stream === false) {
                return;
            }

            fputcsv($stream, [
                'Name',
                'Type',
                'Status',
                'Members',
                'Leader',
                'Parent',
                'Meeting Day',
                'Meeting Time',
                'Meeting Location',
                'Created At',
            ],
                escape: '\\');

            foreach ($groups as $group) {
                fputcsv($stream, [
                    $group->name,
                    $group->type?->value,
                    $group->is_active ? 'active' : 'inactive',
                    (string) ($group->members_count ?? 0),
                    $group->leader?->display_name,
                    $group->parent?->name,
                    $group->meeting_day,
                    $group->meeting_time?->format('H:i'),
                    $group->meeting_location,
                    $group->created_at?->toDateTimeString(),
                ],
                    escape: '\\');
            }

            fclose($stream);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        Gate::authorize('viewAny', Group::class);

        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1', 'max:200'],
            'ids.*' => ['uuid'],
        ]);

        $groups = Group::query()
            ->whereIn('id', $validated['ids'])
            ->get();

        $deleted = 0;
        $skipped = 0;

        foreach ($groups as $group) {
            if (! ($request->user()?->can('delete', $group) ?? false)) {
                $skipped++;

                continue;
            }

            $group->delete();
            $deleted++;
        }

        $message = match (true) {
            $deleted > 0 && $skipped === 0 => sprintf(
                '%d %s deleted.',
                $deleted,
                $deleted === 1 ? 'group' : 'groups',
            ),
            $deleted > 0 && $skipped > 0 => sprintf(
                '%d deleted, %d skipped (missing permission).',
                $deleted,
                $skipped,
            ),
            default => 'No groups were deleted.',
        };

        $type = $deleted > 0 ? 'success' : 'error';

        return back(303)->with($type, $message);
    }

    /**
     * @return list<string>
     */
    private function memberRoles(): array
    {
        return ['leader', 'co_leader', 'secretary', 'coordinator', 'member'];
    }

    private function syncLeaderMembership(Group $group): void
    {
        $strayLeaderMemberships = DB::table('group_member')
            ->where('group_id', $group->id)
            ->whereNull('left_at')
            ->where('role', 'leader');

        if ($group->leader_id !== null) {
            $strayLeaderMemberships->where('member_id', '!=', $group->leader_id);
        }

        $strayLeaderMemberships->update([
            'role' => 'member',
            'updated_at' => now(),
        ]);

        if ($group->leader_id === null) {
            return;
        }

        $existing = $group->allMembers()->where('member_id', $group->leader_id)->first();

        if (! $existing) {
            $group->members()->attach($group->leader_id, [
                'id' => (string) Str::uuid(),
                'role' => 'leader',
                'joined_at' => now()->toDateString(),
            ]);

            return;
        }

        if ($existing->pivot->left_at !== null) {
            $group->allMembers()->updateExistingPivot($group->leader_id, [
                'role' => 'leader',
                'left_at' => null,
                'joined_at' => now()->toDateString(),
            ]);

            return;
        }

        $group->members()->updateExistingPivot($group->leader_id, [
            'role' => 'leader',
        ]);
    }
}
