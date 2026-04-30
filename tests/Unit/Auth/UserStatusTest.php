<?php

declare(strict_types=1);

use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

test('user status helpers reflect whether the user is active or pending', function () {
    $activeUser = new User(['status' => UserStatus::ACTIVE->value]);
    $pendingUser = new User(['status' => UserStatus::PENDING->value]);

    expect($activeUser->isActive())->toBeTrue()
        ->and($activeUser->isPending())->toBeFalse()
        ->and($pendingUser->isActive())->toBeFalse()
        ->and($pendingUser->isPending())->toBeTrue();
});

test('activate updates a pending user to active', function () {
    $user = User::factory()->create([
        'status' => UserStatus::PENDING->value,
    ]);

    $user->activate();

    expect($user->fresh()->status)->toBe(UserStatus::ACTIVE->value);
});
