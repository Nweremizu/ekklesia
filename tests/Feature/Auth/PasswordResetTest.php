<?php

declare(strict_types=1);

use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;

uses(RefreshDatabase::class);

test('forgot password sends a reset notification for existing users', function () {
    Notification::fake();

    $user = User::factory()->create([
        'email' => 'reset-me@example.com',
        'status' => UserStatus::ACTIVE->value,
    ]);

    $this->from(route('password.request'))
        ->post(route('password.email'), [
            'email' => 'reset-me@example.com',
        ])
        ->assertRedirect(route('password.request'))
        ->assertSessionHas('status');

    Notification::assertSentTo($user, ResetPassword::class);
});

test('password reset accepts a valid token and updates the password', function () {
    $user = User::factory()->create([
        'email' => 'valid-reset@example.com',
        'password' => 'password',
        'status' => UserStatus::ACTIVE->value,
    ]);

    $oldRememberToken = $user->remember_token;
    $token = passwordResetTokenFor($user);

    $this->post(route('password.store'), [
        'token' => $token,
        'email' => 'valid-reset@example.com',
        'password' => 'new-password',
        'password_confirmation' => 'new-password',
    ])->assertRedirect(route('login'))
        ->assertSessionHas('status');

    $user->refresh();

    expect(Hash::check('new-password', $user->password))->toBeTrue()
        ->and($user->remember_token)->not->toBe($oldRememberToken);
});

test('password reset rejects invalid token and email combinations', function () {
    User::factory()->create([
        'email' => 'invalid-reset@example.com',
        'status' => UserStatus::ACTIVE->value,
    ]);

    $this->from(route('password.reset', ['token' => 'invalid-token']))
        ->post(route('password.store'), [
            'token' => 'invalid-token',
            'email' => 'invalid-reset@example.com',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])
        ->assertRedirect(route('password.reset', ['token' => 'invalid-token']))
        ->assertSessionHasErrors('email');
});
