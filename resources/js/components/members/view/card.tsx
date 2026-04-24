import {
    ArrowRight01Icon,
    Call02Icon,
    Mail01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import { show } from '@/actions/App/Http/Controllers/MemberController';
import { EntityAnimatedGrid } from '@/components/entities/collection';
import type { MemberRow } from '@/types';
import { MemberAvatar } from './member-avatar';
import { StatusBadge } from './status-badge';

interface Props {
    members: MemberRow[];
}

export function MembersCardView({ members }: Props) {
    return (
        <EntityAnimatedGrid
            items={members}
            getKey={(member) => member.id}
            renderItem={(member) => <MemberCard member={member} />}
        />
    );
}

function MemberCard({ member }: { member: MemberRow }) {
    return (
        <div className="group rounded-2xl bg-card ring-1 ring-foreground/6 transition-[transform,box-shadow,ring-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ring-inset hover:shadow-[0_14px_30px_-24px_color-mix(in_oklab,var(--foreground)_35%,transparent)] hover:ring-foreground/12">
            <Link
                href={show(member.id)}
                prefetch
                aria-label={`Open profile for ${member.display_name}`}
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
                    <MemberAvatar
                        member={member}
                        size="md"
                        className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    />
                    <StatusBadge
                        status={member.membership_status}
                        className="shrink-0 text-[10px]"
                    />
                </div>

                <div className="relative flex min-w-0 flex-col gap-1.5">
                    <span className="truncate text-[15px] font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
                        {member.display_name}
                    </span>

                    <div className="flex min-h-4 items-center gap-2 text-[11px] text-muted-foreground">
                        {member.member_number ? (
                            <span className="font-mono tabular-nums">
                                {member.member_number}
                            </span>
                        ) : (
                            <span className="font-medium">
                                No member number
                            </span>
                        )}
                        {(member.city || member.state) && (
                            <>
                                <span aria-hidden>•</span>
                                <span className="truncate">
                                    {[member.city, member.state]
                                        .filter(Boolean)
                                        .join(', ')}
                                </span>
                            </>
                        )}
                    </div>
                </div>

                <div className="relative mt-auto grid gap-1.5 text-[11px] text-muted-foreground">
                    {member.email && (
                        <span className="inline-flex min-w-0 items-center gap-1.5 rounded-md bg-muted/45 px-2 py-1">
                            <HugeiconsIcon
                                icon={Mail01Icon}
                                className="size-3 shrink-0"
                                aria-hidden
                            />
                            <span className="truncate">{member.email}</span>
                        </span>
                    )}
                    {member.phone && (
                        <span className="inline-flex min-w-0 items-center gap-1.5 rounded-md bg-muted/45 px-2 py-1">
                            <HugeiconsIcon
                                icon={Call02Icon}
                                className="size-3 shrink-0"
                                aria-hidden
                            />
                            <span className="truncate">{member.phone}</span>
                        </span>
                    )}
                </div>

                <div className="relative mt-1 inline-flex items-center gap-1 self-start text-[11px] font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                    <span>Open profile</span>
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
