export type ChurchLocalization = {
    timezone: string;
    locale: string;
    date_format: string;
    time_format: '12h' | '24h';
};

function toDate(value: string | Date): Date | null {
    const date = value instanceof Date ? value : new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
}

function dateParts(
    value: string | Date,
    settings: ChurchLocalization,
): Intl.DateTimeFormatPart[] {
    const date = toDate(value);

    if (!date) {
        return [];
    }

    return new Intl.DateTimeFormat(settings.locale || 'en', {
        timeZone: settings.timezone || 'UTC',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(date);
}

function partValue(
    parts: Intl.DateTimeFormatPart[],
    type: Intl.DateTimeFormatPartTypes,
): string {
    return parts.find((part) => part.type === type)?.value ?? '';
}

export function formatChurchDate(
    value: string | Date | null | undefined,
    settings: ChurchLocalization,
): string {
    if (!value) {
        return '—';
    }

    const parts = dateParts(value, settings);

    if (parts.length === 0) {
        return String(value);
    }

    const year = partValue(parts, 'year');
    const month = partValue(parts, 'month');
    const day = partValue(parts, 'day');

    if (settings.date_format === 'Y-m-d') {
        return `${year}-${month}-${day}`;
    }

    if (settings.date_format === 'd/m/Y') {
        return `${day}/${month}/${year}`;
    }

    if (settings.date_format === 'm/d/Y') {
        return `${month}/${day}/${year}`;
    }

    const date = toDate(value);

    if (!date) {
        return String(value);
    }

    if (settings.date_format === 'd M Y') {
        return new Intl.DateTimeFormat(settings.locale || 'en', {
            timeZone: settings.timezone || 'UTC',
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        }).format(date);
    }

    if (settings.date_format === 'M d, Y') {
        return new Intl.DateTimeFormat(settings.locale || 'en', {
            timeZone: settings.timezone || 'UTC',
            month: 'short',
            day: '2-digit',
            year: 'numeric',
        }).format(date);
    }

    return `${year}-${month}-${day}`;
}

export function formatChurchTime(
    value: string | Date | null | undefined,
    settings: ChurchLocalization,
): string {
    if (!value) {
        return '—';
    }

    const date = toDate(value);

    if (!date) {
        return String(value);
    }

    return new Intl.DateTimeFormat(settings.locale || 'en', {
        timeZone: settings.timezone || 'UTC',
        hour: '2-digit',
        minute: '2-digit',
        hour12: settings.time_format === '12h',
    }).format(date);
}

export function formatChurchWeekday(
    value: string | Date | null | undefined,
    settings: ChurchLocalization,
): string {
    if (!value) {
        return '—';
    }

    const date = toDate(value);

    if (!date) {
        return String(value);
    }

    return new Intl.DateTimeFormat(settings.locale || 'en', {
        timeZone: settings.timezone || 'UTC',
        weekday: 'long',
    }).format(date);
}

export function toChurchDateTimeLocalValue(
    settings: ChurchLocalization,
    date: Date = new Date(),
): string {
    const dateParts = new Intl.DateTimeFormat('en-CA', {
        timeZone: settings.timezone || 'UTC',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).formatToParts(date);

    const year = partValue(dateParts, 'year');
    const month = partValue(dateParts, 'month');
    const day = partValue(dateParts, 'day');
    const hour = partValue(dateParts, 'hour');
    const minute = partValue(dateParts, 'minute');

    return `${year}-${month}-${day}T${hour}:${minute}`;
}

export function nowInChurchTimezone(settings: ChurchLocalization): Date {
    const value = toChurchDateTimeLocalValue(settings);

    return new Date(value);
}
