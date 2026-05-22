<?php

declare(strict_types=1);

use App\Mail\InvitationMail;
use App\Models\Invitation;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

uses(RefreshDatabase::class);

test('sending an invitation delivers a branded html and plain-text email', function () {
    Mail::fake();
    Log::spy();

    $inviter = createChurchUser([
        'name' => 'Pastor Ada',
        'email' => 'pastor.ada@example.test',
    ]);
    $church = $inviter->church;

    $church->update([
        'name' => 'Grace Point Church',
        'logo_path' => "church-assets/{$church->id}/logo/logo.png",
        'brand_primary_color' => '#14532D',
        'brand_secondary_color' => '#E8F1EC',
    ]);

    $church->emailTemplates()
        ->where('key', 'invite')
        ->update([
            'body_html' => '<p>We would love to have you worship with us.</p><p>Your invitation is ready below.</p>',
        ]);

    $this->actingAs($inviter)
        ->from(route('team.index'))
        ->post(route('invitations.store'), [
            'email' => 'new.member@example.test',
            'note' => 'Please join the hospitality team this month.',
        ])
        ->assertRedirect(route('team.index'))
        ->assertSessionHas('success', 'Invitation sent successfully.');

    $expectedLogoUrl = url((string) $church->fresh()->logo_url);
    $invitation = Invitation::query()
        ->where('church_id', $church->id)
        ->where('email', 'new.member@example.test')
        ->firstOrFail();

    Mail::assertQueued(InvitationMail::class, function (InvitationMail $mail) use ($expectedLogoUrl): bool {
        $html = $mail->render();

        expect($html)->not->toContain('invited you to create your account and connect');

        $mail->assertSeeInHtml('Grace Point Church');
        $mail->assertSeeInHtml('Accept invitation');
        $mail->assertSeeInHtml($expectedLogoUrl);
        $mail->assertSeeInHtml('Pastor Ada');
        $mail->assertSeeInHtml('hospitality team');
        $mail->assertSeeInHtml('worship with us');
        $mail->assertSeeInText('Grace Point Church');
        $mail->assertSeeInText('Accept this invitation');
        $mail->assertSeeInText('Pastor Ada');
        $mail->assertSeeInText('hospitality team');

        return true;
    });

    Log::shouldHaveReceived('info')
        ->once()
        ->withArgs(fn (string $message, array $context): bool => $message === 'Queued invitation email.'
            && $context['invitation_id'] === $invitation->id
            && $context['church_id'] === $church->id
            && $context['invited_by'] === $inviter->id
            && $context['email'] === 'new.member@example.test'
            && $context['mode'] === 'single');
});
