<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\MembershipStatus;
use App\Enums\MembershipType;
use App\Enums\PipelineStage;
use App\Enums\ReferralSource;
use App\Observers\MemberObserver;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Auth;
use Override;

#[ObservedBy([MemberObserver::class])]
#[Fillable([
    'church_id',
    'user_id',
    'family_id',
    'added_by',
    'member_number',
    'first_name',
    'last_name',
    'middle_name',
    'gender',
    'date_of_birth',
    'profile_photo_path',
    'marital_status',
    'occupation',
    'employer',
    'email',
    'phone',
    'phone_secondary',
    'address',
    'city',
    'state',
    'country',
    'membership_status',
    'membership_type',
    'joined_at',
    'baptism_date',
    'baptism_type',
    'salvation_date',
    'previous_church',
    'emergency_contact_name',
    'emergency_contact_phone',
    'emergency_contact_relationship',
    'pipeline_stage',
    'first_visit_at',
    'visit_count_override',
    'referral_source',
    'referral_source_detail',
    'last_follow_up_at',
    'pipeline_stage_suggestion',
])]
class Member extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    #[Override]
    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date',
            'joined_at' => 'date',
            'baptism_date' => 'date',
            'salvation_date' => 'date',
            'membership_status' => MembershipStatus::class,
            'membership_type' => MembershipType::class,
            'pipeline_stage' => PipelineStage::class,
            'pipeline_stage_suggestion' => PipelineStage::class,
            'first_visit_at' => 'date',
            'last_follow_up_at' => 'date',
            'referral_source' => ReferralSource::class,
        ];
    }

    // ── Global Scope: always filter by the authenticated user's church ──
    #[Override]
    protected static function booted(): void
    {
        static::addGlobalScope('church', function (Builder $builder) {
            $churchId = Auth::user()?->church_id;

            if ($churchId) {
                $builder->where('members.church_id', $churchId);
            }
        });

        // Auto-generate member number on creation
        static::creating(function (Member $member) {
            if (empty($member->member_number)) {
                $member->member_number = static::generateMemberNumber($member->church_id);
            }
        });
    }

    public static function generateMemberNumber(string $churchId): string
    {
        $last = static::withoutGlobalScopes()
            ->where('church_id', $churchId)
            ->withTrashed()
            ->orderByDesc('member_number')
            ->lockForUpdate()
            ->value('member_number');

        $next = $last
            ? (int) preg_replace('/\D/', '', (string) $last) + 1
            : 1;

        return 'MBR-'.str_pad((string) $next, 5, '0', STR_PAD_LEFT);
    }

    // ── Relationships ────────────────────────────────────────────────────
    public function church()
    {
        return $this->belongsTo(Church::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function family()
    {
        return $this->belongsTo(Family::class);
    }

    public function addedBy()
    {
        return $this->belongsTo(User::class, 'added_by');
    }

    public function groups()
    {
        return $this->belongsToMany(Group::class, 'group_member')
            ->withPivot(['role', 'joined_at', 'left_at'])
            ->withTimestamps()
            ->wherePivotNull('left_at'); // only active memberships
    }

    public function allGroups()
    {
        return $this->belongsToMany(Group::class, 'group_member')
            ->withPivot(['role', 'joined_at', 'left_at'])
            ->withTimestamps();
    }

    public function notes()
    {
        return $this->hasMany(MemberNote::class);
    }

    public function attendances()
    {
        return $this->hasMany(Attendance::class);
    }

    public function lastAttendance()
    {
        return $this->hasOne(Attendance::class)->ofMany('created_at', 'max');
    }

    public function followUps(): HasMany
    {
        return $this->hasMany(FollowUp::class);
    }

    public function pendingFollowUps(): HasMany
    {
        return $this->hasMany(FollowUp::class)->pending();
    }

    // ── Computed Attributes ──────────────────────────────────────────────
    public function getFullNameAttribute(): string
    {
        return trim("{$this->first_name} {$this->middle_name} {$this->last_name}");
    }

    public function getDisplayNameAttribute(): string
    {
        return "{$this->first_name} {$this->last_name}";
    }

    public function getAgeAttribute(): ?int
    {
        return $this->date_of_birth?->age;
    }

    public function getProfilePhotoUrlAttribute(): string
    {
        return $this->profile_photo_path
            ? asset('storage/'.$this->profile_photo_path)
            : "https://ui-avatars.com/api/?name={$this->first_name}+{$this->last_name}&background=random";
    }

    // ── Query Scopes ─────────────────────────────────────────────────────
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('membership_status', MembershipStatus::Active);
    }

    public function scopeVisitors(Builder $query): Builder
    {
        return $query->where('membership_status', MembershipStatus::Visitor);
    }

    public function scopeWithAccount(Builder $query): Builder
    {
        return $query->whereNotNull('user_id');
    }

    public function scopeWithoutAccount(Builder $query): Builder
    {
        return $query->whereNull('user_id');
    }

    public function scopeSearch(Builder $query, string $term): Builder
    {
        return $query->where(function (Builder $q) use ($term) {
            $q->where('first_name', 'like', "%{$term}%")
                ->orWhere('last_name', 'like', "%{$term}%")
                ->orWhere('email', 'like', "%{$term}%")
                ->orWhere('phone', 'like', "%{$term}%")
                ->orWhere('member_number', 'like', "%{$term}%");
        });
    }

    public function scopeFilter(Builder $query, array $filters): Builder
    {
        $timezone = Auth::user()?->church?->timezone ?? config('app.timezone', 'UTC');
        $now = now($timezone);
        $past7Days = $now->copy()->subDays(7)->toDateString();
        $past1Month = $now->copy()->subMonth()->toDateString();
        $past3Months = $now->copy()->subMonths(3)->toDateString();
        $pastQuarterStart = $now->copy()->subQuarter()->startOfQuarter()->toDateString();
        $pastQuarterEnd = $now->copy()->subQuarter()->endOfQuarter()->toDateString();

        return $query
            ->when($filters['search'] ?? null, fn ($q, $v) => $q->search($v))
            ->when($filters['status'] ?? null, fn ($q, $v) => $q->where('membership_status', $v))
            ->when($filters['type'] ?? null, fn ($q, $v) => $q->where('membership_type', $v))
            ->when($filters['gender'] ?? null, fn ($q, $v) => $q->where('gender', $v))
            ->when(
                $filters['group_id'] ?? null,
                fn ($q, $v) => $q->whereHas('groups', fn ($gq) => $gq->where('groups.id', $v))
            )
            ->when($filters['family_id'] ?? null, fn ($q, $v) => $q->where('family_id', $v))
            ->when(($filters['joined_period'] ?? null) === 'past_7_days', fn ($q) => $q->whereDate('joined_at', '>=', $past7Days))
            ->when(($filters['joined_period'] ?? null) === 'past_1_month', fn ($q) => $q->whereDate('joined_at', '>=', $past1Month))
            ->when(($filters['joined_period'] ?? null) === 'past_3_months', fn ($q) => $q->whereDate('joined_at', '>=', $past3Months))
            ->when(($filters['joined_period'] ?? null) === 'past_quarter', fn ($q) => $q->whereBetween('joined_at', [$pastQuarterStart, $pastQuarterEnd]))
            ->when(
                ($filters['joined_period'] ?? null) === 'custom'
                && ($filters['joined_from'] ?? null)
                && ($filters['joined_to'] ?? null),
                fn ($q) => $q->whereBetween('joined_at', [$filters['joined_from'], $filters['joined_to']]),
            );
    }

    public function scopeInPipeline(Builder $query): Builder
    {
        return $query->where(function (Builder $q) {
            $q->whereNotNull('pipeline_stage')
                ->orWhereIn('membership_status', [
                    MembershipStatus::Visitor->value,
                    MembershipStatus::Prospect->value,
                ]);
        });
    }

    public function scopeAtStage(Builder $query, PipelineStage $stage): Builder
    {
        return $query->where('pipeline_stage', $stage);
    }

    public function scopeWithPendingFollowUps(Builder $query): Builder
    {
        return $query->whereHas('followUps', fn (Builder $q) => $q->pending());
    }

    // ── Helpers ───────────────────────────────────────────────────────────
    public function isActive(): bool
    {
        return $this->membership_status === MembershipStatus::Active;
    }

    public function hasUserAccount(): bool
    {
        return $this->user_id !== null;
    }

    public function isInVisitorFunnel(): bool
    {
        return $this->pipeline_stage?->isVisitorStage() ?? false;
    }

    public function isEvangelismContact(): bool
    {
        return $this->pipeline_stage?->isPreAttendance() ?? false;
    }
}
