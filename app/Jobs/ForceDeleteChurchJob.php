<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Models\Church;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class ForceDeleteChurchJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public int $timeout = 120;

    public function handle(): void
    {
        $threshold = now()->subDays(30);

        $churches = Church::onlyTrashed()
            ->where('deleted_at', '<=', $threshold)
            ->get();

        foreach ($churches as $church) {
            $church->forceDelete();
        }

        if ($churches->isNotEmpty()) {
            Log::info('Force deleted expired soft-deleted churches.', [
                'count' => $churches->count(),
            ]);
        }
    }
}
