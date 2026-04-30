<?php

declare(strict_types=1);

use App\Enums\GroupType;
use App\Models\Group;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

test('group casts type and meeting time attributes', function () {
    $group = new Group([
        'type' => 'choir',
        'meeting_time' => '18:30:00',
        'is_active' => 1,
    ]);

    expect($group->type)->toBe(GroupType::Choir)
        ->and($group->meeting_time?->format('H:i'))->toBe('18:30')
        ->and($group->is_active)->toBeTrue();
});

test('group members excludes left memberships while all members retains historical memberships', function () {
    $user = createChurchUser();
    $church = $user->church;
    $group = createChurchGroup([], $church);
    $activeMember = createChurchMember([], $church);
    $formerMember = createChurchMember([], $church);

    $this->actingAs($user);

    attachMemberToGroup($group, $activeMember, ['left_at' => null]);
    attachMemberToGroup($group, $formerMember, [
        'left_at' => now()->subDay()->toDateString(),
    ]);

    expect($group->fresh()->members->pluck('id')->all())->toBe([$activeMember->id])
        ->and($group->fresh()->allMembers->pluck('id')->all())
        ->toContain($activeMember->id, $formerMember->id);
});

test('group filter scope applies search, type, active, parent, and leader filters together', function () {
    $user = createChurchUser();
    $church = $user->church;
    $leader = createChurchMember([], $church);
    $parent = createChurchGroup(['name' => 'Parent Group'], $church);
    $matchingGroup = createChurchGroup([
        'name' => 'Prayer Hub',
        'description' => 'Midweek prayer team',
        'type' => 'cell',
        'is_active' => true,
        'leader_id' => $leader->id,
        'parent_group_id' => $parent->id,
    ], $church);

    createChurchGroup([
        'name' => 'Prayer Hub',
        'type' => 'choir',
        'leader_id' => $leader->id,
        'parent_group_id' => $parent->id,
    ], $church);
    createChurchGroup([
        'name' => 'Dormant Cell',
        'description' => 'Midweek prayer team',
        'type' => 'cell',
        'is_active' => false,
        'leader_id' => $leader->id,
        'parent_group_id' => $parent->id,
    ], $church);

    $this->actingAs($user);

    $filteredIds = Group::query()
        ->filter([
            'search' => 'Prayer',
            'type' => 'cell',
            'is_active' => true,
            'parent_group_id' => $parent->id,
            'leader_id' => $leader->id,
        ])
        ->pluck('id')
        ->all();

    expect($filteredIds)->toBe([$matchingGroup->id]);
});
