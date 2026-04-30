<?php

declare(strict_types=1);

use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;

uses(RefreshDatabase::class);

test('self registration creates a pending unverified user and redirects to post registration onboarding', function () {
    Event::spy();
    Notification::fake();

    $response = $this->post(route('register.store'), [
        'name' => 'Ada Okafor',
        'email' => 'ada@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $user = User::query()->where('email', 'ada@example.com')->firstOrFail();

    $response->assertRedirect(route('onboarding.post-registration'));

    Event::assertDispatched(Registered::class, fn (Registered $event) => $event->user->is($user));
    Notification::assertSentTo($user, VerifyEmail::class);

    $this->assertAuthenticatedAs($user);

    expect($user->status)->toBe(UserStatus::PENDING->value)
        ->and($user->email_verified_at)->toBeNull();
});
