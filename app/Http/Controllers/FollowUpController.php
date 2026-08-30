<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\CompleteFollowUpRequest;
use App\Http\Requests\StoreFollowUpRequest;
use App\Http\Requests\UpdateFollowUpRequest;
use App\Models\FollowUp;
use App\Models\Member;
use App\Permissions\Permission;
use App\Services\Visitors\FollowUpService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class FollowUpController extends Controller
{
    public function __construct(
        private readonly FollowUpService $followUpService,
    ) {}

    /**
     * Pastoral to-do board: my tasks this week, unassigned queue, overdue tasks.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', FollowUp::class);

        $user = $request->user();

        return Inertia::render('app/visitors/follow-ups', [
            'myFollowUps' => Inertia::defer(
                fn () => $this->followUpService->thisWeekForUser($user)
                    ->map(fn (FollowUp $f) => $this->followUpPayload($f))
                    ->values()->all(),
                'follow_ups',
            ),
            'unassigned' => Inertia::defer(
                fn () => FollowUp::query()
                    ->whereNull('assigned_to')
                    ->pending()
                    ->with(['member:id,first_name,last_name,phone,pipeline_stage,profile_photo_path'])
                    ->orderByRaw("CASE priority WHEN 'urgent' THEN 1 WHEN 'high' THEN 2 WHEN 'normal' THEN 3 ELSE 4 END")
                    ->orderBy('due_date')
                    ->get()
                    ->map(fn (FollowUp $f) => $this->followUpPayload($f))
                    ->values()->all(),
                'follow_ups',
            ),
            'overdue' => Inertia::defer(
                fn () => FollowUp::query()
                    ->overdue()
                    ->with(['member:id,first_name,last_name,phone,pipeline_stage,profile_photo_path', 'assignedTo:id,name'])
                    ->orderBy('due_date')
                    ->get()
                    ->map(fn (FollowUp $f) => $this->followUpPayload($f))
                    ->values()->all(),
                'follow_ups',
            ),
            'can' => [
                'manage' => $user?->hasPermission(Permission::VISITORS_MANAGE) ?? false,
            ],
        ]);
    }

    public function store(StoreFollowUpRequest $request, Member $member): RedirectResponse
    {
        Gate::authorize('create', FollowUp::class);

        $this->followUpService->create($member, $request->user(), $request->validated());

        return back()->with('success', 'Follow-up task created.');
    }

    public function update(UpdateFollowUpRequest $request, FollowUp $followUp): RedirectResponse
    {
        Gate::authorize('update', $followUp);

        $followUp->update($request->validated());

        return back()->with('success', 'Follow-up updated.');
    }

    public function complete(CompleteFollowUpRequest $request, FollowUp $followUp): RedirectResponse
    {
        Gate::authorize('complete', $followUp);

        $this->followUpService->complete(
            $followUp,
            $request->user(),
            $request->validated('outcome_notes'),
        );

        return back()->with('success', 'Follow-up marked as completed.');
    }

    public function destroy(FollowUp $followUp): RedirectResponse
    {
        Gate::authorize('delete', $followUp);

        $followUp->delete();

        return back()->with('success', 'Follow-up removed.');
    }

    private function followUpPayload(FollowUp $followUp): array
    {
        return [
            'id' => $followUp->id,
            'member' => $followUp->member ? [
                'id' => $followUp->member->id,
                'display_name' => $followUp->member->display_name,
                'phone' => $followUp->member->phone,
                'pipeline_stage' => $followUp->member->pipeline_stage?->value,
                'photo' => $followUp->member->profile_photo_url,
            ] : null,
            'type' => $followUp->type->value,
            'type_label' => $followUp->type->label(),
            'priority' => $followUp->priority->value,
            'priority_label' => $followUp->priority->label(),
            'priority_color' => $followUp->priority->color(),
            'status' => $followUp->status->value,
            'status_label' => $followUp->status->label(),
            'subject' => $followUp->subject,
            'notes' => $followUp->notes,
            'outcome_notes' => $followUp->outcome_notes,
            'due_date' => $followUp->due_date?->toDateString(),
            'completed_at' => $followUp->completed_at?->toDateTimeString(),
            'assigned_to' => $followUp->assignedTo ? [
                'id' => $followUp->assignedTo->id,
                'name' => $followUp->assignedTo->name,
            ] : null,
            'created_by' => $followUp->createdBy ? [
                'id' => $followUp->createdBy->id,
                'name' => $followUp->createdBy->name,
            ] : null,
            'pipeline_stage_at_creation' => $followUp->pipeline_stage_at_creation,
            'is_overdue' => $followUp->isOverdue(),
        ];
    }
}
