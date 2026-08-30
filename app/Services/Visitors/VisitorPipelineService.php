<?php

declare(strict_types=1);

namespace App\Services\Visitors;

use App\Enums\MembershipStatus;
use App\Enums\MembershipType;
use App\Enums\PipelineStage;
use App\Models\Member;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

class VisitorPipelineService
{
    /**
     * Compute visit count from attendance records, falling back to a manual override.
     * Attendance is the source of truth when records exist.
     */
    public function resolvedVisitCount(Member $member): int
    {
        $attendanceCount = $member->attendances()
            ->whereIn('status', ['present', 'late'])
            ->count();

        if ($attendanceCount > 0) {
            return $attendanceCount;
        }

        return $member->visit_count_override ?? 0;
    }

    /**
     * Suggest the next pipeline stage based on visit count.
     * Returns null when no auto-advancement is warranted (Prospect/Member require manual action).
     */
    public function suggestNextStage(Member $member): ?PipelineStage
    {
        $visitCount = $this->resolvedVisitCount($member);
        $current = $member->pipeline_stage;

        return match (true) {
            $current === PipelineStage::Invited && $visitCount >= 1 => PipelineStage::FirstTimer,

            $current === PipelineStage::FirstTimer && $visitCount >= 2 => PipelineStage::ReturningVisitor,

            $current === PipelineStage::ReturningVisitor && $visitCount >= 4 => PipelineStage::RegularVisitor,

            default => null,
        };
    }

    /**
     * Advance a member to a given pipeline stage, syncing membership_status accordingly.
     */
    public function advanceToStage(Member $member, PipelineStage $stage, User $actor): Member
    {
        $member->update([
            'pipeline_stage' => $stage,
            'pipeline_stage_suggestion' => null,
            'membership_status' => $this->canonicalMembershipStatus($stage),
        ]);

        return $member->fresh();
    }

    /**
     * Convert a pipeline contact to a full church member.
     */
    public function convertToMember(Member $member, User $actor, MembershipType $type): Member
    {
        $member->update([
            'pipeline_stage' => PipelineStage::Member,
            'membership_status' => MembershipStatus::Active,
            'membership_type' => $type,
            'joined_at' => $member->joined_at ?? today(),
        ]);

        return $member->fresh();
    }

    /**
     * Funnel statistics — count per stage, every stage seeded with 0.
     *
     * @return array<string, int>
     */
    public function funnelStats(string $churchId): array
    {
        $rows = Member::withoutGlobalScopes()
            ->where('church_id', $churchId)
            ->whereNotNull('pipeline_stage')
            ->selectRaw('pipeline_stage, COUNT(*) as total')
            ->groupBy('pipeline_stage')
            ->pluck('total', 'pipeline_stage')
            ->map(fn ($v) => (int) $v)
            ->toArray();

        $base = array_fill_keys(
            array_column(PipelineStage::funnelOrder(), 'value'),
            0,
        );

        return array_merge($base, $rows);
    }

    /**
     * Members in early visitor stages who have no pending follow-up scheduled.
     *
     * @return Collection<int, Member>
     */
    public function membersNeedingFollowUp(string $churchId, int $limit = 10): Collection
    {
        return Member::withoutGlobalScopes()
            ->where('church_id', $churchId)
            ->whereIn('pipeline_stage', [
                PipelineStage::FirstTimer->value,
                PipelineStage::ReturningVisitor->value,
            ])
            ->whereDoesntHave('followUps', fn ($q) => $q->pending())
            ->orderBy('first_visit_at')
            ->limit($limit)
            ->get();
    }

    /**
     * Conversion statistics over a given period.
     *
     * @return array{converted: int, total_entered: int, rate: float}
     */
    public function conversionStats(string $churchId, Carbon $since): array
    {
        $entered = Member::withoutGlobalScopes()
            ->where('church_id', $churchId)
            ->whereNotNull('pipeline_stage')
            ->where('first_visit_at', '>=', $since->toDateString())
            ->count();

        $converted = Member::withoutGlobalScopes()
            ->where('church_id', $churchId)
            ->where('pipeline_stage', PipelineStage::Member)
            ->where('joined_at', '>=', $since->toDateString())
            ->count();

        return [
            'converted' => $converted,
            'total_entered' => $entered,
            'rate' => $entered > 0 ? round(($converted / $entered) * 100, 1) : 0.0,
        ];
    }

    private function canonicalMembershipStatus(PipelineStage $stage): MembershipStatus
    {
        return match ($stage) {
            PipelineStage::OutreachContact,
            PipelineStage::Invited => MembershipStatus::Prospect,
            PipelineStage::FirstTimer,
            PipelineStage::ReturningVisitor,
            PipelineStage::RegularVisitor => MembershipStatus::Visitor,
            PipelineStage::Prospect => MembershipStatus::Prospect,
            PipelineStage::Member => MembershipStatus::Active,
            PipelineStage::Disengaged => MembershipStatus::Inactive,
        };
    }
}
