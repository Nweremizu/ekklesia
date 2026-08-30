<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Models\Member;
use App\Services\Visitors\VisitorPipelineService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class SuggestPipelineStageJob implements ShouldQueue
{
    use Queueable;

    public function __construct(private readonly string $memberId) {}

    public function handle(VisitorPipelineService $service): void
    {
        $member = Member::withoutGlobalScopes()->find($this->memberId);

        if (! $member || $member->pipeline_stage === null) {
            return;
        }

        $suggestion = $service->suggestNextStage($member);

        if ($suggestion !== null && $suggestion !== $member->pipeline_stage_suggestion) {
            $member->update(['pipeline_stage_suggestion' => $suggestion]);
        }
    }
}
