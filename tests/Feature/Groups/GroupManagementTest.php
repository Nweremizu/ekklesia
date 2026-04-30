<?php

declare(strict_types=1);

use App\Models\Church;
use App\Models\Group;
use App\Models\Member;
use App\Permissions\Permission;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia;

uses(RefreshDatabase::class);

test('groups index renders filtered groups from the current church only', function () {
    $user = createChurchUser();
    $church = $user->church;
    $leader = createChurchMember([
        'first_name' => 'Ada',
        'last_name' => 'Leader',
    ], $church);

    $parent = createChurchGroup([
        'name' => 'Worship Ministry',
        'type' => 'ministry',
        'leader_id' => $leader->id,
    ], $church);
    attachMemberToGroup($parent, $leader, ['role' => 'leader']);

    $matchingGroup = createChurchGroup([
        'name' => 'Prayer Choir',
        'type' => 'choir',
        'leader_id' => $leader->id,
        'parent_group_id' => $parent->id,
        'is_active' => true,
    ], $church);
    attachMemberToGroup($matchingGroup, $leader, ['role' => 'leader']);

    createChurchGroup([
        'name' => 'Dormant Team',
        'type' => 'department',
        'is_active' => false,
    ], $church);

    $otherChurch = Church::factory()->create();
    $foreignLeader = createChurchMember([
        'first_name' => 'Outside',
        'last_name' => 'Leader',
    ], $otherChurch);
    $foreignParent = createChurchGroup([
        'name' => 'External Ministry',
        'leader_id' => $foreignLeader->id,
    ], $otherChurch);
    attachMemberToGroup($foreignParent, $foreignLeader, ['role' => 'leader']);
    createChurchGroup([
        'name' => 'Prayer Choir',
        'type' => 'choir',
        'leader_id' => $foreignLeader->id,
        'parent_group_id' => $foreignParent->id,
    ], $otherChurch);

    $response = $this->actingAs($user)->get(route('groups.index', [
        'search' => 'Prayer',
        'type' => 'choir',
        'is_active' => 'true',
        'parent_group_id' => $parent->id,
        'leader_id' => $leader->id,
    ]));

    $response->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('app/groups')
            ->has('groups', 1)
            ->where('groups.0.id', $matchingGroup->id)
            ->where('filters.search', 'Prayer')
            ->where('filters.type', 'choir')
            ->where('filters.is_active', true)
            ->where('filters.parent_group_id', $parent->id)
            ->where('filters.leader_id', $leader->id)
            ->where('stats.total', 3)
            ->where('stats.active', 2)
            ->where('stats.inactive', 1)
            ->where('can.create', true)
            ->where('can.export', true)
            ->has('parents', 3)
            ->has('leaders', 1));
});

test('groups index is forbidden without groups view permission', function () {
    $user = createChurchRoleUser([]);

    $this->actingAs($user)
        ->get(route('groups.index'))
        ->assertForbidden();
});

test('groups can be created with church defaults and the leader is attached as the active leader member', function () {
    $user = createChurchUser();
    $church = $user->church;
    $leader = createChurchMember([
        'first_name' => 'Grace',
        'last_name' => 'Leader',
    ], $church);

    $church->setting()->firstOrCreate([])->update([
        'default_group_type' => 'youth',
        'group_leader_required' => true,
    ]);

    $response = $this->actingAs($user)
        ->post(route('groups.store'), [
            'name' => 'Next Gen Team',
            'leader_id' => $leader->id,
            'meeting_day' => 'Friday',
            'meeting_time' => '18:30',
        ]);

    $group = Group::withoutGlobalScopes()
        ->where('church_id', $church->id)
        ->where('name', 'Next Gen Team')
        ->firstOrFail();

    $response->assertRedirect(route('groups.show', $group))
        ->assertSessionHas('success', 'Group Next Gen Team was created.');

    expect($group->type?->value)->toBe('youth')
        ->and($group->leader_id)->toBe($leader->id)
        ->and(
            DB::table('group_member')
                ->where('group_id', $group->id)
                ->where('member_id', $leader->id)
                ->value('role'),
        )->toBe('leader')
        ->and(
            DB::table('group_member')
                ->where('group_id', $group->id)
                ->where('member_id', $leader->id)
                ->value('left_at'),
        )->toBeNull();
});

test('group creation validates required leaders and rejects foreign parent groups', function () {
    $user = createChurchUser();
    $user->church->setting()->firstOrCreate([])->update([
        'group_leader_required' => true,
    ]);

    $foreignGroup = createChurchGroup([], Church::factory()->create());

    $this->actingAs($user)
        ->from(route('groups.index'))
        ->post(route('groups.store'), [
            'name' => 'Broken Group',
            'parent_group_id' => $foreignGroup->id,
        ])
        ->assertRedirect(route('groups.index'))
        ->assertSessionHasErrors(['leader_id', 'parent_group_id']);
});

test('updating a group reassigns leadership and normalizes stray leader roles', function () {
    $user = createChurchUser();
    $church = $user->church;
    $currentLeader = createChurchMember([
        'first_name' => 'Current',
        'last_name' => 'Leader',
    ], $church);
    $incomingLeader = createChurchMember([
        'first_name' => 'Incoming',
        'last_name' => 'Leader',
    ], $church);
    $strayLeader = createChurchMember([
        'first_name' => 'Stray',
        'last_name' => 'Leader',
    ], $church);

    $group = createChurchGroup([
        'name' => 'Follow Up Team',
        'leader_id' => $currentLeader->id,
    ], $church);

    attachMemberToGroup($group, $currentLeader, ['role' => 'leader']);
    attachMemberToGroup($group, $strayLeader, ['role' => 'leader']);

    $this->actingAs($user)
        ->from(route('groups.edit', $group))
        ->put(route('groups.update', $group), groupPayload($group, [
            'leader_id' => $incomingLeader->id,
            'meeting_location' => 'Main Hall',
        ]))
        ->assertRedirect(route('groups.edit', $group))
        ->assertSessionHas('success', 'Group Follow Up Team was updated.');

    expect($group->fresh()->leader_id)->toBe($incomingLeader->id)
        ->and($group->fresh()->meeting_location)->toBe('Main Hall')
        ->and(groupMemberRole($group, $currentLeader))->toBe('member')
        ->and(groupMemberRole($group, $strayLeader))->toBe('member')
        ->and(groupMemberRole($group, $incomingLeader))->toBe('leader');
});

test('groups export streams selected groups from the current church only', function () {
    $user = createChurchUser();
    $church = $user->church;
    $included = createChurchGroup([
        'name' => 'Exportable Group',
        'type' => 'cell',
    ], $church);

    $excluded = createChurchGroup([
        'name' => 'External Group',
    ], Church::factory()->create());

    $response = $this->actingAs($user)
        ->get(route('groups.export', [
            'ids' => [$included->id, $excluded->id],
        ]));

    $response->assertOk();

    $csv = $response->streamedContent();

    expect($response->headers->get('content-type'))->toContain('text/csv')
        ->and($csv)->toContain('Name,Type,Status')
        ->and($csv)->toContain('Exportable Group')
        ->and($csv)->not->toContain('External Group');
});

test('deleting a group cascades active member memberships', function () {
    $user = createChurchUser();
    $group = createChurchGroup([
        'name' => 'Delete Me',
    ], $user->church);
    $member = createChurchMember([], $user->church);

    attachMemberToGroup($group, $member);

    $this->actingAs($user)
        ->from(route('groups.show', $group))
        ->delete(route('groups.destroy', $group))
        ->assertRedirect(route('groups.index'))
        ->assertSessionHas('success', 'Group Delete Me was deleted.');

    $this->assertModelMissing($group);

    expect(
        DB::table('group_member')
            ->where('group_id', $group->id)
            ->count(),
    )->toBe(0);
});

test('bulk destroy leaves groups intact when the user cannot delete them', function () {
    $owner = createChurchUser();
    $user = createChurchRoleUser([Permission::GROUPS_VIEW], $owner->church);
    $group = createChurchGroup([
        'name' => 'Protected Group',
    ], $owner->church);

    $this->actingAs($user)
        ->from(route('groups.index'))
        ->post(route('groups.bulk-destroy'), [
            'ids' => [$group->id],
        ])
        ->assertRedirect(route('groups.index'))
        ->assertSessionHas('error', 'No groups were deleted.');

    $this->assertModelExists($group->fresh());
});

/**
 * @return array<string, mixed>
 */
function groupPayload(Group $group, array $overrides = []): array
{
    return [
        'name' => $group->name,
        'type' => $group->type?->value,
        'description' => $group->description,
        'leader_id' => $group->leader_id,
        'parent_group_id' => $group->parent_group_id,
        'is_active' => $group->is_active,
        'meeting_day' => $group->meeting_day,
        'meeting_time' => $group->meeting_time?->format('H:i'),
        'meeting_location' => $group->meeting_location,
        ...$overrides,
    ];
}

function groupMemberRole(Group $group, Member $member): ?string
{
    return DB::table('group_member')
        ->where('group_id', $group->id)
        ->where('member_id', $member->id)
        ->value('role');
}
