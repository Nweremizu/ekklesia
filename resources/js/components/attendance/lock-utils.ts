import {
    formatChurchDate,
    formatChurchTime,
} from '@/lib/church-localization';
import type { ChurchLocalization } from '@/lib/church-localization';
import type { AttendanceLockMeta, AttendanceLockState } from './types';

function serviceLocalization(
    localization: ChurchLocalization,
    serviceTimezone: string,
): ChurchLocalization {
    return {
        ...localization,
        timezone: serviceTimezone || localization.timezone,
    };
}

export function lockStateLabel(state: AttendanceLockState): string {
    if (state === 'warning') {
        return 'Locks soon';
    }

    if (state === 'locked') {
        return 'Locked';
    }

    if (state === 'override') {
        return 'Temporarily unlocked';
    }

    return 'Open';
}

export function lockStateClassName(state: AttendanceLockState): string {
    if (state === 'warning') {
        return 'border-amber-300/70 bg-amber-100/80 text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-200';
    }

    if (state === 'locked') {
        return 'border-rose-300/70 bg-rose-100/80 text-rose-900 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-200';
    }

    if (state === 'override') {
        return 'border-sky-300/70 bg-sky-100/80 text-sky-900 dark:border-sky-900/70 dark:bg-sky-950/40 dark:text-sky-200';
    }

    return 'border-emerald-300/70 bg-emerald-100/80 text-emerald-900 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-200';
}

export function lockMetaCopy(
    lock: AttendanceLockMeta,
    localization: ChurchLocalization,
): {
    title: string;
    detail: string;
} {
    const settings = serviceLocalization(localization, lock.service_timezone);

    if (lock.lock_state === 'override') {
        const actorName = lock.override_actor?.name ?? 'An admin';
        const reason = lock.attendance_lock_override_reason
            ? ` Reason: ${lock.attendance_lock_override_reason}`
            : '';

        return {
            title: 'Attendance is temporarily unlocked.',
            detail: `${actorName} unlocked this service until ${formatChurchTime(lock.attendance_lock_override_until, settings)} on ${formatChurchDate(lock.attendance_lock_override_until, settings)}.${reason}`,
        };
    }

    if (lock.lock_state === 'locked') {
        return {
            title: 'Attendance is locked.',
            detail: `Editing closed at ${formatChurchTime(lock.attendance_lock_at, settings)} on ${formatChurchDate(lock.attendance_lock_at, settings)}.`,
        };
    }

    if (lock.lock_state === 'warning') {
        return {
            title: 'Attendance lock is approaching.',
            detail: `Editing closes at ${formatChurchTime(lock.attendance_lock_at, settings)} on ${formatChurchDate(lock.attendance_lock_at, settings)}.`,
        };
    }

    return {
        title: 'Attendance is open.',
        detail: `Editing closes at ${formatChurchTime(lock.attendance_lock_at, settings)} on ${formatChurchDate(lock.attendance_lock_at, settings)}.`,
    };
}
