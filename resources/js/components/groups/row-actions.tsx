import {
    Copy,
    Delete01Icon,
    MoreHorizontal,
    Pen01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import {
    destroy as destroyGroup,
    edit as editGroup,
} from '@/actions/App/Http/Controllers/GroupController';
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
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { GroupRow } from '@/types';

interface Props {
    group: GroupRow;
    canUpdate: boolean;
    canDelete: boolean;
}

export function GroupRowActions({ group, canUpdate, canDelete }: Props) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const copyDetails = async () => {
        const lines = [
            group.name,
            `Type: ${group.type}`,
            `Members: ${group.members_count ?? 0}`,
            group.leader?.display_name
                ? `Leader: ${group.leader.display_name}`
                : null,
            group.meeting_day ? `Meeting day: ${group.meeting_day}` : null,
            group.meeting_time ? `Meeting time: ${group.meeting_time}` : null,
            group.meeting_location
                ? `Meeting location: ${group.meeting_location}`
                : null,
        ].filter(Boolean);

        try {
            await navigator.clipboard.writeText(lines.join('\n'));
            toast.success('Group details copied to clipboard');
        } catch {
            toast.error('Could not access the clipboard');
        }
    };

    const onDelete = () => {
        setIsDeleting(true);
        router.delete(destroyGroup.url(group.id), {
            preserveScroll: true,
            onFinish: () => setIsDeleting(false),
            onSuccess: () => setConfirmOpen(false),
            onError: () => toast.error('Could not delete this group'),
        });
    };

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger
                    aria-label={`Actions for ${group.name}`}
                    className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-[background-color,color] duration-150 hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none data-[state=open]:bg-foreground/5 data-[state=open]:text-foreground"
                >
                    <HugeiconsIcon
                        icon={MoreHorizontal}
                        className="size-4"
                        aria-hidden
                    />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    align="end"
                    sideOffset={6}
                    className="min-w-44"
                >
                    {canUpdate && (
                        <DropdownMenuItem>
                            <Link
                                href={editGroup(group.id)}
                                prefetch
                                className="flex items-center gap-2"
                            >
                                <HugeiconsIcon
                                    icon={Pen01Icon}
                                    className="size-3.5"
                                    aria-hidden
                                />
                                Edit group
                            </Link>
                        </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onSelect={() => void copyDetails()}>
                        <HugeiconsIcon
                            icon={Copy}
                            className="size-3.5"
                            aria-hidden
                        />
                        Copy group details
                    </DropdownMenuItem>
                    {canDelete && (
                        <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                variant="destructive"
                                onSelect={(e) => {
                                    e.preventDefault();
                                    setConfirmOpen(true);
                                }}
                            >
                                <HugeiconsIcon
                                    icon={Delete01Icon}
                                    className="size-3.5"
                                    aria-hidden
                                />
                                Delete group
                            </DropdownMenuItem>
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>

            <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Delete {group.name}?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            This removes the group and detaches related
                            memberships. The action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleting}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={onDelete}
                            disabled={isDeleting}
                            className="text-destructive-foreground bg-destructive hover:bg-destructive/90"
                        >
                            {isDeleting ? 'Deleting...' : 'Delete'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
