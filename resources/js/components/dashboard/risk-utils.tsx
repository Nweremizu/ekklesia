import {
    ArrowUpDownIcon,
    ChevronDown,
    ChevronUp,
    MoreHorizontal,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Checkbox } from '@/components/ui/checkbox';
import { TableCell, TableRow } from '@/components/ui/table';
import { formatChurchDate } from '@/lib/church-localization';
import type { ChurchLocalization } from '@/lib/church-localization';
import { cn } from '@/lib/utils';
import type { AtRiskMember } from '@/types/dashboard';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

type SortKey = 'name' | 'weeks_missed' | 'last_seen';
type SortDir = 'asc' | 'desc';

function Row({
    member,
    checked,
    onCheck,
    localization,
}: {
    member: AtRiskMember;
    checked: boolean;
    onCheck: () => void;
    localization: ChurchLocalization;
}) {
    const severity = severityFor(member.weeks_missed);

    return (
        <TableRow
            data-state={checked ? 'selected' : undefined}
            className="group/row border-0 transition-colors hover:bg-accent/30 data-[state=selected]:bg-accent/40"
        >
            <TableCell className="py-3 pl-5 align-middle">
                <Checkbox
                    checked={checked}
                    onCheckedChange={onCheck}
                    aria-label={'Select ' + member.name}
                />
            </TableCell>
            <TableCell className="py-3 align-middle">
                <Link
                    // TODO: href={membersRoute.show(member.id).url}
                    href={'#'}
                    className="flex items-center gap-2.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                    <Avatar size="sm">
                        <AvatarImage src={member.photo} alt={member.name} />
                        <AvatarFallback>{initials(member.name)}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{member.name}</span>
                </Link>
            </TableCell>
            <TableCell className="py-3 align-middle">
                <SeverityMeter weeks={member.weeks_missed} />
            </TableCell>
            <TableCell className="py-3 align-middle">
                <span className="inline-flex items-center gap-1.5">
                    <span
                        aria-hidden
                        className="size-1.5 rounded-full"
                        style={{ background: severity.dot }}
                    />
                    <span className="text-foreground">{severity.label}</span>
                </span>
            </TableCell>
            <TableCell className="py-3 align-middle text-muted-foreground tabular-nums">
                {member.last_seen
                    ? formatChurchDate(member.last_seen, localization)
                    : 'Never'}
            </TableCell>
            <TableCell className="py-3 pr-5 align-middle">
                <span
                    className={cn(
                        'inline-flex items-center gap-1 text-[12px] font-medium',
                        severity.tone,
                    )}
                >
                    {severity.outreachLabel}
                </span>
            </TableCell>
            <TableCell className="py-3 pr-4 align-middle">
                <button
                    type="button"
                    aria-label={'More actions for ' + member.name}
                    className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity group-hover/row:opacity-100 hover:bg-accent hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                    <HugeiconsIcon
                        icon={MoreHorizontal}
                        className="size-3.5"
                        aria-hidden
                    />
                </button>
            </TableCell>
        </TableRow>
    );
}

function SeverityMeter({ weeks }: { weeks: number }) {
    const cells = 4;
    const filled = Math.min(weeks, cells);
    const sev = severityFor(weeks);

    return (
        <span className="inline-flex items-center gap-2">
            <span className="inline-flex items-end gap-0.5">
                {Array.from({ length: cells }, (_, i) => (
                    <span
                        key={i}
                        aria-hidden
                        className="w-1 rounded-sm"
                        style={{
                            height: String(6 + i * 3) + 'px',
                            background:
                                i < filled
                                    ? sev.dot
                                    : 'color-mix(in oklch, var(--foreground) 10%, transparent)',
                        }}
                    />
                ))}
            </span>
            <span className="text-foreground tabular-nums">{weeks}w</span>
        </span>
    );
}

function SortButton({
    children,
    active,
    dir,
    onClick,
}: {
    children: ReactNode;
    active: boolean;
    dir: SortDir;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                'inline-flex items-center gap-1 rounded px-0 transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none',
                active && 'text-foreground',
            )}
        >
            {children}
            {active ? (
                dir === 'asc' ? (
                    <HugeiconsIcon
                        icon={ChevronUp}
                        className="size-3"
                        aria-hidden
                    />
                ) : (
                    <HugeiconsIcon
                        icon={ChevronDown}
                        className="size-3"
                        aria-hidden
                    />
                )
            ) : (
                <HugeiconsIcon
                    icon={ArrowUpDownIcon}
                    className="size-3 opacity-60"
                    aria-hidden
                />
            )}
        </button>
    );
}

function EmptyStatePanel({
    icon,
    title,
    body,
    action,
}: {
    icon?: ReactNode;
    title: string;
    body: string;
    action?: { label: string; href: string };
}) {
    return (
        <div className="flex flex-col items-start gap-1 px-5 py-8">
            {icon && (
                <div className="mb-2 inline-flex size-7 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    {icon}
                </div>
            )}
            <p className="text-sm font-medium">{title}</p>
            <p className="mt-1 max-w-md text-[12px] text-muted-foreground">
                {body}
            </p>
            {action && (
                <Link
                    href={action.href}
                    className="mt-3 text-[12px] font-medium text-foreground underline-offset-4 hover:underline"
                >
                    {action.label} &rarr;
                </Link>
            )}
        </div>
    );
}

function severityFor(weeks: number): {
    label: string;
    tone: string;
    dot: string;
    outreachLabel: string;
} {
    if (weeks >= 4) {
        return {
            label: 'Critical',
            tone: 'text-destructive',
            dot: 'var(--destructive)',
            outreachLabel: 'Call this week',
        };
    }

    if (weeks >= 2) {
        return {
            label: 'Drifting',
            tone: 'text-foreground',
            dot: 'color-mix(in oklch, var(--chart-1) 70%, var(--foreground))',
            outreachLabel: 'Send a check-in',
        };
    }

    return {
        label: 'Quiet',
        tone: 'text-muted-foreground',
        dot: 'color-mix(in oklch, var(--foreground) 30%, transparent)',
        outreachLabel: 'Monitor',
    };
}

function initials(name: string): string {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? '')
        .join('');
}

export {
    Row,
    SortButton,
    EmptyStatePanel,
    severityFor,
    initials,
    EASE_OUT,
    SeverityMeter,
};
export type { SortDir, SortKey };
