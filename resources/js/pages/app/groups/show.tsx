import {
    ArrowLeft01Icon as ArrowLeft,
    Calendar01Icon as CalendarDays,
    ChevronRight,
    Delete02Icon as Trash2,
    Edit03Icon as Edit3,
    MapPinIcon as MapPin,
    SparklesIcon as Sparkles,
    UserAdd01Icon as UserPlus,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Head, Link, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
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
    TYPE_OPTIONS,
    ROLE_OPTIONS,
    TYPE_STYLES,
} from '@/components/groups/constants';
import { GroupAvatar } from '@/components/groups/group-avatar';
import { AddMembersDialog } from '@/components/modals/add-members-modal';
import type { AddableMember } from '@/components/modals/add-members-modal';
import {
    Fact,
    FactGrid,
    SectionRow,
    Stat,
} from '@/components/members/view/section-row';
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

    const meetingTime = [group.meeting_day, group.meeting_time]
        .filter(Boolean)
        .join(' ');
    const hasMemberLimit = settings.group_max_members !== null;
    const isAtCapacity = hasMemberLimit && capacity.remaining_slots === 0;

    return (
        <>
            <Head title={`${group.name} - Group`} />

            <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pt-6 pb-16 md:px-8 md:pt-8">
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

                <motion.header
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                    className="mt-8 flex flex-col gap-6 md:mt-10 md:flex-row md:items-start md:justify-between md:gap-10"
                >
                    <div className="flex min-w-0 flex-1 items-start gap-4 md:gap-5">
                        <GroupAvatar
                            name={group.name}
                            type={group.type}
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
                                    {TYPE_LABEL[group.type]}
                                </p>
                            </div>

                            <h1 className="mt-1.5 font-heading text-3xl font-semibold tracking-tight text-balance md:text-4xl">
                                {group.name}
                            </h1>

                            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
                                <span className="inline-flex items-center gap-1.5">
                                    <span
                                        className={
                                            group.is_active
                                                ? 'size-1.5 rounded-full bg-emerald-500'
                                                : 'size-1.5 rounded-full bg-zinc-400'
                                        }
                                        aria-hidden
                                    />
                                    {group.is_active ? 'Active' : 'Inactive'}
                                </span>

                                {group.leader?.display_name && (
                                    <>
                                        <span
                                            aria-hidden
                                            className="text-foreground/25"
                                        >
                                            ·
                                        </span>
                                        <span>
                                            Led by{' '}
                                            <span className="font-medium text-foreground">
                                                {group.leader.display_name}
                                            </span>
                                        </span>
                                    </>
                                )}

                                {meetingTime && (
                                    <>
                                        <span
                                            aria-hidden
                                            className="text-foreground/25"
                                        >
                                            ·
                                        </span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <HugeiconsIcon
                                                icon={CalendarDays}
                                                className="size-3.5 text-muted-foreground/60"
                                                aria-hidden
                                            />
                                            {meetingTime}
                                        </span>
                                    </>
                                )}

                                {group.meeting_location && (
                                    <>
                                        <span
                                            aria-hidden
                                            className="text-foreground/25"
                                        >
                                            ·
                                        </span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <HugeiconsIcon
                                                icon={MapPin}
                                                className="size-3.5 text-muted-foreground/60"
                                                aria-hidden
                                            />
                                            {group.meeting_location}
                                        </span>
                                    </>
                                )}

                                {group.parent && (
                                    <>
                                        <span
                                            aria-hidden
                                            className="text-foreground/25"
                                        >
                                            ·
                                        </span>
                                        <span>
                                            Part of{' '}
                                            <Link
                                                href={showAction(
                                                    group.parent.id,
                                                )}
                                                prefetch
                                                className="font-medium text-foreground underline-offset-2 hover:underline"
                                            >
                                                {group.parent.name}
                                            </Link>
                                        </span>
                                    </>
                                )}
                            </div>

                            {group.description && (
                                <p className="mt-4 max-w-prose text-sm leading-relaxed text-pretty text-muted-foreground md:text-base">
                                    {group.description}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1 md:flex-nowrap">
                        {can.delete && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="gap-1.5 text-muted-foreground hover:text-destructive"
                                onClick={() => setIsDeleteOpen(true)}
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
                                <Button size="sm" className="gap-1.5">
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
                </motion.header>

                <div className="mt-12 grid grid-cols-2 divide-y divide-foreground/10 border-y border-foreground/10 md:grid-cols-4 md:divide-x md:divide-y-0">
                    <Stat value={members.length} label="Members" primary />
                    <Stat value={children.length} label="Sub-groups" />
                    <Stat
                        value={group.is_active ? 'Active' : 'Inactive'}
                        label="Status"
                    />
                    <Stat
                        value={
                            hasMemberLimit
                                ? `${capacity.current_members}/${capacity.max_members}`
                                : 'Unlimited'
                        }
                        label="Capacity"
                    />
                </div>

                <SectionRow
                    label="Members"
                    helper="Current members and their roles in this group."
                >
                    <div className="space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-muted-foreground">
                                {hasMemberLimit
                                    ? isAtCapacity
                                        ? `This group has reached the ${capacity.max_members} member limit.`
                                        : `${capacity.remaining_slots} slot${capacity.remaining_slots === 1 ? '' : 's'} available before reaching the ${capacity.max_members} member limit.`
                                    : 'This group can grow without a member limit.'}
                            </p>

                            {can.manageMembers && (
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
                            )}
                        </div>

                        {members.length === 0 ? (
                            <EmptyMembers
                                canAdd={can.manageMembers}
                                onAdd={() => setIsAddOpen(true)}
                            />
                        ) : (
                            <ul className="divide-y divide-foreground/[0.07]">
                                {members.map((member) => (
                                    <li
                                        key={member.id}
                                        className="group/row flex flex-wrap items-center gap-3 py-3 transition-colors hover:bg-foreground/1.5"
                                    >
                                        <div className="flex min-w-0 flex-1 items-center gap-3">
                                            <Avatar
                                                name={member.display_name}
                                                photoUrl={
                                                    member.profile_photo_url
                                                }
                                            />
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium">
                                                    {member.display_name}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    Joined{' '}
                                                    {member.joined_at ?? '—'}
                                                </p>
                                            </div>
                                        </div>

                                        {can.manageMembers ? (
                                            <Select
                                                disabled={
                                                    member.id ===
                                                    group.leader?.id
                                                }
                                                value={
                                                    (member.role as GroupRole | null) ??
                                                    'member'
                                                }
                                                onValueChange={(value) =>
                                                    changeRole(
                                                        member.id,
                                                        value as GroupRole,
                                                    )
                                                }
                                            >
                                                <SelectTrigger className="h-8 w-36 border-transparent bg-transparent shadow-none hover:border-border">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {ROLE_OPTIONS.map(
                                                        (option) => (
                                                            <SelectItem
                                                                key={
                                                                    option.value
                                                                }
                                                                value={
                                                                    option.value
                                                                }
                                                            >
                                                                {option.label}
                                                            </SelectItem>
                                                        ),
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        ) : (
                                            <span className="text-xs text-muted-foreground capitalize">
                                                {ROLE_LABEL[
                                                    (member.role as GroupRole) ??
                                                        'member'
                                                ] ?? 'Member'}
                                            </span>
                                        )}

                                        {can.manageMembers && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="size-8 text-muted-foreground opacity-0 transition-opacity group-hover/row:opacity-100 hover:text-destructive focus-visible:opacity-100"
                                                onClick={() =>
                                                    setPendingRemoveId(
                                                        member.id,
                                                    )
                                                }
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
                                ))}
                            </ul>
                        )}
                    </div>
                </SectionRow>

                <SectionRow
                    label="Sub-groups"
                    helper="Nested groups that sit under this one."
                >
                    {children.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            This group has no nested sub-groups yet.
                        </p>
                    ) : (
                        <ul className="space-y-1">
                            {children.map((child) => {
                                const childStyles = child.type
                                    ? (TYPE_STYLES[child.type as GroupType] ??
                                      TYPE_STYLES.other)
                                    : TYPE_STYLES.other;

                                return (
                                    <li key={child.id}>
                                        <Link
                                            href={showAction(child.id)}
                                            prefetch
                                            className="group/sub -mx-2 flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-foreground/4"
                                        >
                                            <span
                                                className={`size-1.5 shrink-0 rounded-full ${childStyles.dot}`}
                                                aria-hidden
                                            />
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-sm font-medium">
                                                    {child.name}
                                                </span>
                                                {child.type && (
                                                    <span className="block text-xs text-muted-foreground capitalize">
                                                        {child.type.replace(
                                                            '_',
                                                            ' ',
                                                        )}
                                                    </span>
                                                )}
                                            </span>
                                            <HugeiconsIcon
                                                icon={ChevronRight}
                                                className="size-3.5 text-muted-foreground/60 transition-all group-hover/sub:translate-x-0.5 group-hover/sub:text-foreground"
                                                aria-hidden
                                            />
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </SectionRow>

                <SectionRow
                    label="At a glance"
                    helper="Key facts about this group at a glance."
                >
                    <FactGrid>
                        <Fact label="Type" value={TYPE_LABEL[group.type]} />
                        <Fact
                            label="Leader"
                            value={group.leader?.display_name ?? null}
                        />
                        <Fact
                            label="Parent"
                            value={group.parent ? group.parent.name : null}
                        />
                        <Fact
                            label="Members"
                            value={members.length.toString()}
                            mono
                        />
                    </FactGrid>
                </SectionRow>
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
                            The member stays in your directory — they just leave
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

function EmptyMembers({
    canAdd,
    onAdd,
}: {
    canAdd: boolean;
    onAdd: () => void;
}) {
    return (
        <div className="flex flex-col items-start gap-3 py-6">
            <span className="inline-flex size-9 items-center justify-center rounded-full bg-foreground/4 text-muted-foreground">
                <HugeiconsIcon icon={Sparkles} className="size-4" aria-hidden />
            </span>
            <div>
                <p className="text-sm font-medium">No members yet</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                    {canAdd
                        ? 'Add the first members to get this group moving.'
                        : 'Members will appear here once added.'}
                </p>
            </div>
            {canAdd && (
                <Button size="sm" onClick={onAdd} className="mt-1 gap-1.5">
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
                className="size-9 rounded-full object-cover ring-1 ring-foreground/10 ring-inset"
            />
        );
    }

    return (
        <span className="flex size-9 items-center justify-center rounded-full bg-foreground/5 text-xs font-medium text-muted-foreground ring-1 ring-foreground/10 ring-inset">
            {initials || '?'}
        </span>
    );
}
