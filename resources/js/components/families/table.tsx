import { Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import { show } from '@/actions/App/Http/Controllers/FamilyController';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type { FamilyRow, FamilyStatusFlag } from '@/types/families';

interface Props {
    families: FamilyRow[];
}

const STATUS_STYLES = {
    active: {
        dot: 'bg-emerald-500',
        text: 'text-emerald-700 dark:text-emerald-300',
        bg: 'bg-emerald-500/10',
        ring: 'ring-emerald-500/20',
        label: 'Active',
    },
    incomplete: {
        dot: 'bg-amber-500',
        text: 'text-amber-700 dark:text-amber-300',
        bg: 'bg-amber-500/10',
        ring: 'ring-amber-500/20',
        label: 'Incomplete',
    },
    archived: {
        dot: 'bg-zinc-400',
        text: 'text-zinc-700 dark:text-zinc-300',
        bg: 'bg-zinc-500/10',
        ring: 'ring-zinc-500/20',
        label: 'Archived',
    },
} as const;

export function FamiliesTableView({ families }: Props) {
    return (
        <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/5 ring-inset">
            <Table>
                <TableHeader>
                    <TableRow className="hover:bg-transparent">
                        <TableHead className="pl-6">Family</TableHead>
                        <TableHead>Head</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Address</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="pr-6 text-right">
                            Members
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {families.map((family, index) => {
                        const status = resolveStatus(family);
                        const issueSummary = summarizeFlags(
                            family.status_flags,
                        );

                        return (
                            <motion.tr
                                key={family.id}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    delay: Math.min(index, 12) * 0.02,
                                    duration: 0.2,
                                }}
                                className="group border-b transition-colors last:border-0 hover:bg-muted/40"
                            >
                                <TableCell className="pl-6">
                                    <Link
                                        href={show(family.id)}
                                        prefetch
                                        className="block"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-sm font-semibold text-foreground/80 ring-1 ring-foreground/5">
                                                {initialsFromFamily(
                                                    family.name,
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="truncate font-medium text-foreground transition-colors group-hover:text-primary">
                                                    {family.name}
                                                </div>
                                                <div className="truncate text-xs text-muted-foreground">
                                                    {issueSummary}
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                    <Link
                                        href={show(family.id)}
                                        prefetch
                                        className="block"
                                    >
                                        {family.head?.display_name ??
                                            'No head assigned'}
                                    </Link>
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                    <Link
                                        href={show(family.id)}
                                        prefetch
                                        className="block space-y-0.5"
                                    >
                                        <div>
                                            {family.primary_contact.phone ??
                                                '\u2014'}
                                        </div>
                                        <div className="truncate text-xs">
                                            {family.primary_contact.email ??
                                                'No email'}
                                        </div>
                                    </Link>
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                    <Link
                                        href={show(family.id)}
                                        prefetch
                                        className="block"
                                    >
                                        <span className="line-clamp-2">
                                            {family.address ??
                                                'No address on file'}
                                        </span>
                                    </Link>
                                </TableCell>
                                <TableCell>
                                    <Link
                                        href={show(family.id)}
                                        prefetch
                                        className="block"
                                    >
                                        <span
                                            className={cn(
                                                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
                                                STATUS_STYLES[status].bg,
                                                STATUS_STYLES[status].text,
                                                STATUS_STYLES[status].ring,
                                            )}
                                        >
                                            <span
                                                className={cn(
                                                    'size-1.5 rounded-full',
                                                    STATUS_STYLES[status].dot,
                                                )}
                                                aria-hidden
                                            />
                                            {STATUS_STYLES[status].label}
                                        </span>
                                        {family.status_flags
                                            .filter(
                                                (flag) => flag !== 'archived',
                                            )
                                            .slice(0, 2)
                                            .map((flag) => (
                                                <Badge
                                                    key={flag}
                                                    variant="outline"
                                                    className="ml-1.5 rounded-full capitalize"
                                                >
                                                    {formatFlag(flag)}
                                                </Badge>
                                            ))}
                                    </Link>
                                </TableCell>
                                <TableCell className="pr-6 text-right text-sm font-medium text-foreground tabular-nums">
                                    <Link
                                        href={show(family.id)}
                                        prefetch
                                        className="block"
                                    >
                                        {family.member_count}
                                    </Link>
                                </TableCell>
                            </motion.tr>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    );
}

function resolveStatus(family: FamilyRow): keyof typeof STATUS_STYLES {
    if (family.is_archived || family.status_flags.includes('archived')) {
        return 'archived';
    }

    if (family.status_flags.length > 0) {
        return 'incomplete';
    }

    return 'active';
}

function initialsFromFamily(name: string): string {
    const segments = name.trim().split(/\s+/).filter(Boolean);

    return segments
        .slice(0, 2)
        .map((segment) => segment[0]?.toUpperCase() ?? '')
        .join('');
}

function summarizeFlags(flags: FamilyStatusFlag[]): string {
    if (flags.includes('archived')) {
        return 'Archived household';
    }

    if (flags.length === 0) {
        return 'Household details are in good shape';
    }

    return flags.slice(0, 2).map(formatFlag).join(' · ');
}

function formatFlag(flag: FamilyStatusFlag): string {
    return flag.replaceAll('_', ' ');
}
