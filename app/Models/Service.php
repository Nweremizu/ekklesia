<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use DateTimeInterface;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Override;

#[Fillable([
    'church_id',
    'name',
    'service_type',
    'service_date',
    'service_timezone',
    'attendance_lock_at',
    'attendance_lock_override_until',
    'attendance_lock_override_by',
    'attendance_lock_override_reason',
    'created_by',
])]
class Service extends Model
{
    use HasFactory, HasUuids;

    public const int ATTENDANCE_LOCK_HOURS = 10;

    #[Override]
    protected function casts(): array
    {
        return [
            'service_date' => 'datetime',
            'attendance_lock_at' => 'datetime',
            'attendance_lock_override_until' => 'datetime',
        ];
    }

    public function scopeOfType(Builder $query, ?string $serviceType): Builder
    {
        return $query->when(
            is_string($serviceType) && trim($serviceType) !== '',
            fn (Builder $builder) => $builder->where('service_type', trim((string) $serviceType)),
        );
    }

    #[Override]
    protected static function booted(): void
    {
        static::addGlobalScope('church', function (Builder $builder) {
            if (auth()->check() && auth()->user()->church_id) {
                $builder->where('services.church_id', auth()->user()->church_id);
            }
        });

        static::saving(function (Service $service): void {
            $service->service_timezone ??= $service->resolveServiceTimezone();

            if ($service->service_date === null) {
                return;
            }

            if (
                ! $service->isDirty('service_date')
                && ! $service->isDirty('service_timezone')
                && $service->attendance_lock_at instanceof DateTimeInterface
            ) {
                return;
            }

            $computedLockAt = $service->calculateAttendanceLockAt();
            $originalLockAt = $service->getOriginal('attendance_lock_at');

            if (
                $service->exists
                && is_string($originalLockAt)
                && CarbonImmutable::parse($originalLockAt, 'UTC')->lessThanOrEqualTo(now('UTC'))
                && $computedLockAt->greaterThan(now('UTC'))
            ) {
                $service->attendance_lock_at = CarbonImmutable::parse($originalLockAt, 'UTC');

                return;
            }

            $service->attendance_lock_at = $computedLockAt;
        });
    }

    public function church(): BelongsTo
    {
        return $this->belongsTo(Church::class);
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function attendanceLockOverrideBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'attendance_lock_override_by');
    }

    public function resolveServiceTimezone(): string
    {
        if (is_string($this->service_timezone) && $this->service_timezone !== '') {
            return $this->service_timezone;
        }

        $church = $this->relationLoaded('church')
            ? $this->getRelation('church')
            : null;
        $churchTimezone = $church?->timezone;

        if (is_string($churchTimezone) && $churchTimezone !== '') {
            return $churchTimezone;
        }

        if (is_string($this->church_id) && $this->church_id !== '') {
            $churchTimezone = Church::query()
                ->withoutGlobalScopes()
                ->whereKey($this->church_id)
                ->value('timezone');

            if (is_string($churchTimezone) && $churchTimezone !== '') {
                return $churchTimezone;
            }
        }

        return config('app.timezone', 'UTC');
    }

    public function calculateAttendanceLockAt(): CarbonImmutable
    {
        $serviceDate = $this->service_date instanceof CarbonInterface
            ? CarbonImmutable::instance($this->service_date)->setTimezone('UTC')
            : CarbonImmutable::parse((string) $this->service_date, 'UTC');

        return $serviceDate->addHours(self::ATTENDANCE_LOCK_HOURS);
    }

    public function effectiveAttendanceLockAt(): CarbonImmutable
    {
        if ($this->attendance_lock_at instanceof CarbonInterface) {
            return CarbonImmutable::instance($this->attendance_lock_at)->setTimezone('UTC');
        }

        return $this->calculateAttendanceLockAt();
    }

    public function hasActiveAttendanceLockOverride(): bool
    {
        return $this->attendance_lock_override_until instanceof CarbonInterface
            && CarbonImmutable::instance($this->attendance_lock_override_until)->greaterThan(now('UTC'));
    }

    public function isAttendanceLocked(): bool
    {
        if ($this->hasActiveAttendanceLockOverride()) {
            return false;
        }

        return $this->effectiveAttendanceLockAt()->lessThanOrEqualTo(now('UTC'));
    }
}
