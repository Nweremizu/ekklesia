<?php

declare(strict_types=1);

use App\Models\Invitation;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('invite candidate search returns church-scoped results with candidate states', function () {
    $inviter = createChurchUser();
    $church = $inviter->church;

    $selectableMember = createChurchMember([
        'first_name' => 'Ada',
        'last_name' => 'Invitee',
        'email' => 'ada.invitee@example.test',
        'member_number' => 'MEM-1001',
    ], $church);

    $teamUser = createChurchRoleUser([], $church, [
        'name' => 'Team Invitee',
        'email' => 'team.invitee@example.test',
    ]);

    createChurchMember([
        'first_name' => 'Team',
        'last_name' => 'Invitee',
        'email' => 'team.invitee@example.test',
        'user_id' => $teamUser->id,
        'member_number' => 'MEM-1002',
    ], $church);

    $pendingMember = createChurchMember([
        'first_name' => 'Pending',
        'last_name' => 'Invitee',
        'email' => 'pending.invitee@example.test',
        'member_number' => 'MEM-1003',
    ], $church);

    Invitation::query()->create([
        'church_id' => $church->id,
        'member_id' => $pendingMember->id,
        'email' => 'pending.invitee@example.test',
        'token' => 'pending-token',
        'invited_by' => $inviter->id,
        'accepted_by' => null,
        'role_id' => null,
        'note' => null,
        'expires_at' => now()->addDays(7),
        'accepted_at' => null,
    ]);

    createChurchMember([
        'first_name' => 'NoEmail',
        'last_name' => 'Invitee',
        'email' => null,
        'member_number' => 'MEM-1004',
    ], $church);

    $otherChurch = createChurchUser()->church;

    createChurchMember([
        'first_name' => 'Other',
        'last_name' => 'Invitee',
        'email' => 'other.invitee@example.test',
        'member_number' => 'MEM-2001',
    ], $otherChurch);

    $response = $this->actingAs($inviter)->getJson(route('team.invite-candidates.index', [
        'query' => 'Invitee',
        'limit' => 20,
    ]));

    $response->assertOk();

    $results = collect($response->json('data'));

    expect($results)->toHaveCount(4);

    $stateByEmail = $results
        ->mapWithKeys(fn (array $candidate): array => [($candidate['email'] ?? $candidate['member_id']) => $candidate]);

    expect($stateByEmail['ada.invitee@example.test']['state'])->toBe('selectable');
    expect($stateByEmail['ada.invitee@example.test']['identifier'])->toBe('MEM-1001');
    expect($stateByEmail['team.invitee@example.test']['state'])->toBe('already_on_team');
    expect($stateByEmail['pending.invitee@example.test']['state'])->toBe('pending_invite');

    $missingEmailCandidate = $results->whereNull('email')->first();

    expect($missingEmailCandidate)->not()->toBeNull();
    expect($missingEmailCandidate['state'])->toBe('missing_email');
});

test('invite candidate search matches on member identifier', function () {
    $inviter = createChurchUser();
    $church = $inviter->church;

    $member = createChurchMember([
        'first_name' => 'Identifier',
        'last_name' => 'Search',
        'email' => 'identifier.search@example.test',
        'member_number' => 'BULK-7781',
    ], $church);

    $response = $this->actingAs($inviter)->getJson(route('team.invite-candidates.index', [
        'query' => '7781',
    ]));

    $response->assertOk();
    $results = $response->json('data');

    expect($results)->toHaveCount(1);
    expect($results[0]['member_id'])->toBe($member->id);
    expect($results[0]['identifier'])->toBe('BULK-7781');
});
