import { Location01Icon, UserGroupFreeIcons } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import { motion, useReducedMotion } from 'motion/react';
import { show } from '@/actions/App/Http/Controllers/GroupController';
import { GroupRowActions } from '@/components/groups/row-actions';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type { GroupRow } from '@/types/groups';
import { TYPE_STYLES } from './constants';

interface Props {
    groups: GroupRow[];
    selectedIds: Set<string>;
    onToggleOne: (id: string) => void;
    onToggleAll: (checked: boolean) => void;
    canUpdate: boolean;
    canDelete: boolean;
}

type CheckedState = boolean | 'indeterminate';

export function GroupsTableView({
    groups,
    selectedIds,
    onToggleOne,
    onToggleAll,
    canUpdate,
    canDelete,
}: Props) {
    const shouldReduceMotion = useReducedMotion();
    const allSelected =
        groups.length > 0 && groups.every((g) => selectedIds.has(g.id));
    const anySelected =
        !allSelected && groups.some((g) => selectedIds.has(g.id));
    const headerState: CheckedState = allSelected
        ? true
        : anySelected
          ? 'indeterminate'
          : false;

    return (
        <div className="overflow-hidden rounded-3xl bg-card ring-1 ring-foreground/5 ring-inset">
            <Table>
                <TableHeader>
                    <TableRow className="hover:bg-transparent">
                        <TableHead className="w-12 pl-6">
                            <Checkbox
                                checked={headerState as boolean}
                                onCheckedChange={(v) => onToggleAll(v === true)}
                                aria-label="Select all groups on this page"
                            />
                        </TableHead>
                        <TableHead>Group</TableHead>
                        <TableHead>#</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Leader</TableHead>
                        <TableHead>Parent</TableHead>
                        <TableHead>Meeting</TableHead>
                        <TableHead className="text-right">Status</TableHead>
                        <TableHead className="w-28 pr-4 text-right">
                            Actions
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {groups.map((g, i) => {
                        const checked = selectedIds.has(g.id);

                        return (
                            <motion.tr
                                key={g.id}
                                initial={
                                    shouldReduceMotion
                                        ? undefined
                                        : { opacity: 0, y: 6 }
                                }
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    delay: shouldReduceMotion
                                        ? 0
                                        : Math.min(i, 12) * 0.02,
                                    duration: shouldReduceMotion ? 0 : 0.2,
                                }}
                                data-state={checked ? 'selected' : undefined}
                                className={cn(
                                    'group relative border-b transition-colors last:border-0',
                                    checked
                                        ? 'bg-foreground/2.5 hover:bg-foreground/4'
                                        : 'hover:bg-muted/40',
                                )}
                            >
                                <TableCell className="relative pl-6">
                                    <span
                                        aria-hidden
                                        className={cn(
                                            'pointer-events-none absolute inset-y-0 left-0 w-0.5 origin-center scale-y-0 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]',
                                            checked && 'scale-y-100',
                                        )}
                                        style={{ background: 'var(--chart-1)' }}
                                    />
                                    <Checkbox
                                        checked={checked}
                                        onCheckedChange={() =>
                                            onToggleOne(g.id)
                                        }
                                        aria-label={`Select ${g.name}`}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Link
                                        href={show(g.id)}
                                        prefetch
                                        className="block"
                                    >
                                        <div className="flex items-center gap-3">
                                            <GroupMark
                                                name={g.name}
                                                type={g.type}
                                            />
                                            <div className="flex min-w-0 flex-col gap-0.5">
                                                <span className="truncate text-[15px] font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
                                                    {g.name}
                                                </span>
                                                {g.description && (
                                                    <span className="line-clamp-1 text-xs text-muted-foreground">
                                                        {g.description}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </Link>
                                </TableCell>
                                <TableCell className="font-mono text-xs text-muted-foreground tabular-nums">
                                    <Link
                                        href={show(g.id)}
                                        prefetch
                                        className="block"
                                    >
                                        {g.members_count ?? 0}
                                    </Link>
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                    <Link
                                        href={show(g.id)}
                                        prefetch
                                        className="block"
                                    >
                                        <StatusPill active={g.is_active} />
                                    </Link>
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                    <Link
                                        href={show(g.id)}
                                        prefetch
                                        className="block"
                                    >
                                        <TypePill type={g.type} />
                                    </Link>
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                    <Link
                                        href={show(g.id)}
                                        prefetch
                                        className="block"
                                    >
                                        {g.leader?.display_name ?? '—'}
                                    </Link>
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                    <Link
                                        href={show(g.id)}
                                        prefetch
                                        className="block"
                                    >
                                        {g.parent?.name ?? '—'}
                                    </Link>
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                    <Link
                                        href={show(g.id)}
                                        prefetch
                                        className="block"
                                    >
                                        <span className="inline-flex items-center gap-1.5">
                                            {(g.meeting_day ||
                                                g.meeting_time) && (
                                                <HugeiconsIcon
                                                    icon={Location01Icon}
                                                    className="size-3.5 shrink-0"
                                                    aria-hidden
                                                />
                                            )}
                                            <span>
                                                {[g.meeting_day, g.meeting_time]
                                                    .filter(Boolean)
                                                    .join(' ') || '—'}
                                            </span>
                                        </span>
                                    </Link>
                                </TableCell>
                                <TableCell className="text-right">
                                    <StatusPill active={g.is_active} />
                                </TableCell>
                                <TableCell className="pr-4 text-right">
                                    <GroupRowActions
                                        group={g}
                                        canUpdate={canUpdate}
                                        canDelete={canDelete}
                                    />
                                </TableCell>
                            </motion.tr>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    );
}

function GroupMark({ name, type }: { name: string; type: GroupRow['type'] }) {
    const initials = name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');

    const style = TYPE_STYLES[type];

    return (
        <div
            className={cn(
                'flex size-9 shrink-0 items-center justify-center rounded-xl border text-[11px] font-semibold tabular-nums',
                style.bg,
                style.ring,
                style.text,
            )}
        >
            {initials || (
                <HugeiconsIcon
                    icon={UserGroupFreeIcons}
                    className="size-4"
                    aria-hidden
                />
            )}
        </div>
    );
}

function TypePill({ type }: { type: GroupRow['type'] }) {
    const style = TYPE_STYLES[type];
    const label = type.replace('_', ' ');

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-muted/35 px-2 py-1 text-xs font-medium capitalize',
                style.text,
            )}
        >
            <span
                className={cn('size-1.5 rounded-full', style.dot)}
                aria-hidden
            />
            {label}
        </span>
    );
}

function StatusPill({ active }: { active: boolean }) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-muted/35 px-2 py-1 text-xs font-medium',
                active ? 'text-foreground' : 'text-muted-foreground',
            )}
        >
            <span
                className={cn(
                    'size-1.5 rounded-full',
                    active ? 'bg-emerald-500' : 'bg-zinc-400',
                )}
                aria-hidden
            />
            {active ? 'Active' : 'Inactive'}
        </span>
    );
}
