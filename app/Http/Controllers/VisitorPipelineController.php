<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\FollowUpPriority;
use App\Enums\FollowUpStatus;
use App\Enums\MembershipStatus;
use App\Enums\MembershipType;
use App\Enums\PipelineStage;
use App\Http\Requests\ConvertToMemberRequest;
use App\Http\Requests\LogInteractionRequest;
use App\Http\Requests\StoreOutreachContactRequest;
use App\Http\Requests\UpdatePipelineStageRequest;
use App\Models\FollowUp;
use App\Models\Member;
use App\Permissions\Permission;
use App\Services\Visitors\VisitorPipelineService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class VisitorPipelineController extends Controller
{
    public function __construct(
        private readonly VisitorPipelineService $pipelineService,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', FollowUp::class);

        $user = $request->user();
        $churchId = $user->church_id;

        $stages = array_map(
            fn (PipelineStage $s) => [
                'value' => $s->value,
                'label' => $s->label(),
                'color' => $s->color(),
            ],
            PipelineStage::funnelOrder(),
        );

        return Inertia::render('app/visitors/pipeline', [
            'stages' => $stages,
            'stats' => fn () => $this->pipelineService->funnelStats($churchId),
            'members' => Inertia::defer(fn () => $this->buildPipelinePayload()),
            'can' => [
                'manage' => $user?->hasPermission(Permission::VISITORS_MANAGE) ?? false,
            ],
        ]);
    }

    public function updateStage(UpdatePipelineStageRequest $request, Member $member): RedirectResponse
    {
        Gate::authorize('create', FollowUp::class);

        $stage = PipelineStage::from($request->validated('pipeline_stage'));

        $this->pipelineService->advanceToStage($member, $stage, $request->user());

        return back()->with('success', "{$member->display_name} moved to {$stage->label()} stage.");
    }

    public function convert(ConvertToMemberRequest $request, Member $member): RedirectResponse
    {
        Gate::authorize('create', FollowUp::class);

        $this->pipelineService->convertToMember(
            $member,
            $request->user(),
            MembershipType::from($request->validated('membership_type')),
        );

        return to_route('members.show', $member)
            ->with('success', "{$member->display_name} has been converted to a member.");
    }

    public function logInteraction(LogInteractionRequest $request, Member $member): RedirectResponse
    {
        Gate::authorize('create', FollowUp::class);

        $user = $request->user();

        FollowUp::create([
            'church_id' => $member->church_id,
            'member_id' => $member->id,
            'created_by' => $user->id,
            'assigned_to' => $user->id,
            'completed_by' => $user->id,
            'type' => $request->validated('type'),
            'priority' => FollowUpPriority::Normal->value,
            'status' => FollowUpStatus::Completed->value,
            'notes' => $request->validated('notes'),
            'due_date' => today()->toDateString(),
            'completed_at' => now(),
            'pipeline_stage_at_creation' => $member->pipeline_stage?->value,
        ]);

        $member->update(['last_follow_up_at' => today()->toDateString()]);

        return back()->with('success', "Interaction logged for {$member->display_name}.");
    }

    public function storeContact(StoreOutreachContactRequest $request): RedirectResponse
    {
        Gate::authorize('create', Member::class);

        $member = Member::query()->create([
            'first_name' => $request->validated('first_name'),
            'last_name' => $request->validated('last_name'),
            'phone' => $request->validated('phone'),
            'referral_source' => $request->validated('referral_source'),
            'pipeline_stage' => PipelineStage::OutreachContact,
            'membership_status' => MembershipStatus::Prospect,
            'membership_type' => MembershipType::Guest,
            'church_id' => $request->user()?->church_id,
            'added_by' => $request->user()?->id,
        ]);

        return back()->with('success', "{$member->display_name} has been added as an outreach contact.");
    }

    private function buildPipelinePayload(): array
    {
        $members = Member::query()
            ->select([
                'id',
                'first_name',
                'last_name',
                'phone',
                'email',
                'pipeline_stage',
                'pipeline_stage_suggestion',
                'membership_status',
                'first_visit_at',
                'referral_source',
                'last_follow_up_at',
                'profile_photo_path',
            ])
            ->whereNotNull('pipeline_stage')
            ->with(['pendingFollowUps:id,member_id,type,priority,due_date,assigned_to'])
            ->orderBy('first_visit_at')
            ->get();

        return $members
            ->groupBy(fn (Member $m) => $m->pipeline_stage->value)
            ->map(fn ($group) => $group->map(fn (Member $m) => [
                'id' => $m->id,
                'display_name' => $m->display_name,
                'phone' => $m->phone,
                'email' => $m->email,
                'pipeline_stage' => $m->pipeline_stage->value,
                'pipeline_stage_suggestion' => $m->pipeline_stage_suggestion?->value,
                'membership_status' => $m->membership_status->value,
                'first_visit_at' => $m->first_visit_at?->toDateString(),
                'referral_source' => $m->referral_source?->value,
                'referral_source_label' => $m->referral_source?->label(),
                'last_follow_up_at' => $m->last_follow_up_at?->toDateString(),
                'photo' => $m->profile_photo_url,
                'pending_follow_ups_count' => $m->pendingFollowUps->count(),
                'overdue_follow_up' => $m->pendingFollowUps
                    ->contains(fn ($f) => $f->due_date?->isPast()),
            ])->values()->all())
            ->all();
    }
}
