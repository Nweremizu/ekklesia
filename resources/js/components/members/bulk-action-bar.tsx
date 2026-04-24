import { router } from '@inertiajs/react';
import { toast } from 'sonner';
import {
    bulkDestroy,
    exportMembers,
} from '@/actions/App/Http/Controllers/MemberController';
import { EntitySelectionActionBar } from '@/components/entities/selection-action-bar';

interface Props {
    selectedIds: string[];
    onClear: () => void;
}

export function BulkActionBar({ selectedIds, onClear }: Props) {
    return (
        <EntitySelectionActionBar
            selectedIds={selectedIds}
            singularLabel="member"
            pluralLabel="members"
            deleteDescription="This permanently removes the selected profiles. Members linked to a user account are skipped automatically."
            onClear={onClear}
            canExport
            canDelete
            onExport={() => {
                window.location.assign(
                    exportMembers.url({ query: { ids: selectedIds } }),
                );
            }}
            onDelete={() =>
                new Promise<void>((resolve, reject) => {
                    router.post(
                        bulkDestroy.url(),
                        { ids: selectedIds },
                        {
                            preserveScroll: true,
                            preserveState: false,
                            onSuccess: () => resolve(),
                            onError: () => {
                                toast.error(
                                    'Could not delete the selected members',
                                );
                                reject(new Error('Failed to delete members'));
                            },
                        },
                    );
                })
            }
        />
    );
}
