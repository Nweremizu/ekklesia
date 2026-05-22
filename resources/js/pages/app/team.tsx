/* eslint-disable react-hooks/set-state-in-effect */
import { Mail01Icon, MailAdd01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
    accept as acceptInvitation,
    resend as resendInvitation,
} from '@/actions/App/Http/Controllers/InvitationController';
import {
    deactivate as deactivateTeamUser,
    updateRole as updateTeamUserRole,
} from '@/actions/App/Http/Controllers/TeamController';
import { BulkInviteDrawer } from '@/components/team/bulk-invite-drawer';
import { PendingInvitationsSection } from '@/components/team/pending-invitations-section';
import { TeamMembersSection } from '@/components/team/team-members-section';
import { TeamOverview } from '@/components/team/team-overview';
import type {
    TeamPageProps as PageProps,
    TeamUser,
} from '@/components/team/types';
import { Button } from '@/components/ui/button';
import { useChurchLocalization } from '@/hooks/use-church-localization';
import AppLayout from '@/layouts/app-layout';

export default function TeamPage({
    users,
    pendingInvitations,
    roleOptions,
    defaultInviteRoleId,
    currentUserId,
    inviteMeta,
    can,
}: PageProps) {
    const [isInviteOpen, setIsInviteOpen] = useState(false);
    const [isInvitationsOpen, setIsInvitationsOpen] = useState(true);
    const [roleDraftByUserId, setRoleDraftByUserId] = useState<
        Record<string, string>
    >({});
    const localization = useChurchLocalization();

    useEffect(() => {
        setRoleDraftByUserId(
            users.reduce<Record<string, string>>((acc, user) => {
                acc[user.id] = user.role?.id ?? '';

                return acc;
            }, {}),
        );
    }, [users]);

    const saveRole = (user: TeamUser) => {
        const roleId = roleDraftByUserId[user.id] ?? '';

        if (!roleId) {
            toast.error('Select a role before saving.');

            return;
        }

        router.patch(
            updateTeamUserRole.url(user.id),
            { role_id: roleId },
            {
                preserveScroll: true,
                onSuccess: () => toast.success('Team role updated.'),
                onError: (errors) => {
                    const message =
                        errors.role_id ||
                        errors.user ||
                        'Unable to update role right now.';
                    toast.error(message);
                },
            },
        );
    };

    const deactivateUser = (user: TeamUser) => {
        if (
            !window.confirm(
                `Deactivate ${user.name}? They will no longer be able to sign in.`,
            )
        ) {
            return;
        }

        router.patch(
            deactivateTeamUser.url(user.id),
            {},
            {
                preserveScroll: true,
                onSuccess: () => toast.success('Team member deactivated.'),
                onError: (errors) => {
                    const message =
                        errors.user || 'Unable to deactivate this account.';
                    toast.error(message);
                },
            },
        );
    };

    const resendInvite = (invitationId: string) => {
        router.post(
            resendInvitation.url(invitationId),
            {},
            {
                preserveScroll: true,
                onSuccess: () => toast.success('Invitation resent.'),
                onError: (errors) => {
                    const message =
                        errors.invitation || 'Unable to resend invitation.';
                    toast.error(message);
                },
            },
        );
    };

    const copyInviteLink = async (token: string) => {
        if (typeof window === 'undefined') {
            return;
        }

        const path = acceptInvitation.url(token);
        const fullUrl = new URL(path, window.location.origin).toString();

        if (!navigator.clipboard?.writeText) {
            toast.error('Clipboard is not available in this browser.');

            return;
        }

        try {
            await navigator.clipboard.writeText(fullUrl);
            toast.success('Invite link copied.');
        } catch {
            toast.error('Could not copy the invite link.');
        }
    };

    const refreshPendingInvitations = () => {
        toast.success('Invitation batch processed.');
        setIsInvitationsOpen(true);

        router.reload({
            only: ['pendingInvitations'],
        });
    };

    return (
        <>
            <Head title="Team" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <header className="flex flex-wrap items-center justify-between gap-3 pb-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="min-w-0 space-y-0.5">
                            <h1 className="text-2xl font-semibold tracking-tight text-balance">
                                Team
                            </h1>
                            <p className="max-w-[59ch] text-sm text-muted-foreground">
                                Invite staff, assign roles, and manage access to
                                your workspace.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="hidden items-center gap-2 rounded-full border border-border/60 bg-background/80 px-3 py-1.5 text-xs text-muted-foreground md:inline-flex">
                            <HugeiconsIcon
                                icon={Mail01Icon}
                                className="size-4"
                                aria-hidden
                            />
                            {pendingInvitations.length} pending
                        </div>
                        {can.invite && (
                            <Button
                                type="button"
                                className="gap-2"
                                onClick={() => setIsInviteOpen(true)}
                            >
                                <HugeiconsIcon
                                    icon={MailAdd01Icon}
                                    className="size-5"
                                    aria-hidden
                                />
                                Invite team members
                            </Button>
                        )}
                    </div>
                </header>

                <TeamOverview
                    totalMembers={users.length}
                    activeMembers={
                        users.filter((user) => user.status === 'active').length
                    }
                    pendingInvitations={pendingInvitations.length}
                />

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(18rem,0.85fr)]">
                    <TeamMembersSection
                        users={users}
                        roleOptions={roleOptions}
                        roleDraftByUserId={roleDraftByUserId}
                        canUpdate={can.update}
                        canDeactivate={can.deactivate}
                        currentUserId={currentUserId}
                        localization={localization}
                        onRoleChange={(userId, roleId) =>
                            setRoleDraftByUserId((current) => ({
                                ...current,
                                [userId]: roleId,
                            }))
                        }
                        onSaveRole={saveRole}
                        onDeactivateUser={deactivateUser}
                    />

                    <PendingInvitationsSection
                        pendingInvitations={pendingInvitations}
                        isOpen={isInvitationsOpen}
                        canResend={can.resend}
                        localization={localization}
                        onOpenChange={setIsInvitationsOpen}
                        onResendInvite={resendInvite}
                        onCopyInviteLink={copyInviteLink}
                    />
                </div>
            </div>

            <BulkInviteDrawer
                open={isInviteOpen}
                roleOptions={roleOptions}
                defaultInviteRoleId={defaultInviteRoleId}
                inviteMeta={inviteMeta}
                onOpenChange={setIsInviteOpen}
                onInvitationsUpdated={refreshPendingInvitations}
            />
        </>
    );
}

TeamPage.layout = (page: React.ReactNode) => (
    <AppLayout breadcrumbs={[{ title: 'Team', href: '/team' }]}>
        {page}
    </AppLayout>
);
