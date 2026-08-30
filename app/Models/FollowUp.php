<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\FollowUpPriority;
use App\Enums\FollowUpStatus;
use App\Enums\FollowUpType;
use App\Enums\PipelineStage;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Auth;
use Override;

#[Fillable([
    'church_id',
    'member_id',
    'assigned_to',
    'created_by',
    'completed_by',
    'type',
    'priority',
    'status',
    'subject',
    'notes',
    'outcome_notes',
    'due_date',
    'completed_at',
    'pipeline_stage_at_creation',
])]
class FollowUp extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    #[Override]
    protected function casts(): array
    {
        return [
            'type' => FollowUpType::class,
            'priority' => FollowUpPriority::class,
            'status' => FollowUpStatus::class,
            'pipeline_stage_at_creation' => PipelineStage::class,
            'due_date' => 'date',
            'completed_at' => 'datetime',
        ];
    }

    #[Override]
    protected static function booted(): void
    {
        static::addGlobalScope('church', function (Builder $builder) {
            $churchId = Auth::user()?->church_id;

            if ($churchId) {
                $builder->where('follow_ups.church_id', $churchId);
            }
        });
    }

    // ── Relationships ────────────────────────────────────────────────────

    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }

    public function assignedTo(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function completedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'completed_by');
    }

    // ── Scopes ───────────────────────────────────────────────────────────

    public function scopePending(Builder $query): Builder
    {
        return $query->where('status', FollowUpStatus::Pending);
    }

    public function scopeOverdue(Builder $query): Builder
    {
        return $query->where('status', FollowUpStatus::Pending)
            ->whereNotNull('due_date')
            ->whereDate('due_date', '<', today());
    }

    public function scopeDueThisWeek(Builder $query): Builder
    {
        return $query->where('status', FollowUpStatus::Pending)
            ->whereDate('due_date', '<=', today()->endOfWeek());
    }

    public function scopeForAssignee(Builder $query, string $userId): Builder
    {
        return $query->where('assigned_to', $userId);
    }

    // ── Helpers ───────────────────────────────────────────────────────────

    public function isOverdue(): bool
    {
        return $this->due_date !== null
            && $this->due_date->isPast()
            && ! $this->status->isTerminal();
    }

    public function isComplete(): bool
    {
        return $this->status->isTerminal();
    }
}
