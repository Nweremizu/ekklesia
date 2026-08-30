<?php

declare(strict_types=1);

use App\Enums\UserStatus;
use App\Models\User;
use App\Notifications\QueuedVerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;

uses(RefreshDatabase::class);

test('self registration creates a pending unverified user and redirects to email verification', function () {
    Notification::fake();

    $response = $this->post(route('register.store'), [
        'name' => 'Ada Okafor',
        'email' => 'ada@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $user = User::query()->where('email', 'ada@example.com')->firstOrFail();

    $response->assertRedirect(route('verification.notice'));

    Notification::assertSentTo($user, QueuedVerifyEmail::class);

    $this->assertAuthenticatedAs($user);

    expect($user->status)->toBe(UserStatus::PENDING->value)
        ->and($user->email_verified_at)->toBeNull();
});

test('registration verification email is queued not sent synchronously', function () {
    Notification::fake();

    $this->post(route('register.store'), [
        'name' => 'Bola Adeyemi',
        'email' => 'bola@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $user = User::query()->where('email', 'bola@example.com')->firstOrFail();

    Notification::assertSentTo($user, QueuedVerifyEmail::class);
});

test('registration verification email is only sent once not twice', function () {
    Notification::fake();

    $this->post(route('register.store'), [
        'name' => 'Chika Eze',
        'email' => 'chika@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $user = User::query()->where('email', 'chika@example.com')->firstOrFail();

    Notification::assertSentToTimes($user, QueuedVerifyEmail::class, 1);
});
