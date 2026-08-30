<?php

declare(strict_types=1);

namespace App\Services\Visitors;

use App\Enums\FollowUpPriority;
use App\Enums\FollowUpStatus;
use App\Models\FollowUp;
use App\Models\Member;
use App\Models\User;
use Illuminate\Support\Collection;

class FollowUpService
{
    /**
     * Create a follow-up task for a member.
     *
     * @param  array{type:string,priority?:string,subject?:string,notes?:string,due_date?:string,assigned_to?:string}  $data
     */
    public function create(Member $member, User $actor, array $data): FollowUp
    {
        return FollowUp::create([
            'church_id' => $member->church_id,
            'member_id' => $member->id,
            'created_by' => $actor->id,
            'assigned_to' => $data['assigned_to'] ?? $actor->id,
            'type' => $data['type'],
            'priority' => $data['priority'] ?? FollowUpPriority::Normal->value,
            'status' => FollowUpStatus::Pending->value,
            'subject' => $data['subject'] ?? null,
            'notes' => $data['notes'] ?? null,
            'due_date' => $data['due_date'] ?? null,
            'pipeline_stage_at_creation' => $member->pipeline_stage?->value,
        ]);
    }

    /**
     * Mark a follow-up as completed and stamp the member's last_follow_up_at.
     */
    public function complete(FollowUp $followUp, User $actor, ?string $outcomeNotes = null): FollowUp
    {
        $followUp->update([
            'status' => FollowUpStatus::Completed,
            'completed_by' => $actor->id,
            'completed_at' => now(),
            'outcome_notes' => $outcomeNotes,
        ]);

        $followUp->member()->withoutGlobalScopes()->update([
            'last_follow_up_at' => today()->toDateString(),
        ]);

        return $followUp->fresh();
    }

    /**
     * Follow-ups assigned to a user that are due this week (or overdue).
     *
     * @return Collection<int, FollowUp>
     */
    public function thisWeekForUser(User $user): Collection
    {
        return FollowUp::query()
            ->forAssignee($user->id)
            ->dueThisWeek()
            ->with(['member:id,first_name,last_name,phone,profile_photo_path,pipeline_stage'])
            ->orderByRaw("CASE priority WHEN 'urgent' THEN 1 WHEN 'high' THEN 2 WHEN 'normal' THEN 3 ELSE 4 END")
            ->orderBy('due_date')
            ->get();
    }
}
