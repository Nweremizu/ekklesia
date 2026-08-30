<?php

declare(strict_types=1);

use App\Enums\FollowUpStatus;
use App\Enums\MembershipStatus;
use App\Enums\MembershipType;
use App\Enums\PipelineStage;
use App\Models\FollowUp;
use App\Permissions\Permission;
use App\Services\Visitors\VisitorPipelineService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

// ---------------------------------------------------------------------------
// VisitorPipelineService unit tests
// ---------------------------------------------------------------------------

describe('VisitorPipelineService::suggestNextStage', function () {
    it('suggests first_timer when invited member has attended once', function () {
        $user = createChurchUser();
        $church = $user->church;
        $member = createChurchMember([
            'pipeline_stage' => PipelineStage::Invited->value,
            'membership_status' => MembershipStatus::Visitor->value,
        ], $church);

        $service = createChurchService([], $church, $user);
        createChurchAttendance(['status' => 'present'], $church, $service, $member, $user);

        $svc = app(VisitorPipelineService::class);

        expect($svc->suggestNextStage($member))->toBe(PipelineStage::FirstTimer);
    });

    it('suggests returning_visitor when first_timer has 2+ visits', function () {
        $user = createChurchUser();
        $church = $user->church;
        $member = createChurchMember([
            'pipeline_stage' => PipelineStage::FirstTimer->value,
        ], $church);

        foreach (range(1, 2) as $_) {
            $service = createChurchService([], $church, $user);
            createChurchAttendance(['status' => 'present'], $church, $service, $member, $user);
        }

        $svc = app(VisitorPipelineService::class);

        expect($svc->suggestNextStage($member))->toBe(PipelineStage::ReturningVisitor);
    });

    it('suggests regular_visitor when returning_visitor has 4+ visits', function () {
        $user = createChurchUser();
        $church = $user->church;
        $member = createChurchMember([
            'pipeline_stage' => PipelineStage::ReturningVisitor->value,
        ], $church);

        foreach (range(1, 4) as $_) {
            $service = createChurchService([], $church, $user);
            createChurchAttendance(['status' => 'present'], $church, $service, $member, $user);
        }

        $svc = app(VisitorPipelineService::class);

        expect($svc->suggestNextStage($member))->toBe(PipelineStage::RegularVisitor);
    });

    it('returns null when no threshold is met', function () {
        $user = createChurchUser();
        $church = $user->church;
        $member = createChurchMember([
            'pipeline_stage' => PipelineStage::FirstTimer->value,
        ], $church);

        $svc = app(VisitorPipelineService::class);

        expect($svc->suggestNextStage($member))->toBeNull();
    });

    it('returns null for member stage', function () {
        $user = createChurchUser();
        $church = $user->church;
        $member = createChurchMember([
            'pipeline_stage' => PipelineStage::Member->value,
        ], $church);

        $svc = app(VisitorPipelineService::class);

        expect($svc->suggestNextStage($member))->toBeNull();
    });
});

describe('VisitorPipelineService::advanceToStage', function () {
    it('updates pipeline_stage and clears suggestion', function () {
        $user = createChurchUser();
        $church = $user->church;
        $member = createChurchMember([
            'pipeline_stage' => PipelineStage::FirstTimer->value,
            'pipeline_stage_suggestion' => PipelineStage::ReturningVisitor->value,
        ], $church);

        $svc = app(VisitorPipelineService::class);
        $svc->advanceToStage($member, PipelineStage::ReturningVisitor, $user);

        $member->refresh();
        expect($member->pipeline_stage)->toBe(PipelineStage::ReturningVisitor)
            ->and($member->pipeline_stage_suggestion)->toBeNull();
    });

    it('syncs membership_status to visitor for visitor-stage members', function () {
        $user = createChurchUser();
        $church = $user->church;
        $member = createChurchMember([
            'pipeline_stage' => PipelineStage::FirstTimer->value,
            'membership_status' => 'active',
        ], $church);

        $svc = app(VisitorPipelineService::class);
        $svc->advanceToStage($member, PipelineStage::ReturningVisitor, $user);

        $member->refresh();
        expect($member->membership_status->value)->toBe('visitor');
    });
});

describe('VisitorPipelineService::convertToMember', function () {
    it('sets pipeline_stage to member and membership_status to active', function () {
        $user = createChurchUser();
        $church = $user->church;
        $member = createChurchMember([
            'pipeline_stage' => PipelineStage::Prospect->value,
            'membership_status' => 'visitor',
            'joined_at' => null,
        ], $church);

        $svc = app(VisitorPipelineService::class);
        $svc->convertToMember($member, $user, MembershipType::Full);

        $member->refresh();
        expect($member->pipeline_stage)->toBe(PipelineStage::Member)
            ->and($member->membership_status->value)->toBe('active')
            ->and($member->joined_at)->not->toBeNull();
    });
});

describe('VisitorPipelineService::funnelStats', function () {
    it('returns zero counts when no members are in pipeline', function () {
        $user = createChurchUser();
        $church = $user->church;

        $svc = app(VisitorPipelineService::class);
        $stats = $svc->funnelStats($church->id);

        expect($stats)->toHaveKey('first_timer')
            ->and($stats['first_timer'])->toBe(0);
    });

    it('counts members correctly per stage', function () {
        $user = createChurchUser();
        $church = $user->church;

        createChurchMember(['pipeline_stage' => PipelineStage::FirstTimer->value], $church);
        createChurchMember(['pipeline_stage' => PipelineStage::FirstTimer->value], $church);
        createChurchMember(['pipeline_stage' => PipelineStage::ReturningVisitor->value], $church);

        $svc = app(VisitorPipelineService::class);
        $stats = $svc->funnelStats($church->id);

        expect($stats['first_timer'])->toBe(2)
            ->and($stats['returning_visitor'])->toBe(1);
    });
});

// ---------------------------------------------------------------------------
// HTTP tests for VisitorPipelineController
// ---------------------------------------------------------------------------

describe('GET /visitors/pipeline', function () {
    it('requires authentication', function () {
        $this->get('/visitors/pipeline')->assertRedirect('/login');
    });

    it('denies access without visitors.view permission', function () {
        $user = createChurchRoleUser([]);
        $this->actingAs($user)->get('/visitors/pipeline')->assertForbidden();
    });

    it('allows access with visitors.view permission', function () {
        $user = createChurchRoleUser([Permission::VISITORS_VIEW]);
        $this->actingAs($user)->get('/visitors/pipeline')->assertOk();
    });
});

describe('PATCH /visitors/{member}/stage', function () {
    it('denies without visitors.manage permission', function () {
        $user = createChurchRoleUser([Permission::VISITORS_VIEW]);
        $member = createChurchMember([
            'pipeline_stage' => PipelineStage::FirstTimer->value,
        ], $user->church);

        $this->actingAs($user)
            ->patch("/visitors/{$member->id}/stage", ['pipeline_stage' => 'returning_visitor'])
            ->assertForbidden();
    });

    it('advances stage with visitors.manage permission', function () {
        $user = createChurchRoleUser([Permission::VISITORS_MANAGE]);
        $member = createChurchMember([
            'pipeline_stage' => PipelineStage::FirstTimer->value,
        ], $user->church);

        $this->actingAs($user)
            ->patch("/visitors/{$member->id}/stage", ['pipeline_stage' => 'returning_visitor'])
            ->assertRedirect();

        expect($member->fresh()->pipeline_stage)->toBe(PipelineStage::ReturningVisitor);
    });

    it('rejects invalid pipeline stage', function () {
        $user = createChurchRoleUser([Permission::VISITORS_MANAGE]);
        $member = createChurchMember([
            'pipeline_stage' => PipelineStage::FirstTimer->value,
        ], $user->church);

        $this->actingAs($user)
            ->patch("/visitors/{$member->id}/stage", ['pipeline_stage' => 'invalid_stage'])
            ->assertSessionHasErrors('pipeline_stage');
    });
});

describe('POST /visitors/contacts', function () {
    it('requires authentication', function () {
        $this->post('/visitors/contacts', ['first_name' => 'Ada', 'last_name' => 'Obi'])
            ->assertRedirect('/login');
    });

    it('denies without members.create permission', function () {
        $user = createChurchRoleUser([Permission::VISITORS_VIEW]);

        $this->actingAs($user)
            ->post('/visitors/contacts', ['first_name' => 'Ada', 'last_name' => 'Obi'])
            ->assertForbidden();
    });

    it('creates an outreach contact with members.create permission', function () {
        $user = createChurchRoleUser([Permission::MEMBERS_CREATE]);

        $this->actingAs($user)
            ->post('/visitors/contacts', [
                'first_name' => 'Ada',
                'last_name' => 'Obi',
                'phone' => '08012345678',
                'referral_source' => 'friend',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('members', [
            'first_name' => 'Ada',
            'last_name' => 'Obi',
            'phone' => '08012345678',
            'pipeline_stage' => PipelineStage::OutreachContact->value,
            'membership_status' => MembershipStatus::Prospect->value,
            'membership_type' => MembershipType::Guest->value,
            'church_id' => $user->church_id,
        ]);
    });

    it('creates a contact with only required fields', function () {
        $user = createChurchRoleUser([Permission::MEMBERS_CREATE]);

        $this->actingAs($user)
            ->post('/visitors/contacts', [
                'first_name' => 'Emeka',
                'last_name' => 'Nwosu',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('members', [
            'first_name' => 'Emeka',
            'last_name' => 'Nwosu',
            'pipeline_stage' => PipelineStage::OutreachContact->value,
        ]);
    });

    it('validates required first and last name', function () {
        $user = createChurchRoleUser([Permission::MEMBERS_CREATE]);

        $this->actingAs($user)
            ->post('/visitors/contacts', ['phone' => '08012345678'])
            ->assertSessionHasErrors(['first_name', 'last_name']);
    });
});

describe('POST /visitors/{member}/interactions', function () {
    it('requires authentication', function () {
        $member = createChurchMember();

        $this->post("/visitors/{$member->id}/interactions", ['type' => 'phone_call'])
            ->assertRedirect('/login');
    });

    it('denies without visitors.manage permission', function () {
        $user = createChurchRoleUser([Permission::VISITORS_VIEW]);
        $member = createChurchMember([
            'pipeline_stage' => PipelineStage::OutreachContact->value,
        ], $user->church);

        $this->actingAs($user)
            ->post("/visitors/{$member->id}/interactions", ['type' => 'phone_call'])
            ->assertForbidden();
    });

    it('creates a completed follow-up and updates last_follow_up_at', function () {
        $user = createChurchRoleUser([Permission::VISITORS_MANAGE]);
        $member = createChurchMember([
            'pipeline_stage' => PipelineStage::OutreachContact->value,
            'last_follow_up_at' => null,
        ], $user->church);

        $this->actingAs($user)
            ->post("/visitors/{$member->id}/interactions", [
                'type' => 'phone_call',
                'notes' => 'Had a great conversation.',
            ])
            ->assertRedirect();

        $followUp = FollowUp::query()
            ->where('member_id', $member->id)
            ->where('type', 'phone_call')
            ->first();

        expect($followUp)->not->toBeNull()
            ->and($followUp->status)->toBe(FollowUpStatus::Completed)
            ->and($followUp->completed_at)->not->toBeNull()
            ->and($followUp->notes)->toBe('Had a great conversation.')
            ->and($member->fresh()->last_follow_up_at->toDateString())->toBe(today()->toDateString());
    });

    it('creates interaction with notes omitted', function () {
        $user = createChurchRoleUser([Permission::VISITORS_MANAGE]);
        $member = createChurchMember([
            'pipeline_stage' => PipelineStage::FirstTimer->value,
        ], $user->church);

        $this->actingAs($user)
            ->post("/visitors/{$member->id}/interactions", ['type' => 'in_person'])
            ->assertRedirect();

        expect(FollowUp::query()->where('member_id', $member->id)->count())->toBe(1);
    });

    it('rejects invalid interaction type', function () {
        $user = createChurchRoleUser([Permission::VISITORS_MANAGE]);
        $member = createChurchMember([
            'pipeline_stage' => PipelineStage::OutreachContact->value,
        ], $user->church);

        $this->actingAs($user)
            ->post("/visitors/{$member->id}/interactions", ['type' => 'carrier_pigeon'])
            ->assertSessionHasErrors('type');
    });
});

describe('POST /visitors/{member}/convert', function () {
    it('converts a prospect to a full member', function () {
        $user = createChurchRoleUser([Permission::VISITORS_MANAGE]);
        $member = createChurchMember([
            'pipeline_stage' => PipelineStage::Prospect->value,
            'membership_status' => 'visitor',
            'joined_at' => null,
        ], $user->church);

        $this->actingAs($user)
            ->post("/visitors/{$member->id}/convert", ['membership_type' => 'full'])
            ->assertRedirect();

        expect($member->fresh()->pipeline_stage)->toBe(PipelineStage::Member)
            ->and($member->fresh()->membership_status->value)->toBe('active');
    });
});
