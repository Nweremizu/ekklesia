import {
    ArrowRight01Icon,
    Location01Icon,
    UserGroupFreeIcons,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import { motion, useReducedMotion } from 'motion/react';
import { show } from '@/actions/App/Http/Controllers/GroupController';
import { EntityAnimatedList } from '@/components/entities/collection';
import { cn } from '@/lib/utils';
import type { GroupRow } from '@/types/groups';
import { TYPE_STYLES } from './constants';

interface Props {
    groups: GroupRow[];
}

export function GroupsListView({ groups }: Props) {
    return (
        <EntityAnimatedList
            items={groups}
            getKey={(group) => group.id}
            renderItem={(group) => <GroupListItem group={group} />}
        />
    );
}

function GroupListItem({ group }: { group: GroupRow }) {
    const shouldReduceMotion = useReducedMotion();

    return (
        <Link
            href={show(group.id)}
            prefetch
            aria-label={`Open group profile for ${group.name}`}
            className="group relative grid w-full grid-cols-[auto_1fr_auto] items-start gap-3 rounded-2xl border border-border/65 bg-card px-4 py-3.5 text-left transition-[transform,box-shadow,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px hover:border-foreground/15 hover:shadow-[0_16px_26px_-24px_color-mix(in_oklab,var(--muted)_65%,transparent)] focus-visible:ring-2 focus-visible:ring-primary/35 focus-visible:outline-none motion-reduce:transform-none motion-reduce:transition-none"
        >
            <GroupMark name={group.name} type={group.type} />
            <div className="flex min-w-0 flex-1 flex-col gap-2 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5 motion-reduce:transform-none motion-reduce:transition-none">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="max-w-[24ch] truncate text-[15px] font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
                        {group.name}
                    </span>
                    <TypePill type={group.type} compact />
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span className="inline-flex min-w-0 items-center gap-1 rounded-md border border-border/70 bg-muted/35 px-1.5 py-0.5">
                        <HugeiconsIcon
                            icon={UserGroupFreeIcons}
                            className="size-3 shrink-0"
                            aria-hidden
                        />
                        {group.members_count ?? 0} member
                        {group.members_count === 1 ? '' : 's'}
                    </span>
                    {group.leader?.display_name && (
                        <span className="truncate text-[11px] text-muted-foreground/90">
                            Led by {group.leader.display_name}
                        </span>
                    )}
                    {group.meeting_location && (
                        <span className="inline-flex min-w-0 items-center gap-1 rounded-md border border-border/70 bg-muted/35 px-1.5 py-0.5">
                            <HugeiconsIcon
                                icon={Location01Icon}
                                className="size-3 shrink-0"
                                aria-hidden
                            />
                            <span className="truncate">
                                {group.meeting_location}
                            </span>
                        </span>
                    )}
                </div>
            </div>
            <div className="mt-0.5 flex shrink-0 items-center gap-1.5">
                <motion.span
                    className="hidden text-[11px] font-medium text-muted-foreground md:inline"
                    initial={
                        shouldReduceMotion ? undefined : { opacity: 0, x: -2 }
                    }
                    whileHover={
                        shouldReduceMotion ? undefined : { opacity: 1, x: 0 }
                    }
                    whileFocus={
                        shouldReduceMotion ? undefined : { opacity: 1, x: 0 }
                    }
                    transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                >
                    View group
                </motion.span>
                <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    className="size-4 text-muted-foreground transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:text-foreground group-focus-visible:translate-x-0.5 group-focus-visible:text-foreground"
                    aria-hidden
                />
            </div>
            <span className="sr-only">Members: {group.members_count ?? 0}</span>
        </Link>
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
                'mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-2xl border text-[11px] font-semibold tabular-nums transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] group-focus-visible:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none',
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

function TypePill({
    type,
    compact = false,
}: {
    type: GroupRow['type'];
    compact?: boolean;
}) {
    const style = TYPE_STYLES[type];

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-muted/35 px-2 py-1 text-[10px] font-medium capitalize',
                compact ? 'sm:hidden' : 'hidden sm:inline-flex',
                style.text,
            )}
        >
            <span
                className={cn('size-1.5 rounded-full', style.dot)}
                aria-hidden
            />
            {type.replace('_', ' ')}
        </span>
    );
}
