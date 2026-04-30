import { router } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import type { DateRange } from 'react-day-picker';
import type {
    MembersFilters,
    ViewMode,
    Gender,
    JoinedDatePreset,
    MembershipStatus,
    MembershipType,
} from '@/types';

export const STATUS_OPTIONS: { value: MembershipStatus; label: string }[] = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'visitor', label: 'Visitor' },
    { value: 'prospect', label: 'Prospect' },
    { value: 'transferred', label: 'Transferred' },
    { value: 'deceased', label: 'Deceased' },
];

export const TYPE_OPTIONS: { value: MembershipType; label: string }[] = [
    { value: 'full', label: 'Full Member' },
    { value: 'associate', label: 'Associate' },
    { value: 'child', label: 'Child' },
    { value: 'guest', label: 'Guest' },
];

export const GENDER_OPTIONS: { value: Gender; label: string }[] = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' },
];

export const JOINED_PERIOD_LABELS: Record<JoinedDatePreset, string> = {
    past_7_days: 'Past 7 days',
    past_1_month: 'Past 1 month',
    past_3_months: 'Past 3 months',
    past_quarter: 'Past quarter',
    custom: 'Custom range',
};

export const JOINED_PRESET_OPTIONS: {
    value: Exclude<JoinedDatePreset, 'custom'>;
    label: string;
}[] = [
    { value: 'past_7_days', label: JOINED_PERIOD_LABELS.past_7_days },
    { value: 'past_1_month', label: JOINED_PERIOD_LABELS.past_1_month },
    { value: 'past_3_months', label: JOINED_PERIOD_LABELS.past_3_months },
    { value: 'past_quarter', label: JOINED_PERIOD_LABELS.past_quarter },
];

/**
 * Tailwind class bundles per status. Using fixed class strings
 * (rather than dynamic concatenation) so the JIT scanner picks them up.
 */
export const STATUS_STYLES: Record<
    MembershipStatus,
    { dot: string; text: string; bg: string; ring: string }
> = {
    active: {
        dot: 'bg-emerald-500',
        text: 'text-emerald-700 dark:text-emerald-300',
        bg: 'bg-emerald-500/10',
        ring: 'ring-emerald-500/20',
    },
    inactive: {
        dot: 'bg-zinc-400',
        text: 'text-zinc-700 dark:text-zinc-300',
        bg: 'bg-zinc-500/10',
        ring: 'ring-zinc-500/20',
    },
    visitor: {
        dot: 'bg-sky-500',
        text: 'text-sky-700 dark:text-sky-300',
        bg: 'bg-sky-500/10',
        ring: 'ring-sky-500/20',
    },
    prospect: {
        dot: 'bg-amber-500',
        text: 'text-amber-700 dark:text-amber-300',
        bg: 'bg-amber-500/10',
        ring: 'ring-amber-500/20',
    },
    transferred: {
        dot: 'bg-orange-500',
        text: 'text-orange-700 dark:text-orange-300',
        bg: 'bg-orange-500/10',
        ring: 'ring-orange-500/20',
    },
    deceased: {
        dot: 'bg-rose-500',
        text: 'text-rose-700 dark:text-rose-300',
        bg: 'bg-rose-500/10',
        ring: 'ring-rose-500/20',
    },
};

export const VIEW_MODES: { value: ViewMode; label: string }[] = [
    { value: 'table', label: 'Table' },
    { value: 'list', label: 'List' },
    { value: 'card', label: 'Cards' },
];

export const FILTER_STORAGE_KEY = 'members:view-mode';

function readStoredView(): ViewMode {
    if (typeof window === 'undefined') {
        return 'table';
    }

    const stored = window.localStorage.getItem(FILTER_STORAGE_KEY);

    return stored === 'list' || stored === 'card' || stored === 'table'
        ? stored
        : 'table';
}

/**
 * Debounces Inertia reloads so typing in the search field
 * doesn't fire a request on every keystroke. We only reload
 * the `members` and `stats` props (partial reload) to keep
 * filter menu data (groups, families) cached client-side.
 */
function useDebouncedInertiaReload() {
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(
        () => () => {
            if (timer.current) {
                clearTimeout(timer.current);
            }
        },
        [],
    );

    return (next: MembersFilters) => {
        if (timer.current) {
            clearTimeout(timer.current);
        }

        timer.current = setTimeout(() => {
            router.get(
                window.location.pathname,
                {
                    ...compact(next),
                    page: '1',
                },
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                    only: ['members', 'stats', 'filters', 'pagination'],
                },
            );
        }, 250);
    };
}

function compact(filters: MembersFilters): Record<string, string> {
    const out: Record<string, string> = {};

    for (const [k, v] of Object.entries(filters)) {
        if (v !== null && v !== undefined && v !== '') {
            out[k] = String(v);
        }
    }

    return out;
}

function normalizeFilters(
    filters: MembersFilters,
    fallbackPerPage = 15,
): MembersFilters {
    const parsed = Number(filters.per_page ?? fallbackPerPage);
    const perPage =
        Number.isFinite(parsed) && parsed > 0 ? parsed : fallbackPerPage;

    return {
        ...filters,
        per_page: perPage,
    };
}

function hasJoinedFilter(filters: MembersFilters): boolean {
    if (!filters.joined_period) {
        return false;
    }

    if (filters.joined_period === 'custom') {
        return Boolean(filters.joined_from && filters.joined_to);
    }

    return true;
}

function formatJoinedSummary(filters: MembersFilters): string | null {
    if (!filters.joined_period) {
        return null;
    }

    if (filters.joined_period === 'custom') {
        if (!filters.joined_from || !filters.joined_to) {
            return JOINED_PERIOD_LABELS.custom;
        }

        return `${formatIsoDate(filters.joined_from)} - ${formatIsoDate(filters.joined_to)}`;
    }

    return JOINED_PERIOD_LABELS[filters.joined_period] ?? null;
}

function parseIsoDate(value: string | null | undefined): Date | undefined {
    if (!value) {
        return undefined;
    }

    const parsed = new Date(`${value}T00:00:00`);

    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function toDateRange(
    from: string | null | undefined,
    to: string | null | undefined,
): DateRange | undefined {
    const parsedFrom = parseIsoDate(from);
    const parsedTo = parseIsoDate(to);

    if (!parsedFrom || !parsedTo) {
        return undefined;
    }

    return {
        from: parsedFrom,
        to: parsedTo,
    };
}

function toIsoDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function formatIsoDate(value: string): string {
    const parsed = parseIsoDate(value);

    if (!parsed) {
        return value;
    }

    return parsed.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

export {
    useDebouncedInertiaReload,
    compact,
    normalizeFilters,
    readStoredView,
    hasJoinedFilter,
    formatJoinedSummary,
    toDateRange,
    toIsoDate,
    formatIsoDate,
};
