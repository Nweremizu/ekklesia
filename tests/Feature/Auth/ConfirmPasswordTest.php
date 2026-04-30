<?php

declare(strict_types=1);

use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('confirm password stores the password confirmed timestamp in the session', function () {
    $user = User::factory()->create([
        'password' => 'password',
        'status' => UserStatus::ACTIVE->value,
    ]);

    $this->actingAs($user)
        ->post(route('password.confirm.store'), [
            'password' => 'password',
        ])
        ->assertRedirect(route('dashboard'))
        ->assertSessionHas('auth.password_confirmed_at');
});

test('confirm password rejects the wrong password', function () {
    $user = User::factory()->create([
        'password' => 'password',
        'status' => UserStatus::ACTIVE->value,
    ]);

    $this->actingAs($user)
        ->from(route('password.confirm'))
        ->post(route('password.confirm.store'), [
            'password' => 'wrong-password',
        ])
        ->assertRedirect(route('password.confirm'))
        ->assertSessionHasErrors('password');
});
