import { Call02Icon, Mail01Icon, MapPin } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

function Dot() {
    return (
        <span aria-hidden className="text-foreground/25">
            &bull;
        </span>
    );
}

function ContactLine({
    email,
    phone,
    location,
}: {
    email: string | null;
    phone: string | null;
    location: string | null;
}) {
    const items: ReactNode[] = [];

    if (email) {
        items.push(
            <a
                key="email"
                href={`mailto:${email}`}
                className="decoration-skip-ink-auto inline-flex items-center gap-1.5 text-foreground underline-offset-2 hover:underline"
            >
                <HugeiconsIcon
                    icon={Mail01Icon}
                    className="size-3.5 text-muted-foreground"
                    aria-hidden
                />
                {email}
            </a>,
        );
    }

    if (phone) {
        items.push(
            <a
                key="phone"
                href={`tel:${phone}`}
                className="decoration-skip-ink-auto inline-flex items-center gap-1.5 text-foreground underline-offset-2 hover:underline"
            >
                <HugeiconsIcon
                    icon={Call02Icon}
                    className="size-3.5 text-muted-foreground"
                    aria-hidden
                />
                {phone}
            </a>,
        );
    }

    if (location) {
        items.push(
            <span
                key="location"
                className="inline-flex items-center gap-1.5 text-foreground"
            >
                <HugeiconsIcon
                    icon={MapPin}
                    className="size-3.5 text-muted-foreground"
                    aria-hidden
                />
                {location}
            </span>,
        );
    }

    if (items.length === 0) {
        return (
            <p className="mt-3 text-sm text-muted-foreground/70">
                No contact details on file.
            </p>
        );
    }

    return (
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
            {items}
        </p>
    );
}

function Stat({
    label,
    value,
    primary = false,
}: {
    label: string;
    value: number | string;
    primary?: boolean;
}) {
    return (
        <div className="px-4 py-5 first:pl-0 md:px-6 md:first:pl-0">
            <p
                className={cn(
                    'font-heading text-3xl leading-none font-semibold tracking-tight tabular-nums md:text-[2.25rem]',
                    primary && 'text-chart-1',
                )}
            >
                {value}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">{label}</p>
        </div>
    );
}

function SectionRow({
    label,
    helper,
    children,
}: {
    label: string;
    helper: string;
    children: ReactNode;
}) {
    return (
        <section className="grid gap-5 border-t border-foreground/10 py-8 first:border-t-0 first:pt-6 md:grid-cols-[220px_1fr] md:gap-10 lg:grid-cols-[240px_1fr]">
            <div>
                <h2 className="font-heading text-base font-semibold tracking-tight text-foreground">
                    {label}
                </h2>
                <p className="mt-1 text-sm text-pretty text-muted-foreground">
                    {helper}
                </p>
            </div>
            <div className="min-w-0">{children}</div>
        </section>
    );
}

function FactGrid({ children }: { children: ReactNode }) {
    return <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">{children}</dl>;
}

function Fact({
    label,
    value,
    mono = false,
    icon,
}: {
    label: string;
    value: string | null | undefined;
    mono?: boolean;
    icon?: ReactNode;
}) {
    return (
        <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd
                className={cn(
                    'mt-1 inline-flex max-w-full min-w-0 items-center gap-1.5 truncate text-sm',
                    value
                        ? 'font-medium text-foreground'
                        : 'text-muted-foreground/70',
                    mono && 'font-mono tabular-nums',
                )}
            >
                {value && icon ? (
                    <span className="text-muted-foreground">{icon}</span>
                ) : null}
                <span className="truncate">{value || '—'}</span>
            </dd>
        </div>
    );
}

export { Dot, ContactLine, Stat, SectionRow, FactGrid, Fact };
