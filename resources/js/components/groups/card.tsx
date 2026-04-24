import {
    ArrowRight01Icon,
    UserGroupFreeIcons,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import { show } from '@/actions/App/Http/Controllers/GroupController';
import { EntityAnimatedGrid } from '@/components/entities/collection';
import { cn } from '@/lib/utils';
import type { GroupRow } from '@/types/groups';
import { TYPE_STYLES } from './constants';

interface Props {
    groups: GroupRow[];
}

export function GroupsCardView({ groups }: Props) {
    return (
        <EntityAnimatedGrid
            items={groups}
            getKey={(group) => group.id}
            renderItem={(group) => <GroupCard group={group} />}
        />
    );
}

function GroupCard({ group }: { group: GroupRow }) {
    return (
        <div className="group rounded-2xl bg-card ring-1 ring-foreground/6 transition-[transform,box-shadow,ring-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ring-inset hover:shadow-[0_14px_30px_-24px_color-mix(in_oklab,var(--foreground)_35%,transparent)] hover:ring-foreground/12">
            <Link
                href={show(group.id)}
                prefetch
                aria-label={`Open group profile for ${group.name}`}
                className="relative flex h-full flex-col gap-3 px-4 py-4 text-left focus-visible:ring-2 focus-visible:ring-primary/35 focus-visible:outline-none"
            >
                <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    style={{
                        background:
                            'linear-gradient(155deg, color-mix(in oklab, var(--primary) 8%, transparent) 0%, transparent 42%)',
                    }}
                />

                <div className="relative flex items-start justify-between gap-3">
                    <GroupMark name={group.name} type={group.type} />
                    <TypePill type={group.type} />
                </div>

                <div className="relative flex min-w-0 flex-col gap-1.5">
                    <span className="truncate text-[15px] font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
                        {group.name}
                    </span>
                    <div className="flex min-h-4 items-center gap-2 text-[11px] text-muted-foreground">
                        {group.members_count !== undefined && (
                            <span className="font-mono tabular-nums">
                                {group.members_count}
                            </span>
                        )}
                        {group.leader?.display_name && (
                            <>
                                <span aria-hidden>•</span>
                                <span className="truncate">
                                    Led by {group.leader.display_name}
                                </span>
                            </>
                        )}
                    </div>
                </div>

                <div className="relative mt-auto grid gap-1.5 text-[11px] text-muted-foreground">
                    {group.parent?.name && (
                        <span className="inline-flex min-w-0 items-center gap-1.5 rounded-md bg-muted/45 px-2 py-1">
                            <span
                                className="size-1.5 rounded-full bg-primary/60"
                                aria-hidden
                            />
                            <span className="truncate">
                                {group.parent.name}
                            </span>
                        </span>
                    )}
                    {group.meeting_day || group.meeting_time ? (
                        <span className="inline-flex min-w-0 items-center gap-1.5 rounded-md bg-muted/45 px-2 py-1">
                            <span
                                className="size-1.5 rounded-full bg-foreground/35"
                                aria-hidden
                            />
                            <span className="truncate">
                                {[group.meeting_day, group.meeting_time]
                                    .filter(Boolean)
                                    .join(' ') || 'No meeting set'}
                            </span>
                        </span>
                    ) : null}
                </div>

                <div className="relative mt-1 inline-flex items-center gap-1 self-start text-[11px] font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                    <span>{group.members_count ?? 0} members</span>
                    <HugeiconsIcon
                        icon={ArrowRight01Icon}
                        className="size-3.5 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
                        aria-hidden
                    />
                </div>
            </Link>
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
                'flex size-12 shrink-0 items-center justify-center rounded-2xl border text-[11px] font-semibold tabular-nums transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]',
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

    return (
        <span
            className={cn(
                'shrink-0 rounded-md border px-2 py-1 text-[10px] font-medium capitalize',
                style.bg,
                style.ring,
                style.text,
            )}
        >
            {type.replace('_', ' ')}
        </span>
    );
}
