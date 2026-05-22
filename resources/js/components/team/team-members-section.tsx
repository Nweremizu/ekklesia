import { UserMinus01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { DashCard } from '@/components/dashboard/metric-card';
import { TeamStatusBadge } from '@/components/team/status-badge';
import type { RoleOption, TeamUser } from '@/components/team/types';
import { formatDateTime } from '@/components/team/utils';
import { Button } from '@/components/ui/button';
import {
    NativeSelect,
    NativeSelectOption,
} from '@/components/ui/native-select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import type { ChurchLocalization } from '@/lib/church-localization';

type TeamMembersSectionProps = {
    users: TeamUser[];
    roleOptions: RoleOption[];
    roleDraftByUserId: Record<string, string>;
    canUpdate: boolean;
    canDeactivate: boolean;
    currentUserId: string;
    localization: ChurchLocalization;
    onRoleChange: (userId: string, roleId: string) => void;
    onSaveRole: (user: TeamUser) => void;
    onDeactivateUser: (user: TeamUser) => void;
};

export function TeamMembersSection({
    users,
    roleOptions,
    roleDraftByUserId,
    canUpdate,
    canDeactivate,
    currentUserId,
    localization,
    onRoleChange,
    onSaveRole,
    onDeactivateUser,
}: TeamMembersSectionProps) {
    return (
        <DashCard
            index={3}
            containerClassName="h-full"
            headerChildren={
                <div className="flex flex-wrap items-center justify-between gap-3 p-1.5 px-2!">
                    <div className="flex items-center gap-3">
                        <div className="space-y-0.5">
                            <p className="text-sm font-semibold tracking-tight text-foreground capitalize">
                                Team roster
                            </p>
                        </div>
                    </div>

                    <p className="rounded-full border border-border/60 bg-background/80 px-3 py-1 text-xs text-muted-foreground">
                        {users.length} member{users.length === 1 ? '' : 's'}
                    </p>
                </div>
            }
            className="block overflow-hidden p-0"
        >
            <div className="overflow-x-auto px-1 md:px-1">
                <Table>
                    <TableHeader>
                        <TableRow className="hover:bg-transparent">
                            <TableHead>Name</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Last active</TableHead>
                            <TableHead className="text-right">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={5}
                                    className="h-28 text-center text-sm text-muted-foreground"
                                >
                                    No team members yet.
                                </TableCell>
                            </TableRow>
                        ) : (
                            users.map((user) => {
                                const draftRole =
                                    roleDraftByUserId[user.id] ?? '';
                                const hasRoleChange =
                                    draftRole !== (user.role?.id ?? '');
                                const isOwner = user.is_owner;
                                const canEditRole = canUpdate && !isOwner;
                                const isCurrentUser = user.id === currentUserId;
                                const canDeactivateUser =
                                    canDeactivate &&
                                    !isCurrentUser &&
                                    user.status !== 'disabled';

                                return (
                                    <TableRow key={user.id}>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="font-medium">
                                                    {user.name}
                                                </span>
                                                <span className="text-xs text-muted-foreground">
                                                    {user.email}
                                                </span>
                                            </div>
                                        </TableCell>

                                        <TableCell>
                                            {canEditRole ? (
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <NativeSelect
                                                        value={draftRole}
                                                        className="w-52"
                                                        onChange={(event) =>
                                                            onRoleChange(
                                                                user.id,
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                    >
                                                        <NativeSelectOption value="">
                                                            Select a role
                                                        </NativeSelectOption>
                                                        {roleOptions.map(
                                                            (role) => (
                                                                <NativeSelectOption
                                                                    key={
                                                                        role.id
                                                                    }
                                                                    value={
                                                                        role.id
                                                                    }
                                                                >
                                                                    {role.name}
                                                                </NativeSelectOption>
                                                            ),
                                                        )}
                                                    </NativeSelect>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        disabled={
                                                            !hasRoleChange
                                                        }
                                                        onClick={() =>
                                                            onSaveRole(user)
                                                        }
                                                    >
                                                        Save
                                                    </Button>
                                                </div>
                                            ) : (
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-sm text-muted-foreground">
                                                        {user.role?.name ??
                                                            'No role'}
                                                    </span>
                                                    {isOwner && (
                                                        <span className="text-xs text-muted-foreground">
                                                            Ownership can only
                                                            be transferred in
                                                            Settings.
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </TableCell>

                                        <TableCell>
                                            <TeamStatusBadge
                                                status={user.status}
                                            />
                                        </TableCell>

                                        <TableCell className="text-sm text-muted-foreground">
                                            {formatDateTime(
                                                user.last_active_at,
                                                localization,
                                            )}
                                        </TableCell>

                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                {canDeactivateUser ? (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="destructive"
                                                        className="gap-2"
                                                        onClick={() =>
                                                            onDeactivateUser(
                                                                user,
                                                            )
                                                        }
                                                    >
                                                        <HugeiconsIcon
                                                            icon={
                                                                UserMinus01Icon
                                                            }
                                                            className="size-4"
                                                            aria-hidden
                                                        />
                                                        Deactivate
                                                    </Button>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">
                                                        {isCurrentUser
                                                            ? 'Current user'
                                                            : '-'}
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>
        </DashCard>
    );
}
