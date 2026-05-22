function csrfToken(): string {
    const xsrfCookie = document.cookie
        .split('; ')
        .find((chunk) => chunk.startsWith('XSRF-TOKEN='));

    if (!xsrfCookie) {
        return '';
    }

    const [, value = ''] = xsrfCookie.split('=');

    return decodeURIComponent(value);
}

export async function requestJson<TResponse>(
    input: string,
    init: RequestInit = {},
): Promise<TResponse> {
    const response = await fetch(input, {
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-XSRF-TOKEN': csrfToken(),
            ...(init.headers ?? {}),
        },
        ...init,
    });

    const payload = (await response.json()) as TResponse & {
        message?: string;
        errors?: Record<string, string[]>;
    };

    if (!response.ok) {
        throw payload;
    }

    return payload;
}
