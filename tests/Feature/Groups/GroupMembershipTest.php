<?php

declare(strict_types=1);

use App\Enums\MembershipStatus;
use App\Models\Church;
use App\Models\Group;
use App\Models\Member;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia;

uses(RefreshDatabase::class);

test('group show renders active members, addable members, children, and capacity details', function () {
    $user = createChurchUser();
    $church = $user->church;
    $church->setting()->firstOrCreate([])->update([
        'group_max_members' => 3,
    ]);

    $leader = createChurchMember([
        'first_name' => 'Leader',
        'last_name' => 'Alpha',
    ], $church);
    $activeMember = createChurchMember([
        'first_name' => 'Active',
        'last_name' => 'Beta',
    ], $church);
    $formerMember = createChurchMember([
        'first_name' => 'Former',
        'last_name' => 'Gamma',
    ], $church);
    $availableMember = createChurchMember([
        'first_name' => 'Available',
        'last_name' => 'Zeta',
    ], $church);
    createChurchMember([
        'first_name' => 'Inactive',
        'last_name' => 'Hidden',
        'membership_status' => MembershipStatus::Inactive->value,
    ], $church);
    createChurchMember([], Church::factory()->create());

    $parent = createChurchGroup([
        'name' => 'Worship Ministry',
    ], $church);
    $group = createChurchGroup([
        'name' => 'Choir Team',
        'leader_id' => $leader->id,
        'parent_group_id' => $parent->id,
    ], $church);
    $child = createChurchGroup([
        'name' => 'Alto Unit',
        'type' => 'department',
        'parent_group_id' => $group->id,
    ], $church);

    attachMemberToGroup($group, $leader, ['role' => 'leader']);
    attachMemberToGroup($group, $activeMember, ['role' => 'member']);
    attachMemberToGroup($group, $formerMember, [
        'role' => 'member',
        'left_at' => now()->subWeek()->toDateString(),
    ]);

    $this->actingAs($user)
        ->get(route('groups.show', $group))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('app/groups/show')
            ->where('group.id', $group->id)
            ->has('members', 2)
            ->where('members.0.id', $leader->id)
            ->where('members.1.id', $activeMember->id)
            ->has('children', 1)
            ->where('children.0.id', $child->id)
            ->where('capacity.max_members', 3)
            ->where('capacity.current_members', 2)
            ->where('capacity.remaining_slots', 1)
            ->has('addable_members', 2)
            ->where('addable_members.0.id', $formerMember->id)
            ->where('addable_members.1.id', $availableMember->id)
            ->where('can.manageMembers', true));
});

test('adding members restores former memberships and skips active existing memberships', function () {
    $user = createChurchUser();
    $church = $user->church;
    $group = createChurchGroup([
        'name' => 'Restoration Team',
    ], $church);
    $activeMember = createChurchMember([
        'first_name' => 'Active',
        'last_name' => 'Existing',
    ], $church);
    $formerMember = createChurchMember([
        'first_name' => 'Former',
        'last_name' => 'Member',
    ], $church);
    $newMember = createChurchMember([
        'first_name' => 'New',
        'last_name' => 'Member',
    ], $church);

    attachMemberToGroup($group, $activeMember, [
        'role' => 'member',
        'joined_at' => '2026-01-10',
    ]);
    attachMemberToGroup($group, $formerMember, [
        'role' => 'member',
        'joined_at' => '2026-01-10',
        'left_at' => '2026-02-10',
    ]);

    $this->actingAs($user)
        ->from(route('groups.show', $group))
        ->post(route('groups.members.attach', $group), [
            'member_ids' => [
                $activeMember->id,
                $formerMember->id,
                $newMember->id,
            ],
            'role' => 'secretary',
            'joined_at' => '2026-03-15',
        ])
        ->assertRedirect(route('groups.show', $group))
        ->assertSessionHas('success', 'Members added.');

    expect(
        DB::table('group_member')
            ->where('group_id', $group->id)
            ->where('member_id', $activeMember->id)
            ->count(),
    )->toBe(1)
        ->and(groupMembership($group, $activeMember)?->role)->toBe('member')
        ->and(groupMembership($group, $formerMember)?->role)->toBe('secretary')
        ->and(groupMembership($group, $formerMember)?->left_at)->toBeNull()
        ->and(groupMembership($group, $formerMember)?->joined_at)->toBe('2026-03-15')
        ->and(groupMembership($group, $newMember)?->role)->toBe('secretary')
        ->and(groupMembership($group, $newMember)?->joined_at)->toBe('2026-03-15');
});

test('adding members rejects inactive or foreign members', function () {
    $user = createChurchUser();
    $church = $user->church;
    $group = createChurchGroup([], $church);
    $inactiveMember = createChurchMember([
        'membership_status' => MembershipStatus::Inactive->value,
    ], $church);
    $foreignMember = createChurchMember([], Church::factory()->create());

    $this->actingAs($user)
        ->from(route('groups.show', $group))
        ->post(route('groups.members.attach', $group), [
            'member_ids' => [$inactiveMember->id, $foreignMember->id],
            'role' => 'member',
        ])
        ->assertRedirect(route('groups.show', $group))
        ->assertSessionHasErrors(['member_ids.0', 'member_ids.1']);
});

test('adding members rejects assigning the leader role through group membership management', function () {
    $user = createChurchUser();
    $church = $user->church;
    $group = createChurchGroup([], $church);
    $member = createChurchMember([], $church);

    $this->actingAs($user)
        ->from(route('groups.show', $group))
        ->post(route('groups.members.attach', $group), [
            'member_ids' => [$member->id],
            'role' => 'leader',
        ])
        ->assertRedirect(route('groups.show', $group))
        ->assertSessionHasErrors(['role']);

    expect(groupMembership($group, $member))->toBeNull();
});

test('adding members respects the configured group capacity', function () {
    $user = createChurchUser();
    $church = $user->church;
    $church->setting()->firstOrCreate([])->update([
        'group_max_members' => 2,
    ]);

    $group = createChurchGroup([], $church);
    $existingMember = createChurchMember([], $church);
    $candidateOne = createChurchMember([], $church);
    $candidateTwo = createChurchMember([], $church);

    attachMemberToGroup($group, $existingMember);

    $this->actingAs($user)
        ->from(route('groups.show', $group))
        ->post(route('groups.members.attach', $group), [
            'member_ids' => [$candidateOne->id, $candidateTwo->id],
            'role' => 'member',
        ])
        ->assertRedirect(route('groups.show', $group))
        ->assertSessionHasErrors(['member_ids']);

    expect(groupMembership($group, $candidateOne))->toBeNull()
        ->and(groupMembership($group, $candidateTwo))->toBeNull();
});

test('updating member roles keeps the current leader locked and rejects assigning leader through the role endpoint', function () {
    $user = createChurchUser();
    $church = $user->church;
    $leader = createChurchMember([
        'first_name' => 'Primary',
        'last_name' => 'Leader',
    ], $church);
    $member = createChurchMember([
        'first_name' => 'Role',
        'last_name' => 'Member',
    ], $church);

    $group = createChurchGroup([
        'name' => 'Role Team',
        'leader_id' => $leader->id,
    ], $church);

    attachMemberToGroup($group, $leader, ['role' => 'leader']);
    attachMemberToGroup($group, $member, ['role' => 'member']);

    $this->actingAs($user)
        ->from(route('groups.show', $group))
        ->put(route('groups.members.update', [$group, $member]), [
            'role' => 'co_leader',
        ])
        ->assertRedirect(route('groups.show', $group))
        ->assertSessionHas('success', 'Member role updated.');

    expect(groupMembership($group, $member)?->role)->toBe('co_leader');

    $this->actingAs($user)
        ->from(route('groups.show', $group))
        ->put(route('groups.members.update', [$group, $member]), [
            'role' => 'leader',
        ])
        ->assertRedirect(route('groups.show', $group))
        ->assertSessionHasErrors(['role']);

    $this->actingAs($user)
        ->from(route('groups.show', $group))
        ->put(route('groups.members.update', [$group, $leader]), [
            'role' => 'member',
        ])
        ->assertRedirect(route('groups.show', $group))
        ->assertSessionHasErrors(['role']);

    expect(groupMembership($group, $leader)?->role)->toBe('leader')
        ->and(groupMembership($group, $member)?->role)->toBe('co_leader');
});

test('detaching the current leader removes them from the active group and clears the leader link', function () {
    $user = createChurchUser();
    $church = $user->church;
    $leader = createChurchMember([], $church);
    $group = createChurchGroup([
        'leader_id' => $leader->id,
    ], $church);

    attachMemberToGroup($group, $leader, ['role' => 'leader']);

    $this->actingAs($user)
        ->from(route('groups.show', $group))
        ->delete(route('groups.members.detach', [$group, $leader]))
        ->assertRedirect(route('groups.show', $group))
        ->assertSessionHas('success', 'Member removed from group.');

    expect($group->fresh()->leader_id)->toBeNull()
        ->and(groupMembership($group, $leader)?->left_at)->not->toBeNull();
});

test('deactivating a linked member clears their active group memberships and group leadership', function () {
    $user = createChurchUser();
    $church = $user->church;
    $leader = createChurchMember([
        'first_name' => 'Linked',
        'last_name' => 'Leader',
        'membership_status' => MembershipStatus::Active->value,
    ], $church);
    $group = createChurchGroup([
        'leader_id' => $leader->id,
    ], $church);

    attachMemberToGroup($group, $leader, ['role' => 'leader']);

    $this->actingAs($user)
        ->from(route('members.show', $leader))
        ->put(route('members.update', $leader), memberUpdatePayloadForGroupTest($leader, [
            'membership_status' => MembershipStatus::Inactive->value,
        ]))
        ->assertRedirect(route('members.show', $leader));

    expect($group->fresh()->leader_id)->toBeNull()
        ->and(groupMembership($group, $leader)?->left_at)->not->toBeNull();
});

/**
 * @return array<string, mixed>
 */
function memberUpdatePayloadForGroupTest(Member $member, array $overrides = []): array
{
    return [
        'first_name' => $member->first_name,
        'last_name' => $member->last_name,
        'middle_name' => $member->middle_name,
        'email' => $member->email,
        'phone' => $member->phone,
        'gender' => $member->gender,
        'city' => $member->city,
        'state' => $member->state,
        'address' => $member->address,
        'date_of_birth' => $member->date_of_birth?->toDateString(),
        'membership_status' => $member->membership_status?->value,
        'membership_type' => $member->membership_type?->value,
        'joined_at' => $member->joined_at?->toDateString(),
        'family_id' => $member->family_id,
        ...$overrides,
    ];
}

function groupMembership(Group $group, Member $member): ?object
{
    return DB::table('group_member')
        ->where('group_id', $group->id)
        ->where('member_id', $member->id)
        ->first();
}
