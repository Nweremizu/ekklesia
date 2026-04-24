import { router } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import { FILTER_STORAGE_KEY } from '@/components/members/utils';
import type { GroupsFilters, ViewMode } from '@/types';

function readStoredView(): ViewMode {
    if (typeof window === 'undefined') {
        return 'table';
    }

    const stored = window.localStorage.getItem(FILTER_STORAGE_KEY);

    return stored === 'list' || stored === 'card' || stored === 'table'
        ? stored
        : 'table';
}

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

    return (next: GroupsFilters) => {
        if (timer.current) {
            clearTimeout(timer.current);
        }

        timer.current = setTimeout(() => {
            router.get(window.location.pathname, compact(next), {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                only: ['groups', 'stats', 'filters'],
            });
        }, 250);
    };
}

function compact(filters: GroupsFilters): Record<string, string> {
    const out: Record<string, string> = {};

    for (const [k, v] of Object.entries(filters)) {
        if (v !== null && v !== undefined && v !== '') {
            out[k] = String(v);
        }
    }

    return out;
}

export { readStoredView, useDebouncedInertiaReload, compact };
