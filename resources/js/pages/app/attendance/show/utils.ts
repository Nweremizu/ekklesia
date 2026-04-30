import {
    CheckmarkCircle02Icon,
    Clock03Icon,
    HelpCircleIcon,
    ShieldBanIcon,
} from '@hugeicons/core-free-icons';
import type { IconSvgElement } from '@hugeicons/react';
import type {
    AttendanceMember,
    AttendanceStatusValue,
    AttendanceSummary,
} from './types';

export const STATUS_META: Record<
    AttendanceStatusValue,
    {
        label: string;
        icon: IconSvgElement;
        buttonClassName: string;
        activeClassName: string;
        textClassName: string;
    }
> = {
    present: {
        label: 'Present',
        icon: CheckmarkCircle02Icon,
        buttonClassName:
            'border-emerald-200/80 bg-emerald-50/80 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300',
        activeClassName:
            'border-emerald-500 bg-emerald-500 text-white shadow-[0_12px_24px_-16px_rgba(16,185,129,0.75)] hover:bg-emerald-500',
        textClassName: 'text-emerald-600 dark:text-emerald-300',
    },
    late: {
        label: 'Late',
        icon: Clock03Icon,
        buttonClassName:
            'border-amber-200/80 bg-amber-50/80 text-amber-700 hover:bg-amber-100 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300',
        activeClassName:
            'border-amber-500 bg-amber-500 text-white shadow-[0_12px_24px_-16px_rgba(245,158,11,0.8)] hover:bg-amber-500',
        textClassName: 'text-amber-600 dark:text-amber-300',
    },
    absent: {
        label: 'Absent',
        icon: ShieldBanIcon,
        buttonClassName:
            'border-rose-200/80 bg-rose-50/80 text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300',
        activeClassName:
            'border-rose-500 bg-rose-500 text-white shadow-[0_12px_24px_-16px_rgba(244,63,94,0.8)] hover:bg-rose-500',
        textClassName: 'text-rose-600 dark:text-rose-300',
    },
    excused: {
        label: 'Excused',
        icon: HelpCircleIcon,
        buttonClassName:
            'border-sky-200/80 bg-sky-50/80 text-sky-700 hover:bg-sky-100 dark:border-sky-900/60 dark:bg-sky-950/30 dark:text-sky-300',
        activeClassName:
            'border-sky-500 bg-sky-500 text-white shadow-[0_12px_24px_-16px_rgba(14,165,233,0.8)] hover:bg-sky-500',
        textClassName: 'text-sky-600 dark:text-sky-300',
    },
};

export function isAttendingStatus(
    status: AttendanceStatusValue | null,
): boolean {
    return status === 'present' || status === 'late';
}

export function buildAttendanceSummary(
    members: AttendanceMember[],
    recordState: Record<string, AttendanceStatusValue | null>,
): AttendanceSummary {
    const total = members.length;
    let marked = 0;
    let attending = 0;

    for (const member of members) {
        const status = recordState[member.id] ?? null;

        if (status !== null) {
            marked += 1;
        }

        if (isAttendingStatus(status)) {
            attending += 1;
        }
    }

    return {
        total,
        marked,
        attending,
        unmarked: total - marked,
    };
}

export function formatCaptureMode(value: string): string {
    return value
        .split('_')
        .map((segment) =>
            segment.length > 0
                ? `${segment.charAt(0).toUpperCase()}${segment.slice(1)}`
                : segment,
        )
        .join(' ');
}

export function formatMembershipStatus(value: string): string {
    return value
        .split('_')
        .map((segment) =>
            segment.length > 0
                ? `${segment.charAt(0).toUpperCase()}${segment.slice(1)}`
                : segment,
        )
        .join(' ');
}

export function getMemberInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);

    if (parts.length === 0) {
        return '?';
    }

    if (parts.length === 1) {
        return parts[0].slice(0, 1).toUpperCase();
    }

    return `${parts[0].slice(0, 1)}${parts[1].slice(0, 1)}`.toUpperCase();
}
