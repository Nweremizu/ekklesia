import type { InertiaLinkProps } from '@inertiajs/react';
import type { ClassValue } from 'clsx';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

export function capitalize(value: string): string {
    if (value.length === 0) {
        return value;
    }

    return value.charAt(0).toUpperCase() + value.slice(1);
}

export function formatDuration(joined: string | null): string {
    if (!joined) {
        return '—';
    }

    const joinedDate = new Date(joined);

    if (Number.isNaN(joinedDate.getTime())) {
        return '—';
    }

    const now = new Date();
    const months =
        (now.getFullYear() - joinedDate.getFullYear()) * 12 +
        (now.getMonth() - joinedDate.getMonth());

    if (months < 1) {
        return '< 1 mo';
    }

    if (months < 12) {
        return `${months} mo`;
    }

    const years = Math.floor(months / 12);
    const rem = months % 12;

    return rem === 0 ? `${years} yr` : `${years}y ${rem}m`;
}
