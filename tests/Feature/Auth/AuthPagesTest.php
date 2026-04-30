<?php

declare(strict_types=1);

use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;

uses(RefreshDatabase::class);

test('guest auth pages render the expected inertia screens', function (string $routeName, array $parameters, string $component) {
    $this->get(route($routeName, $parameters))
        ->assertSuccessful()
        ->assertInertia(fn (AssertableInertia $page) => $page->component($component));
})->with([
    'login' => ['login', [], 'auth/login'],
    'register' => ['register', [], 'auth/register'],
    'forgot password' => ['password.request', [], 'auth/forgot-password'],
    'reset password' => ['password.reset', ['token' => 'test-token', 'email' => 'tester@example.com'], 'auth/reset-password'],
]);

test('verify email page renders for authenticated unverified users', function () {
    $user = User::factory()->create([
        'status' => UserStatus::ACTIVE->value,
        'email_verified_at' => null,
    ]);

    $this->actingAs($user)
        ->get(route('verification.notice'))
        ->assertSuccessful()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('auth/verify-email')
            ->where('status', null));
});

test('confirm password page renders for authenticated users', function () {
    $user = User::factory()->create([
        'status' => UserStatus::ACTIVE->value,
    ]);

    $this->actingAs($user)
        ->get(route('password.confirm'))
        ->assertSuccessful()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('auth/confirm-password'));
});
