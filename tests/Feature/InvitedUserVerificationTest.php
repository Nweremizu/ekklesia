<?php

use App\Models\Invitation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;

uses(RefreshDatabase::class);

test('invited user becomes active after verifying email', function () {
    $inviter = createChurchUser();

    $email = 'invitee@example.test';
    $token = Str::random(64);

    Invitation::create([
        'church_id' => $inviter->church_id,
        'email' => $email,
        'invited_by' => $inviter->id,
        'token' => $token,
        'expires_at' => now()->addDays(7),
    ]);

    $this->post(route('register'), [
        'name' => 'Invitee',
        'email' => $email,
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
        'invitation_token' => $token,
    ])->assertRedirect(route('onboarding.post-registration'));

    $user = User::where('email', $email)->firstOrFail();

    // User should start pending
    expect($user->isPending())->toBeTrue();

    // Act as the user and visit the signed email verification URL
    $url = emailVerificationUrlFor($user);
    $this->actingAs($user)->get($url)->assertRedirect(route('dashboard'));

    $user->refresh();

    // After verification, invited users should become active
    expect($user->isActive())->toBeTrue();
});
