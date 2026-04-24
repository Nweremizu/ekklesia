import { Delete01Icon, Edit01Icon, LockIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import { edit } from '@/actions/App/Http/Controllers/MemberController';
import { MemberAvatar } from '@/components/members/view/member-avatar';
import { ContactLine, Dot, Stat } from '@/components/members/view/section-row';
import { StatusBadge } from '@/components/members/view/status-badge';
import { Button } from '@/components/ui/button';
import { TYPE_LABEL } from '@/pages/app/members/show/constants';
import type { PageProps } from '@/pages/app/members/sub-types';

interface MemberHeaderProps {
    member: PageProps['member'];
    can: PageProps['can'];
    attendance: PageProps['attendance'];
    activity: PageProps['activity'];
    notesCount: number;
    memberSinceLabel: string;
    fullLocation: string | null;
    onDeleteClick: () => void;
}

export function MemberHeader({
    member,
    can,
    attendance,
    activity,
    notesCount,
    memberSinceLabel,
    fullLocation,
    onDeleteClick,
}: MemberHeaderProps) {
    return (
        <>
            <motion.header
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                className="mt-8 flex flex-col gap-6 md:mt-10 md:flex-row md:items-start md:justify-between md:gap-10"
            >
                <div className="flex min-w-0 flex-1 items-start gap-4 md:gap-5">
                    <MemberAvatar
                        member={member}
                        size="lg"
                        className="size-20 text-xl shadow-sm"
                    />
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                            <span
                                aria-hidden
                                className="size-1.5 rounded-full"
                                style={{ background: 'var(--chart-1)' }}
                            />
                            <p className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                                Member profile
                            </p>
                        </div>

                        <h1 className="mt-1.5 font-heading text-3xl font-semibold tracking-tight text-balance md:text-4xl">
                            {member.display_name}
                        </h1>

                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
                            <StatusBadge status={member.membership_status} />
                            {member.member_number && (
                                <>
                                    <Dot />
                                    <span className="tabular-nums">
                                        #{member.member_number}
                                    </span>
                                </>
                            )}
                            <Dot />
                            <span>
                                {TYPE_LABEL[member.membership_type] ??
                                    member.membership_type}
                            </span>
                            {member.joined_at && (
                                <>
                                    <Dot />
                                    <span>Joined {member.joined_at}</span>
                                </>
                            )}
                        </div>

                        <ContactLine
                            email={member.email}
                            phone={member.phone}
                            location={fullLocation}
                        />
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-1 md:flex-nowrap">
                    {(can.delete || can.delete_blocked_reason !== null) && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="gap-1.5 text-muted-foreground hover:text-destructive"
                            disabled={!can.delete}
                            onClick={onDeleteClick}
                        >
                            <HugeiconsIcon
                                icon={Delete01Icon}
                                className="size-4"
                                aria-hidden
                            />
                            Delete
                        </Button>
                    )}
                    {can.update && (
                        <Link href={edit(member.id)} prefetch>
                            <Button size="sm" className="gap-1.5">
                                <HugeiconsIcon
                                    icon={Edit01Icon}
                                    className="size-4"
                                    aria-hidden
                                />
                                Edit member
                            </Button>
                        </Link>
                    )}
                </div>
            </motion.header>

            {can.delete_blocked_reason && (
                <p className="mt-6 inline-flex items-start gap-2 text-sm text-amber-800 dark:text-amber-200">
                    <HugeiconsIcon
                        icon={LockIcon}
                        className="size-3.5 shrink-0"
                        aria-hidden
                    />
                    <span>{can.delete_blocked_reason}</span>
                </p>
            )}

            <div className="mt-12 grid grid-cols-2 divide-y divide-foreground/10 border-y border-foreground/10 md:grid-cols-4 md:divide-x md:divide-y-0">
                <Stat
                    primary
                    value={attendance.attended_count}
                    label="Services attended"
                />
                <Stat value={activity.groups.length} label="Active groups" />
                <Stat value={notesCount} label="Notes" />
                <Stat value={memberSinceLabel} label="Member for" />
            </div>
        </>
    );
}
