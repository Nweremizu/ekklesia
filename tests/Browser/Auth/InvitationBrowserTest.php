<?php

declare(strict_types=1);

use App\Models\Invitation;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('invitation acceptance redirects into registration and then into email verification', function () {
    $inviter = createChurchUser([
        'email' => 'browser-inviter@example.com',
    ]);

    $invitation = Invitation::factory()->create([
        'church_id' => $inviter->church_id,
        'invited_by' => $inviter->id,
        'email' => 'browser-invitee@example.com',
        'token' => 'browser-invitation-token',
    ]);

    $page = visit(route('invitations.accept', ['token' => $invitation->token], absolute: false));

    $page->assertPathBeginsWith('/register')
        ->assertSee('Create your account')
        ->assertValue('#email', 'browser-invitee@example.com')
        ->type('#name', 'Browser Invitee')
        ->type('#password', 'password')
        ->type('#password_confirmation', 'password')
        ->click('Create account')
        ->assertPathIs('/onboarding/post-registration')
        ->assertSee('Invite flow detected')
        ->click('Continue')
        ->assertPathIs('/email/verify')
        ->assertSee('Verify your email')
        ->assertNoSmoke();
});
