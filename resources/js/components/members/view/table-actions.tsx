import {
    Copy,
    MoreHorizontal,
    PencilEdit01Icon,
    Trash2,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import {
    destroy as destroyMember,
    edit as editMember,
} from '@/actions/App/Http/Controllers/MemberController';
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
import type { MemberRow } from '@/types';

interface Props {
    member: MemberRow;
}

export function MemberRowActions({ member }: Props) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const copyDetails = async () => {
        const lines = [
            member.full_name,
            member.phone ? `Phone: ${member.phone}` : null,
            member.email ? `Email:  ${member.email}` : null,
        ].filter(Boolean);
        const text = lines.join('\n');

        try {
            await navigator.clipboard.writeText(text);
            toast.success('Member details copied to clipboard');
        } catch {
            toast.error('Couldn’t access the clipboard');
        }
    };

    const onDelete = () => {
        setIsDeleting(true);
        router.delete(destroyMember.url(member.id), {
            preserveScroll: true,
            onFinish: () => setIsDeleting(false),
            onSuccess: () => setConfirmOpen(false),
            onError: () => toast.error('Could not delete this member'),
        });
    };

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger
                    aria-label={`Actions for ${member.display_name}`}
                    onClick={(e) => e.stopPropagation()}
                    className="group inline-flex size-8 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-[opacity,background-color,color] duration-150 group-hover:opacity-100 hover:bg-foreground/5 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none data-[state=open]:bg-foreground/5 data-[state=open]:text-foreground data-[state=open]:opacity-100"
                >
                    <HugeiconsIcon
                        icon={MoreHorizontal}
                        strokeWidth={2}
                        className="size-4 transition-transform duration-200 group-data-[state=open]:rotate-90"
                        aria-hidden
                    />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    align="end"
                    sideOffset={6}
                    className="min-w-48"
                    onClick={(e) => e.stopPropagation()}
                >
                    <DropdownMenuItem>
                        <Link
                            href={editMember(member.id)}
                            prefetch
                            className="flex items-center gap-1.5"
                        >
                            <HugeiconsIcon
                                icon={PencilEdit01Icon}
                                strokeWidth={2}
                                className="size-3.5"
                                aria-hidden
                            />
                            Edit member
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => void copyDetails()}>
                        <HugeiconsIcon
                            icon={Copy}
                            strokeWidth={2}
                            className="size-3.5"
                            aria-hidden
                        />
                        Copy member details
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        variant="destructive"
                        onSelect={(e) => {
                            e.preventDefault();
                            setConfirmOpen(true);
                        }}
                    >
                        <HugeiconsIcon
                            icon={Trash2}
                            strokeWidth={2}
                            className="size-3.5"
                            aria-hidden
                        />
                        Delete member
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Delete {member.display_name}?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            This removes the profile from your directory. Notes
                            and activity are archived and can&rsquo;t be
                            recovered from here.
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
                            {isDeleting ? 'Deleting…' : 'Delete'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
