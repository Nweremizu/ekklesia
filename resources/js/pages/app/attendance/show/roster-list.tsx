import { HugeiconsIcon } from '@hugeicons/react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type {
    AttendanceMember,
    AttendanceRosterView,
    AttendanceStatusValue,
} from './types';
import {
    formatMembershipStatus,
    getMemberInitials,
    STATUS_META,
} from './utils';

interface RosterListProps {
    members: AttendanceMember[];
    statusMap: Record<string, AttendanceStatusValue | null>;
    groupNamesById: Record<string, string>;
    view: AttendanceRosterView;
    canMark: boolean;
    onStatusChange: (
        memberId: string,
        status: AttendanceStatusValue | null,
    ) => void;
}

export function AttendanceRosterList({
    members,
    statusMap,
    groupNamesById,
    view,
    canMark,
    onStatusChange,
}: RosterListProps) {
    if (members.length === 0) {
        return (
            <section className="py-16 text-center">
                <p className="font-heading text-xl font-semibold tracking-tight">
                    No members match these filters
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                    Try a different search term or remove one of the active
                    filters.
                </p>
            </section>
        );
    }

    if (view === 'card') {
        return (
            <section className="columns-1 gap-4 md:columns-2 xl:columns-3">
                {members.map((member) => (
                    <RosterCard
                        key={member.id}
                        member={member}
                        status={statusMap[member.id] ?? null}
                        groupNames={member.group_ids
                            .map((id) => groupNamesById[id])
                            .filter(Boolean)}
                        canMark={canMark}
                        onStatusChange={onStatusChange}
                    />
                ))}
            </section>
        );
    }

    return (
        <section>
            <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(16rem,0.9fr)_auto] items-center gap-6 border-b border-border/70 pb-3 text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase md:grid">
                <span>Member</span>
                <span>Family and groups</span>
                <span className="justify-self-end">Mark attendance</span>
            </div>

            <div className="divide-y divide-border/70">
                {members.map((member) => (
                    <RosterRow
                        key={member.id}
                        member={member}
                        status={statusMap[member.id] ?? null}
                        groupNames={member.group_ids
                            .map((id) => groupNamesById[id])
                            .filter(Boolean)}
                        canMark={canMark}
                        onStatusChange={onStatusChange}
                    />
                ))}
            </div>
        </section>
    );
}

function RosterRow({
    member,
    status,
    groupNames,
    canMark,
    onStatusChange,
}: {
    member: AttendanceMember;
    status: AttendanceStatusValue | null;
    groupNames: string[];
    canMark: boolean;
    onStatusChange: (
        memberId: string,
        status: AttendanceStatusValue | null,
    ) => void;
}) {
    return (
        <div className="grid gap-4 py-4 md:grid-cols-[minmax(0,1.3fr)_minmax(16rem,0.9fr)_auto] md:items-center md:gap-6">
            <div className="flex min-w-0 items-start gap-3">
                <Avatar
                    size="lg"
                    className={cn(
                        'size-10 rounded-full bg-muted ring-1 ring-foreground/5',
                        status !== null && 'ring-2 ring-primary/12',
                    )}
                >
                    {member.photo ? (
                        <AvatarImage src={member.photo} alt={member.name} />
                    ) : null}
                    <AvatarFallback className="font-medium text-muted-foreground">
                        {getMemberInitials(member.name)}
                    </AvatarFallback>
                </Avatar>

                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-[15px] font-medium tracking-tight text-foreground">
                            {member.name}
                        </p>
                        <Badge
                            variant="outline"
                            className="rounded-full px-2.5 py-0.5"
                        >
                            {formatMembershipStatus(member.membership_status)}
                        </Badge>
                        {status !== null && (
                            <Badge
                                variant="secondary"
                                className={cn(
                                    'rounded-full px-2.5',
                                    STATUS_META[status].textClassName,
                                )}
                            >
                                {STATUS_META[status].label}
                            </Badge>
                        )}
                    </div>

                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground md:hidden">
                        {member.phone ? <span>{member.phone}</span> : null}
                        {member.family_name ? (
                            <span>{member.family_name}</span>
                        ) : null}
                    </div>
                </div>
            </div>

            <div className="hidden min-w-0 flex-wrap items-center gap-2 text-sm text-muted-foreground md:flex">
                {member.family_name ? <span>{member.family_name}</span> : null}
                {groupNames.length > 0 ? (
                    <span className="truncate">
                        {groupNames.slice(0, 2).join(', ')}
                        {groupNames.length > 2
                            ? ` +${groupNames.length - 2}`
                            : ''}
                    </span>
                ) : null}
                {member.phone ? <span>{member.phone}</span> : null}
            </div>

            <div className="md:justify-self-end">
                <StatusControlGroup
                    memberId={member.id}
                    memberName={member.name}
                    status={status}
                    canMark={canMark}
                    onClear={() => onStatusChange(member.id, null)}
                    onPick={(nextStatus) =>
                        onStatusChange(member.id, nextStatus)
                    }
                />
            </div>
        </div>
    );
}

function RosterCard({
    member,
    status,
    groupNames,
    canMark,
    onStatusChange,
}: {
    member: AttendanceMember;
    status: AttendanceStatusValue | null;
    groupNames: string[];
    canMark: boolean;
    onStatusChange: (
        memberId: string,
        status: AttendanceStatusValue | null,
    ) => void;
}) {
    return (
        <article className="mb-4 break-inside-avoid rounded-[1.6rem] border border-border/70 bg-background/70 p-4 shadow-[0_18px_28px_-28px_color-mix(in_oklab,var(--foreground)_28%,transparent)]">
            <div className="flex items-start gap-3">
                <Avatar
                    size="lg"
                    className={cn(
                        'size-11 rounded-full bg-muted ring-1 ring-foreground/5',
                        status !== null && 'ring-2 ring-primary/12',
                    )}
                >
                    {member.photo ? (
                        <AvatarImage src={member.photo} alt={member.name} />
                    ) : null}
                    <AvatarFallback className="font-medium text-muted-foreground">
                        {getMemberInitials(member.name)}
                    </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-[15px] font-medium tracking-tight text-foreground">
                            {member.name}
                        </p>
                        <Badge
                            variant="outline"
                            className="rounded-full px-2.5 py-0.5"
                        >
                            {formatMembershipStatus(member.membership_status)}
                        </Badge>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-2 text-sm text-muted-foreground">
                        {member.family_name ? (
                            <span>{member.family_name}</span>
                        ) : null}
                        {member.phone ? <span>{member.phone}</span> : null}
                    </div>
                </div>
            </div>

            {groupNames.length > 0 && (
                <p className="mt-3 text-sm text-muted-foreground">
                    {groupNames.join(', ')}
                </p>
            )}

            <div className="mt-4">
                <StatusControlGroup
                    memberId={member.id}
                    memberName={member.name}
                    status={status}
                    canMark={canMark}
                    onClear={() => onStatusChange(member.id, null)}
                    onPick={(nextStatus) =>
                        onStatusChange(member.id, nextStatus)
                    }
                />
            </div>
        </article>
    );
}

function StatusControlGroup({
    memberId,
    memberName,
    status,
    canMark,
    onClear,
    onPick,
}: {
    memberId: string;
    memberName: string;
    status: AttendanceStatusValue | null;
    canMark: boolean;
    onClear: () => void;
    onPick: (value: AttendanceStatusValue) => void;
}) {
    return (
        <div className="inline-flex w-full flex-wrap items-center gap-1.5 rounded-full border border-border/70 bg-background/85 p-1 md:w-auto">
            <Button
                id={`attendance-clear-${memberId}`}
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={!canMark}
                onClick={onClear}
                className={cn(
                    'size-9 rounded-full text-muted-foreground',
                    status === null && 'bg-muted text-foreground',
                )}
                aria-label={`Clear attendance status for ${memberName}`}
            >
                <span className="text-lg leading-none">-</span>
            </Button>

            {(
                Object.entries(STATUS_META) as Array<
                    [
                        AttendanceStatusValue,
                        (typeof STATUS_META)[AttendanceStatusValue],
                    ]
                >
            ).map(([value, config]) => {
                return (
                    <Button
                        id={`attendance-status-${memberId}-${value}`}
                        key={value}
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={!canMark}
                        onClick={() => onPick(value)}
                        className={cn(
                            'size-9 rounded-full border border-transparent transition-colors',
                            status === value
                                ? config.activeClassName
                                : config.buttonClassName,
                        )}
                        aria-label={`${config.label} ${memberName}`}
                    >
                        <HugeiconsIcon
                            icon={config.icon}
                            className="size-[18px]"
                            aria-hidden
                        />
                    </Button>
                );
            })}
        </div>
    );
}
