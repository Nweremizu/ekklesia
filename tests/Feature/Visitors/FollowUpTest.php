<?php

declare(strict_types=1);

use App\Enums\FollowUpStatus;
use App\Enums\PipelineStage;
use App\Permissions\Permission;
use App\Services\Visitors\FollowUpService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

// ---------------------------------------------------------------------------
// FollowUpService unit tests
// ---------------------------------------------------------------------------

describe('FollowUpService::create', function () {
    it('creates a follow-up with church_id and pipeline snapshot', function () {
        $user = createChurchUser();
        $member = createChurchMember([
            'pipeline_stage' => PipelineStage::FirstTimer->value,
        ], $user->church);

        $svc = app(FollowUpService::class);
        $followUp = $svc->create($member, $user, [
            'type' => 'phone_call',
            'priority' => 'normal',
            'due_date' => now()->addDays(3)->toDateString(),
        ]);

        expect($followUp->church_id)->toBe($user->church->id)
            ->and($followUp->member_id)->toBe($member->id)
            ->and($followUp->pipeline_stage_at_creation)->toBe(PipelineStage::FirstTimer)
            ->and($followUp->status)->toBe(FollowUpStatus::Pending);
    });
});

describe('FollowUpService::complete', function () {
    it('marks follow-up as completed and updates member last_follow_up_at', function () {
        $user = createChurchUser();
        $member = createChurchMember([], $user->church);
        $followUp = createFollowUp([], $member, $user->church);

        $svc = app(FollowUpService::class);
        $svc->complete($followUp, $user, 'Called and chatted for 20 mins.');

        $followUp->refresh();
        expect($followUp->status)->toBe(FollowUpStatus::Completed)
            ->and($followUp->completed_by)->toBe($user->id)
            ->and($followUp->completed_at)->not->toBeNull()
            ->and($followUp->outcome_notes)->toBe('Called and chatted for 20 mins.');

        $member->refresh();
        expect($member->last_follow_up_at)->not->toBeNull();
    });
});

describe('FollowUpService::thisWeekForUser', function () {
    it('returns pending follow-ups due this week assigned to user', function () {
        $user = createChurchUser();
        $member = createChurchMember([], $user->church);

        $followUp = createFollowUp([
            'assigned_to' => $user->id,
            'due_date' => now()->addDays(2)->toDateString(),
            'status' => 'pending',
        ], $member, $user->church);

        $svc = app(FollowUpService::class);
        $results = $svc->thisWeekForUser($user);

        expect($results->pluck('id')->contains($followUp->id))->toBeTrue();
    });

    it('does not include completed follow-ups', function () {
        $user = createChurchUser();
        $member = createChurchMember([], $user->church);

        $followUp = createFollowUp([
            'assigned_to' => $user->id,
            'due_date' => now()->addDays(1)->toDateString(),
            'status' => 'completed',
            'completed_at' => now(),
        ], $member, $user->church);

        $svc = app(FollowUpService::class);
        $results = $svc->thisWeekForUser($user);

        expect($results->pluck('id')->contains($followUp->id))->toBeFalse();
    });
});

// ---------------------------------------------------------------------------
// HTTP tests for FollowUpController
// ---------------------------------------------------------------------------

describe('GET /follow-ups', function () {
    it('requires authentication', function () {
        $this->get('/follow-ups')->assertRedirect('/login');
    });

    it('denies without visitors.view permission', function () {
        $user = createChurchRoleUser([]);
        $this->actingAs($user)->get('/follow-ups')->assertForbidden();
    });

    it('allows access with visitors.view permission', function () {
        $user = createChurchRoleUser([Permission::VISITORS_VIEW]);
        $this->actingAs($user)->get('/follow-ups')->assertOk();
    });
});

describe('POST /follow-ups/members/{member}', function () {
    it('denies without visitors.manage permission', function () {
        $user = createChurchRoleUser([Permission::VISITORS_VIEW]);
        $member = createChurchMember([], $user->church);

        $this->actingAs($user)
            ->post("/follow-ups/members/{$member->id}", ['type' => 'phone_call'])
            ->assertForbidden();
    });

    it('creates a follow-up with valid data', function () {
        $user = createChurchRoleUser([Permission::VISITORS_MANAGE]);
        $member = createChurchMember([
            'pipeline_stage' => PipelineStage::FirstTimer->value,
        ], $user->church);

        $this->actingAs($user)
            ->post("/follow-ups/members/{$member->id}", [
                'type' => 'phone_call',
                'priority' => 'normal',
                'due_date' => now()->addDays(5)->toDateString(),
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('follow_ups', [
            'member_id' => $member->id,
            'type' => 'phone_call',
            'status' => 'pending',
        ]);
    });

    it('rejects invalid follow-up type', function () {
        $user = createChurchRoleUser([Permission::VISITORS_MANAGE]);
        $member = createChurchMember([], $user->church);

        $this->actingAs($user)
            ->post("/follow-ups/members/{$member->id}", ['type' => 'invalid'])
            ->assertSessionHasErrors('type');
    });
});

describe('POST /follow-ups/{followUp}/complete', function () {
    it('completes a follow-up', function () {
        $user = createChurchRoleUser([Permission::VISITORS_MANAGE]);
        $member = createChurchMember([], $user->church);
        $followUp = createFollowUp([], $member, $user->church);

        $this->actingAs($user)
            ->post("/follow-ups/{$followUp->id}/complete", ['outcome_notes' => 'Spoke to them'])
            ->assertRedirect();

        expect($followUp->fresh()->status)->toBe(FollowUpStatus::Completed);
    });

    it('allows assignee to complete their own follow-up', function () {
        $user = createChurchRoleUser([Permission::VISITORS_VIEW]);
        $member = createChurchMember([], $user->church);
        $followUp = createFollowUp(['assigned_to' => $user->id], $member, $user->church);

        $this->actingAs($user)
            ->post("/follow-ups/{$followUp->id}/complete")
            ->assertRedirect();

        expect($followUp->fresh()->status)->toBe(FollowUpStatus::Completed);
    });
});

describe('DELETE /follow-ups/{followUp}', function () {
    it('soft-deletes a follow-up', function () {
        $user = createChurchRoleUser([Permission::VISITORS_MANAGE]);
        $member = createChurchMember([], $user->church);
        $followUp = createFollowUp([], $member, $user->church);

        $this->actingAs($user)
            ->delete("/follow-ups/{$followUp->id}")
            ->assertRedirect();

        $this->assertSoftDeleted('follow_ups', ['id' => $followUp->id]);
    });

    it('prevents non-managers from deleting follow-ups', function () {
        $user = createChurchRoleUser([Permission::VISITORS_VIEW]);
        $member = createChurchMember([], $user->church);
        $followUp = createFollowUp([], $member, $user->church);

        $this->actingAs($user)
            ->delete("/follow-ups/{$followUp->id}")
            ->assertForbidden();
    });
});
