<?php

declare(strict_types=1);

use App\Enums\UserStatus;
use App\Models\Church;
use App\Models\User;
use App\Notifications\QueuedVerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;

uses(RefreshDatabase::class);

test('verified active users can log in and reach the dashboard', function () {
    $user = createChurchUser([
        'email' => 'verified@example.com',
        'password' => 'password',
    ]);

    $this->post(route('login.store'), [
        'email' => 'verified@example.com',
        'password' => 'password',
    ])->assertRedirect(route('dashboard'));

    $this->assertAuthenticatedAs($user);
});

test('active unverified users are redirected to the verification notice and sent a verification email', function () {
    Notification::fake();

    $user = User::factory()->create([
        'email' => 'unverified@example.com',
        'password' => 'password',
        'status' => UserStatus::ACTIVE->value,
        'email_verified_at' => null,
    ]);

    $this->post(route('login.store'), [
        'email' => 'unverified@example.com',
        'password' => 'password',
    ])->assertRedirect(route('verification.notice'));

    $this->assertAuthenticatedAs($user);
    Notification::assertSentTo($user, QueuedVerifyEmail::class);
});

test('pending users without a church are redirected to church onboarding after login', function () {
    User::factory()->create([
        'email' => 'pending@example.com',
        'password' => 'password',
        'status' => UserStatus::PENDING->value,
        'church_id' => null,
    ]);

    $this->post(route('login.store'), [
        'email' => 'pending@example.com',
        'password' => 'password',
    ])->assertRedirect(route('onboarding.church'));

    $this->assertAuthenticated();
});

test('pending invited users with a church are blocked from logging in', function () {
    $church = Church::factory()->create();

    User::factory()->create([
        'email' => 'pending-invited@example.com',
        'password' => 'password',
        'status' => UserStatus::PENDING->value,
        'church_id' => $church->id,
    ]);

    $this->from(route('login'))
        ->post(route('login.store'), [
            'email' => 'pending-invited@example.com',
            'password' => 'password',
        ])
        ->assertRedirect(route('login'))
        ->assertSessionHasErrors([
            'email' => 'Your account is pending approval. Please check your email.',
        ]);

    $this->assertGuest();
});

test('invalid credentials are rejected', function () {
    User::factory()->create([
        'email' => 'invalid@example.com',
        'password' => 'password',
        'status' => UserStatus::ACTIVE->value,
    ]);

    $this->from(route('login'))
        ->post(route('login.store'), [
            'email' => 'invalid@example.com',
            'password' => 'wrong-password',
        ])
        ->assertRedirect(route('login'))
        ->assertSessionHasErrors('email');

    $this->assertGuest();
});

test('login attempts are throttled after repeated failures', function () {
    User::factory()->create([
        'email' => 'throttle@example.com',
        'password' => 'password',
        'status' => UserStatus::ACTIVE->value,
    ]);

    foreach (range(1, 5) as $attempt) {
        $this->from(route('login'))
            ->post(route('login.store'), [
                'email' => 'throttle@example.com',
                'password' => 'wrong-password',
            ])
            ->assertRedirect(route('login'));
    }

    $this->from(route('login'))
        ->post(route('login.store'), [
            'email' => 'throttle@example.com',
            'password' => 'wrong-password',
        ])
        ->assertRedirect(route('login'))
        ->assertSessionHasErrors('email');

    expect(session('errors')->get('email')[0])->toContain('Too many login attempts');
    $this->assertGuest();
});
