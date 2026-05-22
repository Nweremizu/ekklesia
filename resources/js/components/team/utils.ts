import type { ChurchLocalization } from '@/lib/church-localization';
import {
    formatChurchDate,
    formatChurchTime,
} from '@/lib/church-localization';

export function formatDateTime(
    value: string | null,
    localization: ChurchLocalization,
): string {
    if (!value) {
        return '-';
    }

    const parsed = new Date(value);

    if (Number.isNaN(parsed.getTime())) {
        return '-';
    }

    return `${formatChurchDate(parsed, localization)} ${formatChurchTime(
        parsed,
        localization,
    )}`;
}
