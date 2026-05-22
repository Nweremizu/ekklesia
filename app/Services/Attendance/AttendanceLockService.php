<?php

declare(strict_types=1);

namespace App\Services\Attendance;

use App\Models\Church;
use App\Models\Service;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class AttendanceLockService
{
    public const int WARNING_WINDOW_MINUTES = 60;

    public const int DEFAULT_OVERRIDE_MINUTES = 30;

    public const int MIN_OVERRIDE_MINUTES = 15;

    public const int MAX_OVERRIDE_MINUTES = 60;

    public function lockAt(Service $service): CarbonImmutable
    {
        return $service->effectiveAttendanceLockAt();
    }

    public function isOverrideActive(Service $service): bool
    {
        return $service->hasActiveAttendanceLockOverride();
    }

    public function isLocked(Service $service): bool
    {
        return $service->isAttendanceLocked();
    }

    public function canOverride(?User $user, Service $service): bool
    {
        if (! $user instanceof User) {
            return false;
        }

        /** @var Church|null $church */
        $church = $service->relationLoaded('church')
            ? $service->getRelation('church')
            : null;

        if ($church instanceof Church) {
            return $user->isOwnerOf($church);
        }

        if (! is_string($service->church_id) || $service->church_id === '') {
            return false;
        }

        $ownerId = Church::query()
            ->withoutGlobalScopes()
            ->whereKey($service->church_id)
            ->value('owner_id');

        return is_string($ownerId) && $ownerId === $user->id;
    }

    public function state(Service $service): string
    {
        if ($this->isOverrideActive($service)) {
            return 'override';
        }

        if ($this->isLocked($service)) {
            return 'locked';
        }

        if ($this->lockAt($service)->diffInMinutes(now('UTC'), false) >= -self::WARNING_WINDOW_MINUTES) {
            return 'warning';
        }

        return 'open';
    }

    public function assertEditable(Service $service, ?User $user): void
    {
        if (! $this->isLocked($service)) {
            return;
        }

        if ($this->canOverride($user, $service) && $this->isOverrideActive($service)) {
            return;
        }

        throw ValidationException::withMessages([
            'attendance' => 'Attendance for this service is locked.',
        ]);
    }

    /**
     * @return array{
     *     is_locked:bool,
     *     lock_state:string,
     *     attendance_lock_at:string,
     *     attendance_lock_override_until:?string,
     *     attendance_lock_override_reason:?string,
     *     service_timezone:string,
     *     override_actor:?array{id:string,name:string}
     * }
     */
    public function payload(Service $service): array
    {
        return [
            'is_locked' => $this->isLocked($service),
            'lock_state' => $this->state($service),
            'attendance_lock_at' => $this->lockAt($service)->toIso8601String(),
            'attendance_lock_override_until' => $service->attendance_lock_override_until?->toIso8601String(),
            'attendance_lock_override_reason' => $service->attendance_lock_override_reason,
            'service_timezone' => $service->resolveServiceTimezone(),
            'override_actor' => $service->attendanceLockOverrideBy
                ? [
                    'id' => $service->attendanceLockOverrideBy->id,
                    'name' => $service->attendanceLockOverrideBy->name,
                ]
                : null,
        ];
    }

    public function startOverride(
        Service $service,
        User $user,
        string $reason,
        int $durationMinutes = self::DEFAULT_OVERRIDE_MINUTES,
    ): void {
        $service->forceFill([
            'attendance_lock_override_until' => now('UTC')->addMinutes($durationMinutes),
            'attendance_lock_override_by' => $user->id,
            'attendance_lock_override_reason' => trim($reason),
        ])->save();
    }

    public function clearOverride(Service $service): void
    {
        $service->forceFill([
            'attendance_lock_override_until' => null,
            'attendance_lock_override_by' => null,
            'attendance_lock_override_reason' => null,
        ])->save();
    }
}
