export function formatDateTime(
    value: string | null,
    formatter: Intl.DateTimeFormat,
): string {
    if (!value) {
        return '-';
    }

    const parsed = new Date(value);

    if (Number.isNaN(parsed.getTime())) {
        return '-';
    }

    return formatter.format(parsed);
}
