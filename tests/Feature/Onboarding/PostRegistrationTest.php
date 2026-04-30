<?php

declare(strict_types=1);

use App\Enums\UserStatus;
use App\Models\Church;
use App\Models\User;
use App\Permissions\DefaultRoles;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;

uses(RefreshDatabase::class);

test('post registration points users without a church to church onboarding', function () {
    $user = User::factory()->create([
        'status' => UserStatus::PENDING->value,
        'email_verified_at' => null,
    ]);

    $this->actingAs($user)
        ->get(route('onboarding.post-registration'))
        ->assertSuccessful()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('onboarding/post-registration')
            ->where('hasChurch', false)
            ->where('nextUrl', route('onboarding.church', absolute: false)));
});

test('church onboarding creates a church assigns the admin role and activates the user', function () {
    $user = User::factory()->create([
        'status' => UserStatus::PENDING->value,
        'email_verified_at' => null,
    ]);

    $this->actingAs($user)
        ->post(route('onboarding.church.store'), [
            'name' => 'Grace Assembly',
            'email' => 'hello@graceassembly.org',
            'phone' => '+2348000000000',
            'address' => '12 Church Street',
            'country' => 'Nigeria',
            'state' => 'Lagos',
            'city' => 'Ikeja',
        ])
        ->assertRedirect(route('dashboard'));

    $user->refresh();
    $church = Church::query()->where('owner_id', $user->id)->firstOrFail();
    $adminRole = $church->roles()->where('name', DefaultRoles::ADMIN)->firstOrFail();

    expect($church->name)->toBe('Grace Assembly')
        ->and($user->church_id)->toBe($church->id)
        ->and($user->role_id)->toBe($adminRole->id)
        ->and($user->status)->toBe(UserStatus::ACTIVE->value);
});

test('users who already belong to a church are redirected away from church onboarding', function () {
    $user = createChurchUser();

    $this->actingAs($user)
        ->get(route('onboarding.church'))
        ->assertRedirect(route('dashboard'));
});
