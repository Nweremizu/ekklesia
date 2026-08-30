<?php

declare(strict_types=1);

use App\Enums\UserStatus;
use App\Models\User;
use App\Notifications\QueuedVerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;

uses(RefreshDatabase::class);

test('verified users are redirected away from the verification notice', function () {
    $user = createChurchUser();

    $this->actingAs($user)
        ->get(route('verification.notice'))
        ->assertRedirect(route('dashboard'));
});

test('verification resend sends a new verification notification', function () {
    Notification::fake();

    $user = User::factory()->create([
        'status' => UserStatus::ACTIVE->value,
        'email_verified_at' => null,
    ]);

    $this->actingAs($user)
        ->post(route('verification.send'))
        ->assertRedirect();

    Notification::assertSentTo($user, QueuedVerifyEmail::class);
});

test('signed verification link marks the user as verified and redirects to church onboarding when no church', function () {
    $user = User::factory()->create([
        'status' => UserStatus::PENDING->value,
        'church_id' => null,
        'email_verified_at' => null,
    ]);

    $this->actingAs($user)
        ->get(emailVerificationUrlFor($user))
        ->assertRedirect(route('onboarding.church'));

    expect($user->fresh()->hasVerifiedEmail())->toBeTrue();
});

test('signed verification link redirects to dashboard when user already has a church', function () {
    $user = createChurchUser(['email_verified_at' => null]);

    $this->actingAs($user)
        ->get(emailVerificationUrlFor($user))
        ->assertRedirect(route('dashboard'));

    expect($user->fresh()->hasVerifiedEmail())->toBeTrue();
});

test('invited pending user is activated on email verification', function () {
    $inviter = createChurchUser();
    $church = $inviter->church;

    $invitedUser = User::factory()->create([
        'church_id' => $church->id,
        'invited_by' => $inviter->id,
        'status' => UserStatus::PENDING->value,
        'email_verified_at' => null,
    ]);

    $this->actingAs($invitedUser)
        ->get(emailVerificationUrlFor($invitedUser))
        ->assertRedirect(route('dashboard'));

    expect($invitedUser->fresh()->status)->toBe(UserStatus::ACTIVE->value);
});
