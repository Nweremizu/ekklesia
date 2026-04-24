import {
    ArrowRight01Icon,
    Call02Icon,
    Mail01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import { motion, useReducedMotion } from 'motion/react';
import { show } from '@/actions/App/Http/Controllers/MemberController';
import { EntityAnimatedList } from '@/components/entities/collection';
import { STATUS_OPTIONS } from '@/components/members/utils';
import type { MemberRow } from '@/types';
import { MemberAvatar } from './member-avatar';
import { StatusBadge } from './status-badge';

const STATUS_LABEL = Object.fromEntries(
    STATUS_OPTIONS.map((option) => [option.value, option.label]),
);

interface Props {
    members: MemberRow[];
}

export function MembersListView({ members }: Props) {
    return (
        <EntityAnimatedList
            items={members}
            getKey={(member) => member.id}
            renderItem={(member) => <MemberListItem member={member} />}
        />
    );
}

function MemberListItem({ member }: { member: MemberRow }) {
    const shouldReduceMotion = useReducedMotion();

    return (
        <Link
            href={show(member.id)}
            prefetch
            aria-label={`Open profile for ${member.display_name}`}
            className="group relative grid w-full grid-cols-[auto_1fr_auto] items-start gap-3 rounded-2xl border border-border/65 bg-card px-4 py-3.5 text-left transition-[transform,box-shadow,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px hover:border-foreground/15 hover:shadow-[0_16px_26px_-24px_color-mix(in_oklab,var(--muted)_65%,transparent)] focus-visible:ring-2 focus-visible:ring-primary/35 focus-visible:outline-none motion-reduce:transform-none motion-reduce:transition-none"
        >
            <MemberAvatar
                member={member}
                className="mt-0.5 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] group-focus-visible:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-2 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5 motion-reduce:transform-none motion-reduce:transition-none">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="max-w-[24ch] truncate text-[15px] font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
                        {member.display_name}
                    </span>
                    <StatusBadge
                        status={member.membership_status}
                        withDotOnly
                        className="sm:hidden"
                    />
                    <StatusBadge
                        status={member.membership_status}
                        className="hidden sm:inline-flex"
                    />
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                    {member.email && (
                        <span className="inline-flex min-w-0 items-center gap-1 rounded-md border border-border/70 bg-muted/35 px-1.5 py-0.5">
                            <HugeiconsIcon
                                icon={Mail01Icon}
                                className="size-3 shrink-0"
                                aria-hidden
                            />
                            <span className="truncate">{member.email}</span>
                        </span>
                    )}
                    {member.phone && (
                        <span className="inline-flex min-w-0 items-center gap-1 rounded-md border border-border/70 bg-muted/35 px-1.5 py-0.5">
                            <HugeiconsIcon
                                icon={Call02Icon}
                                className="size-3 shrink-0"
                                aria-hidden
                            />
                            <span className="truncate">{member.phone}</span>
                        </span>
                    )}
                    {member.member_number && (
                        <span className="rounded-md border border-border/70 bg-muted/35 px-1.5 py-0.5 font-mono tabular-nums">
                            {member.member_number}
                        </span>
                    )}
                    {(member.city || member.state) && (
                        <span className="truncate text-[11px] text-muted-foreground/90">
                            {[member.city, member.state]
                                .filter(Boolean)
                                .join(', ')}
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
                    View profile
                </motion.span>
                <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    className="size-4 text-muted-foreground transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:text-foreground group-focus-visible:translate-x-0.5 group-focus-visible:text-foreground"
                    aria-hidden
                />
            </div>
            <span className="sr-only">
                Status: {STATUS_LABEL[member.membership_status]}
            </span>
        </Link>
    );
}
