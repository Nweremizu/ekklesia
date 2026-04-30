<?php

declare(strict_types=1);

use App\Enums\UserStatus;
use App\Models\Church;
use App\Models\Invitation;
use App\Models\Member;
use App\Models\Role;
use App\Models\User;
use App\Permissions\DefaultRoles;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('valid invitation links redirect to registration with the expected query parameters', function () {
    $inviter = createChurchUser([
        'email' => 'inviter@example.com',
    ]);

    $invitation = Invitation::factory()->create([
        'church_id' => $inviter->church_id,
        'invited_by' => $inviter->id,
        'email' => 'invitee@example.com',
        'token' => 'valid-token',
    ]);

    $response = $this->get(route('invitations.accept', ['token' => $invitation->token]));

    $response->assertRedirect(route('register', [
        'invitation_token' => 'valid-token',
        'email' => 'invitee@example.com',
        'church_id' => $inviter->church_id,
        'inviter_id' => $inviter->id,
    ]));
});

test('invalid used or expired invitation links redirect back to registration with an error', function (array $attributes) {
    $response = $this->get(route('invitations.accept', ['token' => Invitation::factory()->create($attributes)->token]));

    $response->assertRedirect(route('register'))
        ->assertSessionHasErrors('invitation_token');
})->with([
    'accepted invitation' => [[
        'accepted_at' => now(),
    ]],
    'expired invitation' => [[
        'expires_at' => now()->subMinute(),
    ]],
]);

test('invited registration prefers the explicit invitation role over the default invite role', function () {
    $inviter = createChurchUser();
    $church = $inviter->church;

    $defaultRole = $church->roles()->create([
        'name' => 'Default Invite Role',
        'description' => 'Default invitation role',
        'is_system' => false,
        'permissions' => [],
    ]);

    $explicitRole = $church->roles()->create([
        'name' => 'Worship Leader',
        'description' => 'Explicit invitation role',
        'is_system' => false,
        'permissions' => [],
    ]);

    $church->setting()->update([
        'default_invite_role_id' => $defaultRole->id,
    ]);

    $invitation = Invitation::factory()->create([
        'church_id' => $church->id,
        'invited_by' => $inviter->id,
        'email' => 'invitee@example.com',
        'role_id' => $explicitRole->id,
    ]);

    $response = $this->post(route('register.store'), [
        'name' => 'Invited User',
        'email' => 'invitee@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'invitation_token' => $invitation->token,
        'church_id' => $church->id,
        'inviter_id' => $inviter->id,
    ]);

    $user = User::query()->where('email', 'invitee@example.com')->firstOrFail();

    $response->assertRedirect(route('onboarding.post-registration'));
    $this->assertAuthenticatedAs($user);

    expect($user->church_id)->toBe($church->id)
        ->and($user->role_id)->toBe($explicitRole->id)
        ->and($user->invited_by)->toBe($inviter->id)
        ->and($user->status)->toBe(UserStatus::PENDING->value);

    expect($invitation->fresh()->accepted_by)->toBe($user->id)
        ->and($invitation->fresh()->accepted_at)->not->toBeNull();
});

test('invited registration falls back to the church default invite role', function () {
    $inviter = createChurchUser();
    $church = $inviter->church;

    $defaultRole = Role::query()->create([
        'church_id' => $church->id,
        'name' => 'Choir',
        'description' => 'Default invitation role',
        'is_system' => false,
        'permissions' => [],
    ]);

    $church->setting()->update([
        'default_invite_role_id' => $defaultRole->id,
    ]);

    $invitation = Invitation::factory()->create([
        'church_id' => $church->id,
        'invited_by' => $inviter->id,
        'email' => 'default-role@example.com',
        'role_id' => null,
    ]);

    $this->post(route('register.store'), [
        'name' => 'Default Role User',
        'email' => 'default-role@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'invitation_token' => $invitation->token,
        'church_id' => $church->id,
        'inviter_id' => $inviter->id,
    ])->assertRedirect(route('onboarding.post-registration'));

    expect(User::query()->where('email', 'default-role@example.com')->firstOrFail()->role_id)->toBe($defaultRole->id);
});

test('invited registration falls back to the member role and links a matching member account', function () {
    $inviter = createChurchUser();
    $church = $inviter->church;

    $invitation = Invitation::factory()->create([
        'church_id' => $church->id,
        'invited_by' => $inviter->id,
        'email' => 'member-link@example.com',
        'role_id' => null,
    ]);

    $member = Member::withoutGlobalScopes()->create([
        'church_id' => $church->id,
        'user_id' => null,
        'family_id' => null,
        'added_by' => null,
        'member_number' => 'MBR-10001',
        'first_name' => 'Linked',
        'last_name' => 'Member',
        'middle_name' => null,
        'gender' => 'female',
        'date_of_birth' => now()->subYears(25)->toDateString(),
        'marital_status' => 'single',
        'occupation' => 'Engineer',
        'employer' => 'Ekklesia',
        'email' => 'member-link@example.com',
        'phone' => '08000000000',
        'address' => '12 Church Street',
        'city' => 'Lagos',
        'state' => 'Lagos',
        'country' => 'Nigeria',
        'membership_status' => 'active',
        'membership_type' => 'full',
        'joined_at' => now()->toDateString(),
        'emergency_contact_name' => 'Friend',
        'emergency_contact_phone' => '08000000001',
        'emergency_contact_relationship' => 'Friend',
    ]);

    $this->post(route('register.store'), [
        'name' => 'Linked Member',
        'email' => 'member-link@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'invitation_token' => $invitation->token,
        'church_id' => $church->id,
        'inviter_id' => $inviter->id,
    ])->assertRedirect(route('onboarding.post-registration'));

    $user = User::query()->where('email', 'member-link@example.com')->firstOrFail();
    $fallbackRole = Role::query()
        ->where('church_id', $church->id)
        ->where('name', 'Member')
        ->firstOrFail();

    expect($user->role_id)->toBe($fallbackRole->id)
        ->and($member->fresh()->user_id)->toBe($user->id);
});

test('invited users remain blocked on later logins while still pending', function () {
    $church = Church::factory()->create();
    $adminRole = $church->roles()->where('name', DefaultRoles::ADMIN)->firstOrFail();

    User::factory()->create([
        'email' => 'pending-invite@example.com',
        'password' => 'password',
        'status' => UserStatus::PENDING->value,
        'email_verified_at' => now(),
        'church_id' => $church->id,
        'role_id' => $adminRole->id,
    ]);

    $this->from(route('login'))
        ->post(route('login.store'), [
            'email' => 'pending-invite@example.com',
            'password' => 'password',
        ])
        ->assertRedirect(route('login'))
        ->assertSessionHasErrors([
            'email' => 'Your account is pending approval. Please check your email.',
        ]);

    $this->assertGuest();
});
