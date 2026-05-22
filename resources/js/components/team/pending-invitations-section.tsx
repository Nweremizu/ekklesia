import {
    ArrowDown01Icon,
    ArrowReloadHorizontalIcon,
    Copy01Icon,
    // LinkSquare02Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { DashCard } from '@/components/dashboard/metric-card';
import type { PendingInvitation } from '@/components/team/types';
import { formatDateTime } from '@/components/team/utils';
import { Button } from '@/components/ui/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import type { ChurchLocalization } from '@/lib/church-localization';

type PendingInvitationsSectionProps = {
    pendingInvitations: PendingInvitation[];
    isOpen: boolean;
    canResend: boolean;
    localization: ChurchLocalization;
    onOpenChange: (open: boolean) => void;
    onResendInvite: (invitationId: string) => void;
    onCopyInviteLink: (token: string) => void;
};

export function PendingInvitationsSection({
    pendingInvitations,
    isOpen,
    canResend,
    localization,
    onOpenChange,
    onResendInvite,
    onCopyInviteLink,
}: PendingInvitationsSectionProps) {
    return (
        <Collapsible open={isOpen} onOpenChange={onOpenChange}>
            <DashCard
                index={4}
                containerClassName="h-full"
                headerChildren={
                    <div className="flex flex-wrap items-center justify-between gap-3 p-1.5 px-2!">
                        <div className="flex items-center gap-3">
                            <div className="space-y-0.5">
                                <p className="text-sm font-semibold tracking-tight text-foreground">
                                    Pending invitations
                                </p>
                            </div>
                        </div>

                        <CollapsibleTrigger className="inline-flex h-8 items-center justify-center gap-2 rounded-full border border-border/60 bg-background/80 px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                            <HugeiconsIcon
                                icon={ArrowDown01Icon}
                                className={`size-4 transition-transform duration-200 ${
                                    isOpen ? 'rotate-180' : 'rotate-0'
                                }`}
                                aria-hidden
                            />
                            {isOpen ? 'Collapse' : 'Expand'}
                        </CollapsibleTrigger>
                    </div>
                }
                className="block p-0"
            >
                <CollapsibleContent>
                    <div className="space-y-3 px-4 py-4 md:px-5">
                        {pendingInvitations.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                No pending invitations.
                            </p>
                        ) : (
                            pendingInvitations.map((invitation) => (
                                <article
                                    key={invitation.id}
                                    className="space-y-3 rounded-2xl border border-border/60 bg-background/80 p-4"
                                >
                                    <div className="space-y-1">
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium text-foreground">
                                                    {invitation.email}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {invitation.role?.name ??
                                                        'Default role'}
                                                </p>
                                            </div>

                                            <p className="text-xs text-muted-foreground">
                                                {formatDateTime(
                                                    invitation.expires_at,
                                                    localization,
                                                )}
                                            </p>
                                        </div>

                                        {invitation.note && (
                                            <p className="line-clamp-3 text-sm text-muted-foreground">
                                                {invitation.note}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between gap-3 border-t border-border/50 pt-3">
                                        <p className="text-xs text-muted-foreground">
                                            Invited by{' '}
                                            {invitation.inviter_name ??
                                                'Unknown'}
                                        </p>

                                        <div className="flex flex-wrap justify-end gap-2">
                                            {canResend && (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    className="gap-2"
                                                    onClick={() =>
                                                        onResendInvite(
                                                            invitation.id,
                                                        )
                                                    }
                                                >
                                                    <HugeiconsIcon
                                                        icon={
                                                            ArrowReloadHorizontalIcon
                                                        }
                                                        className="size-4"
                                                        aria-hidden
                                                    />
                                                    Resend
                                                </Button>
                                            )}
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                className="gap-2"
                                                onClick={() =>
                                                    onCopyInviteLink(
                                                        invitation.token,
                                                    )
                                                }
                                            >
                                                <HugeiconsIcon
                                                    icon={Copy01Icon}
                                                    className="size-4"
                                                    aria-hidden
                                                />
                                                Copy
                                            </Button>
                                        </div>
                                    </div>
                                </article>
                            ))
                        )}
                    </div>
                </CollapsibleContent>
            </DashCard>
        </Collapsible>
    );
}
