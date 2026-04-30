<?php

declare(strict_types=1);

use App\Enums\AttendanceStatus;
use App\Enums\MembershipStatus;
use App\Enums\MembershipType;
use App\Models\Attendance;
use App\Models\Church;
use App\Models\Group;
use App\Models\Member;
use App\Models\Service;
use App\Models\User;
use App\Permissions\Permission;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia;

uses(RefreshDatabase::class);

test('members index renders filtered members from the current church only', function () {
    $user = createChurchUser();
    $church = $user->church;
    $family = createChurchFamily(['name' => 'Adebayo Family'], $church);
    $group = Group::factory()->create([
        'church_id' => $church->id,
        'name' => 'Choir Team',
    ]);

    $matchingMember = createChurchMember([
        'first_name' => 'Ada',
        'last_name' => 'Adebayo',
        'family_id' => $family->id,
        'membership_status' => MembershipStatus::Active->value,
        'membership_type' => MembershipType::Full->value,
    ], $church);

    DB::table('group_member')->insert([
        'id' => (string) str()->uuid(),
        'group_id' => $group->id,
        'member_id' => $matchingMember->id,
        'role' => 'member',
        'joined_at' => now()->toDateString(),
        'left_at' => null,
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    createChurchMember([
        'first_name' => 'Bola',
        'last_name' => 'Visitor',
        'membership_status' => MembershipStatus::Visitor->value,
    ], $church);

    $otherChurch = Church::factory()->create();
    createChurchMember([
        'first_name' => 'Outside',
        'last_name' => 'Church',
    ], $otherChurch);

    $response = $this->actingAs($user)->get(route('members.index', [
        'search' => 'Ada',
        'status' => MembershipStatus::Active->value,
        'type' => MembershipType::Full->value,
        'group_id' => $group->id,
        'family_id' => $family->id,
        'per_page' => 30,
    ]));

    $response->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('app/members')
            ->has('members', 1)
            ->where('members.0.id', $matchingMember->id)
            ->where('pagination.total', 1)
            ->where('filters.search', 'Ada')
            ->where('filters.status', MembershipStatus::Active->value)
            ->where('filters.per_page', 30)
            ->where('stats.total', 2)
            ->where('stats.active', 1)
            ->where('stats.visitors', 1)
            ->where('can.create', true)
            ->where('can.export', true)
            ->has('groups', 1)
            ->has('families', 1));
});

test('members index is forbidden without members view permission', function () {
    $user = createChurchRoleUser([]);

    $this->actingAs($user)
        ->get(route('members.index'))
        ->assertForbidden();
});

test('members can be created with church defaults and church scoped family assignments', function () {
    $user = createChurchUser();
    $church = $user->church;
    $family = createChurchFamily(['name' => 'Okafor Family'], $church);

    $church->setting()->firstOrCreate([])->update([
        'default_membership_status' => MembershipStatus::Prospect->value,
        'default_membership_type' => MembershipType::Associate->value,
    ]);

    $response = $this->actingAs($user)
        ->post(route('members.store'), [
            'first_name' => 'Ngozi',
            'last_name' => 'Okafor',
            'email' => 'ngozi@example.test',
            'phone' => '08011112222',
            'family_id' => $family->id,
        ]);

    $response->assertRedirect(route('members.index'))
        ->assertSessionHas('success', 'Member Ngozi Okafor was created.');

    $member = Member::withoutGlobalScopes()
        ->where('church_id', $church->id)
        ->where('email', 'ngozi@example.test')
        ->firstOrFail();

    expect($member->added_by)->toBe($user->id)
        ->and($member->family_id)->toBe($family->id)
        ->and($member->membership_status)->toBe(MembershipStatus::Prospect)
        ->and($member->membership_type)->toBe(MembershipType::Associate)
        ->and($member->member_number)->toStartWith('MBR-');

    $this->assertModelExists($member);
});

test('member creation validates configured required fields and rejects foreign families', function () {
    $user = createChurchUser();
    $church = $user->church;
    $church->setting()->firstOrCreate([])->update([
        'required_member_fields' => ['email', 'family'],
    ]);

    $otherChurch = Church::factory()->create();
    $foreignFamily = createChurchFamily(['name' => 'Foreign Family'], $otherChurch);

    $this->actingAs($user)
        ->from(route('members.index'))
        ->post(route('members.store'), [
            'first_name' => 'Missing',
            'last_name' => 'Fields',
            'phone' => '08012345678',
            'family_id' => $foreignFamily->id,
        ])
        ->assertRedirect(route('members.index'))
        ->assertSessionHasErrors(['email', 'family_id']);
});

test('members export streams csv output for selected ids within the current church only', function () {
    $user = createChurchUser();
    $church = $user->church;
    $included = createChurchMember([
        'first_name' => 'Export',
        'last_name' => 'Allowed',
        'email' => 'export-allowed@example.test',
    ], $church);

    $excludedChurch = Church::factory()->create();
    $excluded = createChurchMember([
        'first_name' => 'Export',
        'last_name' => 'Blocked',
        'email' => 'export-blocked@example.test',
    ], $excludedChurch);

    $response = $this->actingAs($user)
        ->get(route('members.export', [
            'ids' => [$included->id, $excluded->id],
        ]));

    $response->assertOk();

    $csv = $response->streamedContent();

    expect($response->headers->get('content-type'))->toContain('text/csv')
        ->and($csv)->toContain('"Member Number","First Name","Last Name"')
        ->and($csv)->toContain('export-allowed@example.test')
        ->and($csv)->not->toContain('export-blocked@example.test');
});

test('linked members show a delete block reason and cannot be deleted', function () {
    $user = createChurchUser();
    $linkedUser = User::factory()->create([
        'church_id' => $user->church_id,
        'role_id' => $user->role_id,
    ]);

    $member = createChurchMember([
        'first_name' => 'Linked',
        'last_name' => 'Member',
        'user_id' => $linkedUser->id,
    ], $user->church);

    $this->actingAs($user)
        ->get(route('members.show', $member))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('app/members/show')
            ->where('can.delete', false)
            ->where(
                'can.delete_blocked_reason',
                'This member is linked to a user account. Unlink the account before deletion.',
            ));

    $this->actingAs($user)
        ->from(route('members.show', $member))
        ->delete(route('members.destroy', $member))
        ->assertRedirect(route('members.show', $member))
        ->assertSessionHas(
            'error',
            'This member is linked to a user account. Unlink the account before deletion.',
        );

    $this->assertModelExists($member->fresh());
});

test('linked users may update their own member profile without the members update permission', function () {
    $owner = createChurchUser();
    $user = createChurchRoleUser([Permission::MEMBERS_VIEW], $owner->church, [
        'name' => 'Linked User',
        'email' => 'linked-user@example.test',
    ]);

    $member = createChurchMember([
        'first_name' => 'Linked',
        'last_name' => 'User',
        'user_id' => $user->id,
    ], $owner->church);

    $this->actingAs($user)
        ->from(route('members.show', $member))
        ->put(route('members.update', $member), memberPayload($member, [
            'city' => 'Abuja',
            'state' => 'FCT',
        ]))
        ->assertRedirect(route('members.show', $member))
        ->assertSessionHas('success', 'Member Linked User was updated.');

    expect($member->fresh()->city)->toBe('Abuja')
        ->and($member->fresh()->state)->toBe('FCT');
});

test('updating an active member to inactive removes group leadership and active memberships', function () {
    $user = createChurchUser();
    $church = $user->church;
    $member = createChurchMember([
        'first_name' => 'Active',
        'last_name' => 'Leader',
        'membership_status' => MembershipStatus::Active->value,
    ], $church);

    $group = Group::factory()->create([
        'church_id' => $church->id,
        'name' => 'Follow Up Team',
        'leader_id' => $member->id,
    ]);

    DB::table('group_member')->insert([
        'id' => (string) str()->uuid(),
        'group_id' => $group->id,
        'member_id' => $member->id,
        'role' => 'leader',
        'joined_at' => now()->subMonth()->toDateString(),
        'left_at' => null,
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    $this->actingAs($user)
        ->from(route('members.show', $member))
        ->put(route('members.update', $member), memberPayload($member, [
            'membership_status' => MembershipStatus::Inactive->value,
        ]))
        ->assertRedirect(route('members.show', $member));

    expect($member->fresh()->membership_status)->toBe(MembershipStatus::Inactive)
        ->and($group->fresh()->leader_id)->toBeNull()
        ->and(
            DB::table('group_member')
                ->where('group_id', $group->id)
                ->where('member_id', $member->id)
                ->value('left_at'),
        )->not->toBeNull();
});

test('bulk destroy deletes deletable members and skips linked accounts', function () {
    $user = createChurchUser();
    $deletable = createChurchMember([
        'first_name' => 'Delete',
        'last_name' => 'Me',
    ], $user->church);

    $linkedUser = User::factory()->create([
        'church_id' => $user->church_id,
        'role_id' => $user->role_id,
    ]);
    $linked = createChurchMember([
        'first_name' => 'Keep',
        'last_name' => 'Me',
        'user_id' => $linkedUser->id,
    ], $user->church);

    $this->actingAs($user)
        ->from(route('members.index'))
        ->post(route('members.bulk-destroy'), [
            'ids' => [$deletable->id, $linked->id],
        ])
        ->assertRedirect(route('members.index'))
        ->assertSessionHas(
            'success',
            '1 deleted, 1 skipped (linked accounts or missing permission).',
        );

    $this->assertSoftDeleted($deletable);
    $this->assertNotSoftDeleted($linked);
});

test('member show includes recent attendance and active group activity', function () {
    $user = createChurchUser();
    $church = $user->church;
    $member = createChurchMember([
        'first_name' => 'Activity',
        'last_name' => 'Member',
    ], $church);

    $group = Group::factory()->create([
        'church_id' => $church->id,
        'name' => 'Prayer Team',
    ]);

    DB::table('group_member')->insert([
        'id' => (string) str()->uuid(),
        'group_id' => $group->id,
        'member_id' => $member->id,
        'role' => 'member',
        'joined_at' => now()->subWeeks(2)->toDateString(),
        'left_at' => null,
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    $service = Service::factory()->create([
        'church_id' => $church->id,
        'created_by' => $user->id,
        'service_date' => now()->subDay(),
    ]);

    Attendance::query()->create([
        'church_id' => $church->id,
        'service_id' => $service->id,
        'member_id' => $member->id,
        'status' => AttendanceStatus::PRESENT->value,
        'marked_by' => $user->id,
    ]);

    $this->actingAs($user)
        ->get(route('members.show', $member))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('app/members/show')
            ->where('member.id', $member->id)
            ->where('attendance.attended_count', 1)
            ->has('attendance.last_services', 1)
            ->where('attendance.last_services.0.id', $service->id)
            ->has('activity.groups', 1)
            ->where('activity.groups.0.name', 'Prayer Team'));
});

/**
 * @return array<string, mixed>
 */
function memberPayload(Member $member, array $overrides = []): array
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
