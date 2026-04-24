import type { ReactNode } from 'react';

function ActivitySection({
    title,
    count,
    emptyText,
    children,
}: {
    title: string;
    count: number | string;
    emptyText: string;
    children: ReactNode;
}) {
    const items = Array.isArray(children) ? children : [children];
    const isEmpty = items.filter(Boolean).length === 0;

    return (
        <section>
            <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-heading text-base font-semibold tracking-tight">
                    {title}
                </h2>
                <span className="text-xs text-muted-foreground tabular-nums">
                    {count}
                </span>
            </div>
            {isEmpty ? (
                <p className="mt-3 text-sm text-muted-foreground">
                    {emptyText}
                </p>
            ) : (
                <ul className="mt-2 divide-y divide-foreground/[0.07]">
                    {children}
                </ul>
            )}
        </section>
    );
}

function ActivityRow({
    primary,
    secondary,
    trailing,
}: {
    primary: string;
    secondary: string;
    trailing?: string | null;
}) {
    return (
        <li className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3 transition-colors hover:bg-foreground/1.5">
            <div className="min-w-0">
                <p className="text-sm font-medium">{primary}</p>
                <p className="text-xs text-muted-foreground capitalize">
                    {secondary}
                </p>
            </div>
            {trailing && (
                <span className="text-xs text-muted-foreground tabular-nums">
                    {trailing}
                </span>
            )}
        </li>
    );
}

function EmptyLine({
    title,
    description,
}: {
    title: string;
    description: string;
}) {
    return (
        <div className="py-6">
            <p className="text-sm font-medium">{title}</p>
            <p className="mt-1 text-sm text-pretty text-muted-foreground">
                {description}
            </p>
        </div>
    );
}

export { ActivitySection, ActivityRow, EmptyLine };
