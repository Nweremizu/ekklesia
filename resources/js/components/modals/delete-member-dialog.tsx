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
import type { MemberDetails } from '@/pages/app/members/sub-types';

interface DeleteMemberDialogProps {
    member: MemberDetails;
    isDeleteMemberDialogOpen: boolean;
    setIsDeleteMemberDialogOpen: (open: boolean) => void;
    confirmDeleteMember: () => void;
    confirmDeleteNote: () => void;
    pendingDeleteNoteId: string | null;
    setPendingDeleteNoteId: (id: string | null) => void;
}

export function DeleteMemberDialog({
    member,
    isDeleteMemberDialogOpen,
    setIsDeleteMemberDialogOpen,
    confirmDeleteMember,
    confirmDeleteNote,
    pendingDeleteNoteId,
    setPendingDeleteNoteId,
}: DeleteMemberDialogProps) {
    return (
        <>
            <AlertDialog
                open={pendingDeleteNoteId !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDeleteNoteId(null);
                    }
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete note</AlertDialogTitle>
                        <AlertDialogDescription>
                            This permanently removes the note and can&rsquo;t be
                            undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmDeleteNote}
                            className="text-destructive-foreground bg-destructive hover:bg-destructive/90"
                        >
                            Delete note
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog
                open={isDeleteMemberDialogOpen}
                onOpenChange={setIsDeleteMemberDialogOpen}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Delete {member.display_name}?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            This removes the profile from your directory. Linked
                            notes and activity are archived.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmDeleteMember}
                            className="text-destructive-foreground bg-destructive hover:bg-destructive/90"
                        >
                            Delete member
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
