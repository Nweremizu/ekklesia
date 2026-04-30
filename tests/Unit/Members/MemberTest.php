<?php

declare(strict_types=1);

use App\Enums\MembershipStatus;
use App\Models\Member;

test('member exposes display and full name helpers', function () {
    $member = new Member([
        'first_name' => 'Ada',
        'middle_name' => 'Nneka',
        'last_name' => 'Okafor',
    ]);

    expect($member->display_name)->toBe('Ada Okafor')
        ->and($member->full_name)->toBe('Ada Nneka Okafor');
});

test('member display name ignores an absent middle name', function () {
    $member = new Member([
        'first_name' => 'Ada',
        'middle_name' => null,
        'last_name' => 'Okafor',
    ]);

    expect($member->display_name)->toBe('Ada Okafor');
});

test('member status and linked account helpers reflect the underlying attributes', function () {
    $member = new Member([
        'membership_status' => MembershipStatus::Active->value,
        'user_id' => 'linked-user-id',
    ]);

    expect($member->isActive())->toBeTrue()
        ->and($member->hasUserAccount())->toBeTrue();
});

test('member profile photo url falls back to the generated avatar service', function () {
    $member = new Member([
        'first_name' => 'Grace',
        'last_name' => 'Wright',
        'profile_photo_path' => null,
    ]);

    expect($member->profile_photo_url)->toContain('ui-avatars.com')
        ->and($member->profile_photo_url)->toContain('Grace+Wright');
});
