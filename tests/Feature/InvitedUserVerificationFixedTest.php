<?php

use App\Models\Invitation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;

uses(RefreshDatabase::class);

test('regression: invited user is activated after verifying email', function () {
    $inviter = createChurchUser();

    $email = 'invitee2@example.test';
    $token = Str::random(64);

    Invitation::create([
        'church_id' => $inviter->church_id,
        'email' => $email,
        'invited_by' => $inviter->id,
        'token' => $token,
        'expires_at' => now()->addDays(7),
    ]);

    $this->post(route('register'), [
        'name' => 'Invitee Two',
        'email' => $email,
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
        'invitation_token' => $token,
    ])->assertRedirect(route('onboarding.post-registration'));

    $user = User::where('email', $email)->firstOrFail();

    expect($user->isPending())->toBeTrue();

    $url = emailVerificationUrlFor($user);
    $this->actingAs($user)->get($url)->assertRedirect(route('dashboard'));

    $user->refresh();

    expect($user->isActive())->toBeTrue();
});
