import { router } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import type {
    FamilyFilters,
    FamilySizeFilter,
    FamilyStatusFilter,
} from '@/types/families';

export const STATUS_OPTIONS: {
    value: FamilyStatusFilter;
    label: string;
}[] = [
    { value: 'active', label: 'Active' },
    { value: 'incomplete', label: 'Incomplete' },
    { value: 'archived', label: 'Archived' },
];

export const SIZE_OPTIONS: {
    value: FamilySizeFilter;
    label: string;
}[] = [
    { value: '1', label: '1 member' },
    { value: '2_4', label: '2-4 members' },
    { value: '5_plus', label: '5+ members' },
];

export function compact(filters: FamilyFilters): Record<string, string> {
    const out: Record<string, string> = {};

    for (const [key, value] of Object.entries(filters)) {
        if (value !== null && value !== undefined && value !== '') {
            out[key] = String(value);
        }
    }

    return out;
}

export function normalizeFilters(
    filters: FamilyFilters,
    fallbackPerPage = 15,
): FamilyFilters {
    const parsed = Number(filters.per_page ?? fallbackPerPage);
    const perPage =
        Number.isFinite(parsed) && parsed > 0 ? parsed : fallbackPerPage;

    return {
        ...filters,
        per_page: perPage,
    };
}

export function useDebouncedInertiaReload() {
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(
        () => () => {
            if (timer.current) {
                clearTimeout(timer.current);
            }
        },
        [],
    );

    return (next: FamilyFilters) => {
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
                    only: ['families', 'stats', 'filters', 'pagination'],
                },
            );
        }, 250);
    };
}
