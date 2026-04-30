<?php

declare(strict_types=1);

use App\Models\Group;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

test('authenticated users can create a group from the groups page without browser smoke failures', function () {
    $user = createChurchUser();
    $user->church->setting()->firstOrCreate([])->update([
        'group_leader_required' => false,
        'default_group_type' => 'small_group',
    ]);

    $this->actingAs($user);

    $page = visit('/groups');

    $page->assertSee('Groups')
        ->assertNoSmoke()
        ->click('Add group')
        ->assertSee('Create group')
        ->type('#name', 'Browser Prayer Team')
        ->click('#create-group-submit')
        ->assertSee('Browser Prayer Team')
        ->assertNoSmoke();

    $group = Group::withoutGlobalScopes()
        ->where('church_id', $user->church_id)
        ->where('name', 'Browser Prayer Team')
        ->firstOrFail();

    $page->assertPathIs(route('groups.show', $group, false));
});

test('authenticated users can add members to a group and edit its details without javascript failures', function () {
    $user = createChurchUser();
    $user->church->setting()->firstOrCreate([])->update([
        'group_leader_required' => false,
        'group_max_members' => 5,
    ]);

    $group = createChurchGroup([
        'name' => 'Browser Follow Up Team',
        'meeting_location' => 'Old Hall',
    ], $user->church);
    $member = createChurchMember([
        'first_name' => 'Ada',
        'last_name' => 'Okafor',
    ], $user->church);

    $this->actingAs($user);

    $page = visit(route('groups.show', $group, false));

    $page->assertSee('Browser Follow Up Team')
        ->assertNoSmoke()
        ->click('Add members')
        ->assertSee('Pick one or more members')
        ->click('Ada Okafor')
        ->click('#add-group-members-submit')
        ->assertSee('Ada Okafor')
        ->assertNoSmoke()
        ->click('Edit group')
        ->assertPathIs(route('groups.edit', $group, false))
        ->fill('meeting_location', 'Main Hall')
        ->click('Save changes')
        ->assertSee('Saved')
        ->assertNoSmoke();

    expect($group->fresh()->meeting_location)->toBe('Main Hall')
        ->and(
            DB::table('group_member')
                ->where('group_id', $group->id)
                ->where('member_id', $member->id)
                ->exists(),
        )->toBeTrue();
});

test('group pages do not emit smoke failures for authenticated users', function () {
    $user = createChurchUser();
    $group = createChurchGroup([], $user->church);

    $this->actingAs($user);

    visit('/groups')
        ->assertSee('Groups')
        ->assertNoSmoke();

    visit(route('groups.show', $group, false))
        ->assertSee($group->name)
        ->assertNoSmoke();

    visit(route('groups.edit', $group, false))
        ->assertSee('Editing group')
        ->assertNoSmoke();
});
