<?php

declare(strict_types=1);

use App\Mail\InvitationMail;
use App\Models\Invitation;
use App\Models\Role;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

uses(RefreshDatabase::class);

test('bulk invitations create new invites, refresh pending ones, and skip duplicates or existing users', function () {
    Mail::fake();
    Log::spy();

    $inviter = createChurchUser();
    $church = $inviter->church;
    $role = Role::query()
        ->where('church_id', $church->id)
        ->where('name', 'Staff')
        ->firstOrFail();

    $newMember = createChurchMember([
        'first_name' => 'Ada',
        'last_name' => 'Create',
        'email' => 'ada.create@example.test',
    ], $church);

    $pendingMember = createChurchMember([
        'first_name' => 'Tolu',
        'last_name' => 'Refresh',
        'email' => 'tolu.refresh@example.test',
    ], $church);

    $existingInvite = Invitation::query()->create([
        'church_id' => $church->id,
        'member_id' => null,
        'email' => 'tolu.refresh@example.test',
        'token' => 'stale-token',
        'invited_by' => $inviter->id,
        'accepted_by' => null,
        'role_id' => null,
        'note' => 'Old note',
        'expires_at' => now()->subDay(),
        'accepted_at' => null,
    ]);

    createChurchRoleUser([], $church, [
        'name' => 'Existing Access',
        'email' => 'existing.access@example.test',
    ]);

    $response = $this->actingAs($inviter)->postJson(route('invitations.bulk.store'), [
        'assignment_mode' => 'shared',
        'default_role_id' => $role->id,
        'note' => 'Join the team this week.',
        'invites' => [
            [
                'member_id' => $newMember->id,
                'email' => 'ada.create@example.test',
            ],
            [
                'member_id' => $pendingMember->id,
                'email' => 'tolu.refresh@example.test',
            ],
            [
                'email' => 'existing.access@example.test',
            ],
            [
                'member_id' => $newMember->id,
                'email' => 'ada.create@example.test',
            ],
        ],
    ]);

    $response->assertOk()
        ->assertJson([
            'created' => 1,
            'refreshed' => 1,
            'skipped' => 2,
            'invalid' => 0,
        ]);

    $createdInvitation = Invitation::query()
        ->where('church_id', $church->id)
        ->where('email', 'ada.create@example.test')
        ->first();

    expect($createdInvitation)->not()->toBeNull();
    expect($createdInvitation?->member_id)->toBe($newMember->id);
    expect($createdInvitation?->role_id)->toBe($role->id);
    expect($createdInvitation?->note)->toBe('Join the team this week.');

    $refreshedInvitation = $existingInvite->fresh();

    expect($refreshedInvitation?->member_id)->toBe($pendingMember->id);
    expect($refreshedInvitation?->role_id)->toBe($role->id);
    expect($refreshedInvitation?->note)->toBe('Join the team this week.');
    expect($refreshedInvitation?->token)->not()->toBe('stale-token');
    expect($refreshedInvitation?->expires_at?->isFuture())->toBeTrue();

    Mail::assertQueued(InvitationMail::class, 2);

    Log::shouldHaveReceived('info')->twice()->withArgs(fn (string $message, array $context): bool => $message === 'Queued invitation email.'
        && $context['church_id'] === $church->id
        && $context['invited_by'] === $inviter->id
        && $context['mode'] === 'bulk');
});

test('bulk invitations support per-person roles', function () {
    Mail::fake();
    Log::spy();

    $inviter = createChurchUser();
    $church = $inviter->church;
    $roles = Role::query()
        ->where('church_id', $church->id)
        ->orderBy('name')
        ->get();

    $firstRole = $roles->get(0);
    $secondRole = $roles->get(1);

    expect($firstRole)->not()->toBeNull();
    expect($secondRole)->not()->toBeNull();

    $firstMember = createChurchMember([
        'email' => 'first.role@example.test',
    ], $church);

    $secondMember = createChurchMember([
        'email' => 'second.role@example.test',
    ], $church);

    $this->actingAs($inviter)->postJson(route('invitations.bulk.store'), [
        'assignment_mode' => 'per_user',
        'default_role_id' => null,
        'invites' => [
            [
                'member_id' => $firstMember->id,
                'email' => 'first.role@example.test',
                'role_id' => $firstRole?->id,
            ],
            [
                'member_id' => $secondMember->id,
                'email' => 'second.role@example.test',
                'role_id' => $secondRole?->id,
            ],
        ],
    ])->assertOk()
        ->assertJson([
            'created' => 2,
            'refreshed' => 0,
            'skipped' => 0,
            'invalid' => 0,
        ]);

    expect(Invitation::query()->where('email', 'first.role@example.test')->value('role_id'))
        ->toBe($firstRole?->id);
    expect(Invitation::query()->where('email', 'second.role@example.test')->value('role_id'))
        ->toBe($secondRole?->id);

    Mail::assertQueued(InvitationMail::class, 2);

    Log::shouldHaveReceived('info')->twice()->withArgs(fn (string $message, array $context): bool => $message === 'Queued invitation email.'
        && $context['church_id'] === $church->id
        && $context['invited_by'] === $inviter->id
        && $context['mode'] === 'bulk');
});
