<?php

declare(strict_types=1);

use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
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

    Notification::assertSentTo($user, VerifyEmail::class);
});

test('signed verification requests mark the user as verified', function () {
    $user = createChurchUser([
        'email_verified_at' => null,
    ]);

    $this->actingAs($user)
        ->get(emailVerificationUrlFor($user))
        ->assertRedirect(route('dashboard'));

    expect($user->fresh()->hasVerifiedEmail())->toBeTrue();
});
