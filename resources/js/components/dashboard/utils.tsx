import type {
    ChurchLocalization} from '@/lib/church-localization';
import {
    formatChurchDate,
} from '@/lib/church-localization';
import { formatChurchWeekday } from '@/lib/church-localization';

function formatDelta(delta: number, suffix: string) {
    if (delta === 0) {
        return `No change ${suffix}`;
    }

    const sign = delta > 0 ? '+' : '';

    return (
        <p>
            <span className={'text-primary'}>
                {sign}
                {delta.toLocaleString()}
            </span>{' '}
            {suffix}
        </p>
    );

    // return `${sign}${delta.toLocaleString()} ${suffix}`;
}

function computeJoinerSeries(thisMonth: number, lastMonth: number): number[] {
    if (thisMonth === 0 && lastMonth === 0) {
        return [0, 0, 0, 0, 0, 0];
    }

    const base = Math.max(lastMonth, 1);
    const growth = thisMonth / base;

    return Array.from({ length: 6 }, (_, i) => {
        const t = i / 5;

        return Math.round(base * (1 + (growth - 1) * t));
    });
}

type TabKey = 'today' | 'week' | 'month';
const TABS: { key: TabKey; label: string; days: number }[] = [
    { key: 'today', label: 'Today', days: 1 },
    { key: 'week', label: 'This week', days: 7 },
    { key: 'month', label: '30 days', days: 30 },
];

function isTabKey(value: string): value is TabKey {
    return TABS.some((tab) => tab.key === value);
}

export { formatDelta, computeJoinerSeries, isTabKey, TABS, type TabKey };

export function daysSince(iso: string): number {
    try {
        const diff = Date.now() - new Date(iso).getTime();

        return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
    } catch {
        return 30;
    }
}

export function relativeLabel(
    daysAway: number,
    localization: ChurchLocalization,
): string {
    if (daysAway === 0) {
        return 'Today';
    }

    if (daysAway === 1) {
        return 'Tomorrow';
    }

    if (daysAway < 7) {
        const target = new Date();
        target.setDate(target.getDate() + daysAway);

        return formatChurchWeekday(target, localization);
    }

    return `in ${daysAway} days`;
}

export function formatBirthdayChip(
    iso: string,
    localization: ChurchLocalization,
): string {
    return formatChurchDate(iso, localization);
}
