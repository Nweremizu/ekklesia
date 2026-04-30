<?php

declare(strict_types=1);

use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('public auth pages do not emit smoke failures', function () {
    visit([
        '/login',
        '/register',
        '/forgot-password',
        route('password.reset', ['token' => 'smoke-token', 'email' => 'smoke@example.com'], absolute: false),
    ])->assertNoSmoke();
});

test('authenticated auth and onboarding pages do not emit smoke failures', function () {
    $user = User::factory()->create([
        'status' => UserStatus::PENDING->value,
        'email_verified_at' => null,
    ]);

    $this->actingAs($user);

    visit([
        '/confirm-password',
        '/email/verify',
        '/onboarding/post-registration',
        '/onboarding/church',
    ])->assertNoSmoke();
});
