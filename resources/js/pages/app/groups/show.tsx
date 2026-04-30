import {
    ArrowLeft01Icon as ArrowLeft,
    Calendar01Icon as CalendarDays,
    CheckmarkCircle02Icon as CheckCircle,
    ChevronRight,
    Delete02Icon as Trash2,
    Edit03Icon as Edit3,
    Location01Icon as MapPin,
    SparklesIcon as Sparkles,
    UserAdd01Icon as UserPlus,
    UserGroupFreeIcons,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Head, Link, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import {
    destroy,
    detachMember,
    edit,
    index,
    show as showAction,
    updateMemberRole,
} from '@/actions/App/Http/Controllers/GroupController';
import {
    ROLE_OPTIONS,
    TYPE_OPTIONS,
    TYPE_STYLES,
} from '@/components/groups/constants';
import { GroupAvatar } from '@/components/groups/group-avatar';
import { AddMembersDialog } from '@/components/modals/add-members-modal';
import type { AddableMember } from '@/components/modals/add-members-modal';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import type {
    GroupChildRow,
    GroupMemberRow,
    GroupRole,
    GroupType,
} from '@/types';

interface GroupDetails {
    id: string;
    name: string;
    type: GroupType;
    description: string | null;
    is_active: boolean;
    meeting_day: string | null;
    meeting_time: string | null;
    meeting_location: string | null;
    leader: { id: string; display_name: string } | null;
    parent: { id: string; name: string } | null;
}

interface PageProps {
    group: GroupDetails;
    members: GroupMemberRow[];
    children: GroupChildRow[];
    addable_members: AddableMember[];
    settings: {
        group_max_members: number | null;
    };
    capacity: {
        max_members: number | null;
        current_members: number;
        remaining_slots: number | null;
    };
    can: {
        update: boolean;
        delete: boolean;
        manageMembers: boolean;
    };
}

const TYPE_LABEL = Object.fromEntries(
    TYPE_OPTIONS.map((option) => [option.value, option.label]),
) as Record<GroupType, string>;

const ROLE_LABEL = Object.fromEntries(
    ROLE_OPTIONS.map((option) => [option.value, option.label]),
) as Record<GroupRole, string>;

const ASSIGNABLE_ROLE_OPTIONS = ROLE_OPTIONS.filter(
    (option) => option.value !== 'leader',
);

export default function GroupShowPage({
    group,
    members,
    children,
    addable_members,
    settings,
    capacity,
    can,
}: PageProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [pendingRemoveId, setPendingRemoveId] = useState<string | null>(null);

    const typeStyle = TYPE_STYLES[group.type];
    const meetingTime = [group.meeting_day, group.meeting_time]
        .filter(Boolean)
        .join(' ');
    const hasMeeting = Boolean(meetingTime || group.meeting_location);
    const hasMemberLimit = settings.group_max_members !== null;
    const isAtCapacity = hasMemberLimit && capacity.remaining_slots === 0;

    const changeRole = (memberId: string, role: GroupRole) => {
        router.put(
            updateMemberRole.url([group.id, memberId]),
            { role },
            {
                preserveScroll: true,
                preserveState: true,
                only: ['members', 'group'],
                onSuccess: () => toast.success('Role updated.'),
                onError: () => toast.error('Could not update role.'),
            },
        );
    };

    const confirmRemove = () => {
        if (!pendingRemoveId) {
            return;
        }

        router.delete(detachMember.url([group.id, pendingRemoveId]), {
            preserveScroll: true,
            onSuccess: () => toast.success('Member removed from group.'),
            onError: () => toast.error('Could not remove member.'),
            onFinish: () => setPendingRemoveId(null),
        });
    };

    const confirmDelete = () => {
        router.delete(destroy.url(group.id), {
            preserveScroll: true,
            onFinish: () => setIsDeleteOpen(false),
        });
    };

    return (
        <>
            <Head title={`${group.name} - Group`} />

            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6 md:px-8 md:py-8">
                <Link
                    href={index()}
                    prefetch
                    className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                    <HugeiconsIcon
                        icon={ArrowLeft}
                        className="size-4"
                        aria-hidden
                    />
                    All groups
                </Link>

                <motion.section
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.34, ease: [0.23, 1, 0.32, 1] }}
                    className="relative mt-6 overflow-hidden rounded-[2rem] border border-border/60 bg-background/72 shadow-[0_18px_48px_-38px_color-mix(in_oklab,var(--foreground)_18%,transparent)] backdrop-blur-sm"
                >
                    <div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 opacity-80"
                        style={{
                            background: `linear-gradient(145deg, color-mix(in oklab, var(--chart-1) 10%, var(--primary) 5%) 0%, transparent 38%), linear-gradient(180deg, transparent 0%, color-mix(in oklab, var(--background) 84%, var(--chart-1) 4%) 100%)`,
                        }}
                    />
                    <div
                        aria-hidden
                        className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary/12 to-transparent"
                    />

                    <div className="relative grid gap-8 px-5 py-6 md:px-8 md:py-8 xl:grid-cols-[minmax(0,1fr)_19rem] xl:gap-10">
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div className="flex min-w-0 items-start gap-4 md:gap-5">
                                    <GroupAvatar
                                        name={group.name}
                                        type={group.type}
                                        size="lg"
                                        className="size-18 rounded-[1.4rem] text-lg shadow-sm"
                                    />
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <span className="inline-flex items-center gap-2 rounded-full bg-background/78 px-3 py-1 text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase ring-1 ring-foreground/8 backdrop-blur-sm">
                                                <span
                                                    aria-hidden
                                                    className={cn(
                                                        'size-1.5 rounded-full',
                                                        typeStyle.dot,
                                                    )}
                                                />
                                                {TYPE_LABEL[group.type]}
                                            </span>
                                            <StatusPill
                                                active={group.is_active}
                                            />
                                        </div>

                                        <h1 className="mt-3 max-w-[14ch] font-heading text-4xl font-semibold tracking-tight text-balance text-foreground md:text-[3.3rem] md:leading-none">
                                            {group.name}
                                        </h1>

                                        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground md:text-[15px]">
                                            {group.description ??
                                                'A structured ministry space for coordinating people, leadership, and meeting rhythms.'}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    {can.delete && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="gap-1.5 text-muted-foreground hover:text-destructive"
                                            onClick={() =>
                                                setIsDeleteOpen(true)
                                            }
                                        >
                                            <HugeiconsIcon
                                                icon={Trash2}
                                                className="size-4"
                                                aria-hidden
                                            />
                                            Delete
                                        </Button>
                                    )}
                                    {can.update && (
                                        <Link href={edit(group.id)} prefetch>
                                            <Button
                                                size="sm"
                                                className="gap-1.5 shadow-sm"
                                            >
                                                <HugeiconsIcon
                                                    icon={Edit3}
                                                    className="size-4"
                                                    aria-hidden
                                                />
                                                Edit group
                                            </Button>
                                        </Link>
                                    )}
                                </div>
                            </div>

                            <dl className="mt-8 grid gap-x-6 gap-y-4 border-t border-foreground/8 pt-5 sm:grid-cols-2 xl:grid-cols-4">
                                <HeroStat
                                    label="Members"
                                    value={members.length}
                                    hint={
                                        hasMemberLimit
                                            ? `${capacity.current_members}/${capacity.max_members} capacity`
                                            : 'No membership cap'
                                    }
                                    accent
                                />
                                <HeroStat
                                    label="Sub-groups"
                                    value={children.length}
                                    hint={
                                        children.length === 0
                                            ? 'No nested teams'
                                            : 'Nested under this group'
                                    }
                                />
                                <HeroStat
                                    label="Leader"
                                    value={
                                        group.leader?.display_name ??
                                        'Unassigned'
                                    }
                                    hint="Current group owner"
                                />
                                <HeroStat
                                    label="Meeting"
                                    value={meetingTime || 'Not set'}
                                    hint={
                                        group.meeting_location ??
                                        'Location not configured'
                                    }
                                />
                            </dl>
                        </div>

                        <aside className="self-start border-t border-foreground/8 pt-5 xl:border-t-0 xl:border-l xl:border-foreground/8 xl:pt-0 xl:pl-7">
                            <div className="space-y-6">
                                <SidebarBlock
                                    eyebrow="Structure"
                                    title="Directory summary"
                                    items={[
                                        {
                                            label: 'Parent group',
                                            value: group.parent ? (
                                                <Link
                                                    href={showAction(
                                                        group.parent.id,
                                                    )}
                                                    prefetch
                                                    className="underline-offset-2 hover:underline"
                                                >
                                                    {group.parent.name}
                                                </Link>
                                            ) : (
                                                'Top-level group'
                                            ),
                                        },
                                        {
                                            label: 'Capacity',
                                            value: hasMemberLimit
                                                ? `${capacity.current_members}/${capacity.max_members}`
                                                : 'Unlimited',
                                        },
                                        {
                                            label: 'Remaining slots',
                                            value:
                                                capacity.remaining_slots ===
                                                null
                                                    ? 'Open'
                                                    : capacity.remaining_slots.toString(),
                                        },
                                    ]}
                                />

                                <SidebarBlock
                                    eyebrow="Logistics"
                                    title="Meeting rhythm"
                                    items={[
                                        {
                                            label: 'Day and time',
                                            value:
                                                meetingTime || 'Not scheduled',
                                        },
                                        {
                                            label: 'Location',
                                            value:
                                                group.meeting_location ??
                                                'Location not set',
                                        },
                                        {
                                            label: 'Group type',
                                            value: TYPE_LABEL[group.type],
                                        },
                                    ]}
                                />
                            </div>
                        </aside>
                    </div>
                </motion.section>

                <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
                    <div className="min-w-0 space-y-8">
                        <StructuredSection
                            eyebrow="People"
                            title="Members"
                            helper="Manage people in the group and keep leadership roles clear."
                            action={
                                can.manageMembers ? (
                                    <Button
                                        size="sm"
                                        onClick={() => setIsAddOpen(true)}
                                        className="gap-1.5"
                                        disabled={isAtCapacity}
                                    >
                                        <HugeiconsIcon
                                            icon={UserPlus}
                                            className="size-3.5"
                                            aria-hidden
                                        />
                                        {isAtCapacity
                                            ? 'Group full'
                                            : 'Add members'}
                                    </Button>
                                ) : null
                            }
                        >
                            <div className="overflow-hidden rounded-[1.6rem] border border-border/55 bg-background/52 shadow-[0_16px_34px_-38px_color-mix(in_oklab,var(--foreground)_18%,transparent)]">
                                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                                    <p className="text-sm text-muted-foreground">
                                        {hasMemberLimit
                                            ? isAtCapacity
                                                ? `This group has reached the ${capacity.max_members} member limit.`
                                                : `${capacity.remaining_slots} slot${capacity.remaining_slots === 1 ? '' : 's'} available before reaching the ${capacity.max_members} member limit.`
                                            : 'This group can grow without a member limit.'}
                                    </p>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-muted/70 px-3 py-1 text-xs font-medium text-muted-foreground ring-1 ring-foreground/6">
                                        <HugeiconsIcon
                                            icon={UserGroupFreeIcons}
                                            className="size-3.5"
                                            aria-hidden
                                        />
                                        {members.length} member
                                        {members.length === 1 ? '' : 's'}
                                    </span>
                                </div>
                                <div className="mx-5 h-px bg-linear-to-r from-transparent via-foreground/10 to-transparent" />

                                {members.length === 0 ? (
                                    <EmptyMembers
                                        canAdd={can.manageMembers}
                                        onAdd={() => setIsAddOpen(true)}
                                    />
                                ) : (
                                    <ul className="divide-y divide-border/70 px-2 py-2">
                                        {members.map((member) => (
                                            <MemberRow
                                                key={member.id}
                                                member={member}
                                                groupLeaderId={
                                                    group.leader?.id ?? null
                                                }
                                                canManageMembers={
                                                    can.manageMembers
                                                }
                                                onChangeRole={changeRole}
                                                onRemove={setPendingRemoveId}
                                            />
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </StructuredSection>

                        <StructuredSection
                            eyebrow="Hierarchy"
                            title="Sub-groups"
                            helper="Nested teams and ministries structured under this group."
                        >
                            <div className="rounded-[1.6rem] border border-border/55 bg-background/52 p-3 shadow-[0_16px_34px_-38px_color-mix(in_oklab,var(--foreground)_18%,transparent)]">
                                {children.length === 0 ? (
                                    <EmptySubgroups />
                                ) : (
                                    <ul className="grid gap-2">
                                        {children.map((child) => {
                                            const childStyles = child.type
                                                ? (TYPE_STYLES[
                                                      child.type as GroupType
                                                  ] ?? TYPE_STYLES.other)
                                                : TYPE_STYLES.other;

                                            return (
                                                <li key={child.id}>
                                                    <Link
                                                        href={showAction(
                                                            child.id,
                                                        )}
                                                        prefetch
                                                        className="group/sub flex items-center gap-3 rounded-[1.2rem] border border-transparent px-4 py-3 transition-[transform,background-color,border-color] duration-200 hover:-translate-y-px hover:border-border/80 hover:bg-muted/35"
                                                    >
                                                        <span
                                                            className={cn(
                                                                'flex size-10 shrink-0 items-center justify-center rounded-2xl border bg-background text-[11px] font-semibold uppercase ring-1 ring-inset',
                                                                childStyles.bg,
                                                                childStyles.ring,
                                                                childStyles.text,
                                                            )}
                                                            aria-hidden
                                                        >
                                                            {child.name
                                                                .split(' ')
                                                                .slice(0, 2)
                                                                .map((part) =>
                                                                    part
                                                                        .charAt(
                                                                            0,
                                                                        )
                                                                        .toUpperCase(),
                                                                )
                                                                .join('') ||
                                                                '•'}
                                                        </span>
                                                        <span className="min-w-0 flex-1">
                                                            <span className="block truncate text-sm font-medium text-foreground">
                                                                {child.name}
                                                            </span>
                                                            <span className="mt-0.5 block text-xs text-muted-foreground capitalize">
                                                                {child.type
                                                                    ? child.type.replace(
                                                                          '_',
                                                                          ' ',
                                                                      )
                                                                    : 'Sub-group'}
                                                            </span>
                                                        </span>
                                                        <HugeiconsIcon
                                                            icon={ChevronRight}
                                                            className="size-4 text-muted-foreground/60 transition-all group-hover/sub:translate-x-0.5 group-hover/sub:text-foreground"
                                                            aria-hidden
                                                        />
                                                    </Link>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </div>
                        </StructuredSection>
                    </div>

                    <aside className="space-y-8">
                        <StructuredSection
                            eyebrow="Snapshot"
                            title="At a glance"
                            helper="Quick facts for staff reviewing the group."
                        >
                            <dl className="grid gap-3 border-t border-foreground/8 pt-4">
                                <FactLine
                                    label="Type"
                                    value={TYPE_LABEL[group.type]}
                                />
                                <FactLine
                                    label="Leader"
                                    value={
                                        group.leader?.display_name ??
                                        'Unassigned'
                                    }
                                />
                                <FactLine
                                    label="Parent"
                                    value={
                                        group.parent?.name ?? 'Top-level group'
                                    }
                                />
                                <FactLine
                                    label="Capacity"
                                    value={
                                        hasMemberLimit
                                            ? `${capacity.current_members}/${capacity.max_members}`
                                            : 'Unlimited'
                                    }
                                />
                                <FactLine
                                    label="Status"
                                    value={
                                        group.is_active ? 'Active' : 'Inactive'
                                    }
                                />
                            </dl>
                        </StructuredSection>

                        <StructuredSection
                            eyebrow="Operations"
                            title="Meeting details"
                            helper="Scheduling and location information staff can verify quickly."
                        >
                            <div className="grid gap-4 border-t border-foreground/8 pt-4">
                                <DetailLine
                                    icon={CalendarDays}
                                    label="Schedule"
                                    value={
                                        meetingTime || 'No meeting scheduled'
                                    }
                                />
                                <DetailLine
                                    icon={MapPin}
                                    label="Location"
                                    value={
                                        group.meeting_location ??
                                        'Location not set'
                                    }
                                />
                                <DetailLine
                                    icon={CheckCircle}
                                    label="Readiness"
                                    value={
                                        hasMeeting
                                            ? 'Meeting details configured'
                                            : 'Meeting details incomplete'
                                    }
                                    subdued={!hasMeeting}
                                />
                            </div>
                        </StructuredSection>
                    </aside>
                </div>
            </div>

            <AddMembersDialog
                open={isAddOpen}
                onOpenChange={setIsAddOpen}
                groupId={group.id}
                members={addable_members}
                maxMembers={capacity.max_members}
                currentMembers={capacity.current_members}
            />

            <AlertDialog
                open={pendingRemoveId !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingRemoveId(null);
                    }
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Remove member from group
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            The member stays in your directory, they just leave
                            this group. You can re-add them later.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmRemove}
                            className="text-destructive-foreground bg-destructive hover:bg-destructive/90"
                        >
                            Remove
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete group</AlertDialogTitle>
                        <AlertDialogDescription>
                            This permanently deletes {group.name} and removes
                            all member associations. Members themselves are not
                            affected.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmDelete}
                            className="text-destructive-foreground bg-destructive hover:bg-destructive/90"
                        >
                            Delete group
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}

GroupShowPage.layout = (page: ReactNode) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Groups', href: '/groups' },
            { title: 'Details', href: '#' },
        ]}
    >
        {page}
    </AppLayout>
);

function StructuredSection({
    eyebrow,
    title,
    helper,
    action,
    children,
}: {
    eyebrow: string;
    title: string;
    helper: string;
    action?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                        {eyebrow}
                    </p>
                    <h2 className="mt-1 font-heading text-2xl font-semibold tracking-tight text-foreground">
                        {title}
                    </h2>
                    <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
                        {helper}
                    </p>
                </div>
                {action}
            </div>
            {children}
        </section>
    );
}

function StatusPill({ active }: { active: boolean }) {
    return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-background/78 px-3 py-1 text-xs font-medium text-foreground ring-1 ring-foreground/8 backdrop-blur-sm">
            <span
                aria-hidden
                className={cn(
                    'size-1.5 rounded-full',
                    active ? 'bg-emerald-500' : 'bg-zinc-400',
                )}
            />
            {active ? 'Active' : 'Inactive'}
        </span>
    );
}

function HeroStat({
    label,
    value,
    hint,
    accent = false,
}: {
    label: string;
    value: string | number;
    hint: string;
    accent?: boolean;
}) {
    return (
        <div className="min-w-0">
            <dt className="text-[11px] font-medium tracking-[0.07em] text-muted-foreground uppercase">
                {label}
            </dt>
            <dd
                className={cn(
                    'mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground',
                    typeof value === 'number' && 'tabular-nums',
                    accent && typeof value === 'number' && 'text-chart-1',
                )}
            >
                {value}
            </dd>
            <p className="mt-1 max-w-[18ch] text-xs leading-5 text-muted-foreground">
                {hint}
            </p>
        </div>
    );
}

function SidebarBlock({
    eyebrow,
    title,
    items,
}: {
    eyebrow: string;
    title: string;
    items: Array<{ label: string; value: ReactNode }>;
}) {
    return (
        <section>
            <p className="text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                {eyebrow}
            </p>
            <h2 className="mt-1 font-heading text-lg font-semibold tracking-tight text-foreground">
                {title}
            </h2>
            <dl className="mt-4 grid gap-3 border-t border-foreground/8 pt-3">
                {items.map((item) => (
                    <div
                        key={item.label}
                        className="flex items-start justify-between gap-4"
                    >
                        <dt className="text-[11px] font-medium tracking-[0.05em] text-muted-foreground uppercase">
                            {item.label}
                        </dt>
                        <dd className="max-w-44 text-right text-sm font-medium text-foreground">
                            {item.value}
                        </dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}

function DetailLine({
    icon,
    label,
    value,
    subdued = false,
}: {
    icon: Parameters<typeof HugeiconsIcon>[0]['icon'];
    label: string;
    value: string;
    subdued?: boolean;
}) {
    return (
        <div className="flex items-start gap-3">
            <span
                className={cn(
                    'mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-2xl',
                    subdued
                        ? 'bg-muted text-muted-foreground'
                        : 'bg-primary/10 text-primary',
                )}
            >
                <HugeiconsIcon icon={icon} className="size-4" aria-hidden />
            </span>
            <div className="min-w-0 border-b border-foreground/8 pb-4 last:border-b-0">
                <p className="text-[11px] font-medium tracking-[0.05em] text-muted-foreground uppercase">
                    {label}
                </p>
                <p className="mt-1 text-sm leading-6 text-foreground">
                    {value}
                </p>
            </div>
        </div>
    );
}

function FactLine({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-start justify-between gap-4 border-b border-foreground/8 pb-3 last:border-b-0">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="max-w-52 text-right text-sm font-medium text-foreground">
                {value}
            </dd>
        </div>
    );
}

function EmptyMembers({
    canAdd,
    onAdd,
}: {
    canAdd: boolean;
    onAdd: () => void;
}) {
    return (
        <div className="flex flex-col items-start gap-4 px-5 py-8">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <HugeiconsIcon icon={Sparkles} className="size-4" aria-hidden />
            </span>
            <div>
                <p className="text-sm font-medium text-foreground">
                    No members yet
                </p>
                <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
                    {canAdd
                        ? 'Add the first members to start coordinating this group.'
                        : 'Members will appear here once they are added.'}
                </p>
            </div>
            {canAdd && (
                <Button size="sm" onClick={onAdd} className="gap-1.5">
                    <HugeiconsIcon
                        icon={UserPlus}
                        className="size-3.5"
                        aria-hidden
                    />
                    Add members
                </Button>
            )}
        </div>
    );
}

function EmptySubgroups() {
    return (
        <div className="flex flex-col items-start gap-4 px-4 py-8">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <HugeiconsIcon
                    icon={UserGroupFreeIcons}
                    className="size-4"
                    aria-hidden
                />
            </span>
            <div>
                <p className="text-sm font-medium text-foreground">
                    No sub-groups yet
                </p>
                <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
                    Nested teams and smaller ministries will appear here when
                    they are linked under this group.
                </p>
            </div>
        </div>
    );
}

function MemberRow({
    member,
    groupLeaderId,
    canManageMembers,
    onChangeRole,
    onRemove,
}: {
    member: GroupMemberRow;
    groupLeaderId: string | null;
    canManageMembers: boolean;
    onChangeRole: (memberId: string, role: GroupRole) => void;
    onRemove: (memberId: string) => void;
}) {
    const currentRole = (member.role as GroupRole | null) ?? 'member';
    const roleOptions =
        member.id === groupLeaderId || currentRole === 'leader'
            ? ROLE_OPTIONS
            : ASSIGNABLE_ROLE_OPTIONS;

    return (
        <li className="group/row flex flex-wrap items-center gap-3 rounded-2xl px-3 py-3 transition-colors hover:bg-muted/40">
            <div className="flex min-w-0 flex-1 items-center gap-3">
                <Avatar
                    name={member.display_name}
                    photoUrl={member.profile_photo_url}
                />
                <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                        {member.display_name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                        Joined {member.joined_at ?? '—'}
                    </p>
                </div>
            </div>

            {canManageMembers ? (
                <Select
                    disabled={member.id === groupLeaderId}
                    value={currentRole}
                    onValueChange={(value) =>
                        onChangeRole(member.id, value as GroupRole)
                    }
                >
                    <SelectTrigger className="h-9 w-38 rounded-full border-border/70 bg-background shadow-none hover:border-foreground/18">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {roleOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            ) : (
                <span className="rounded-full bg-muted/70 px-3 py-1 text-xs font-medium text-muted-foreground capitalize ring-1 ring-foreground/6">
                    {ROLE_LABEL[currentRole] ?? 'Member'}
                </span>
            )}

            {canManageMembers && (
                <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 rounded-full text-muted-foreground opacity-0 transition-[opacity,background-color,color] group-hover/row:opacity-100 hover:bg-destructive/8 hover:text-destructive focus-visible:opacity-100"
                    onClick={() => onRemove(member.id)}
                    aria-label={`Remove ${member.display_name}`}
                >
                    <HugeiconsIcon
                        icon={Trash2}
                        className="size-4"
                        aria-hidden
                    />
                </Button>
            )}
        </li>
    );
}

function Avatar({ name, photoUrl }: { name: string; photoUrl: string }) {
    const initials = name
        .split(' ')
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join('')
        .toUpperCase();

    if (photoUrl) {
        return (
            <img
                src={photoUrl}
                alt={name}
                className="size-10 rounded-2xl object-cover ring-1 ring-foreground/10 ring-inset"
            />
        );
    }

    return (
        <span className="flex size-10 items-center justify-center rounded-2xl bg-muted text-xs font-medium text-muted-foreground ring-1 ring-foreground/10 ring-inset">
            {initials || '?'}
        </span>
    );
}
