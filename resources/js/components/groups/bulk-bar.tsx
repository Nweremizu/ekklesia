import { router } from '@inertiajs/react';
import { toast } from 'sonner';
import {
    bulkDestroy,
    exportGroups,
} from '@/actions/App/Http/Controllers/GroupController';
import { EntitySelectionActionBar } from '@/components/entities/selection-action-bar';

interface Props {
    selectedIds: string[];
    onClear: () => void;
    canExport: boolean;
    canDelete: boolean;
}

export function GroupsBulkActionBar({
    selectedIds,
    onClear,
    canExport,
    canDelete,
}: Props) {
    return (
        <EntitySelectionActionBar
            selectedIds={selectedIds}
            singularLabel="group"
            pluralLabel="groups"
            deleteDescription="This permanently removes the selected groups and their active group memberships."
            onClear={onClear}
            canExport={canExport}
            canDelete={canDelete}
            onExport={
                canExport
                    ? () => {
                          window.location.assign(
                              exportGroups.url({ query: { ids: selectedIds } }),
                          );
                      }
                    : undefined
            }
            onDelete={
                canDelete
                    ? () =>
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
                                              'Could not delete the selected groups',
                                          );
                                          reject(
                                              new Error(
                                                  'Failed to delete groups',
                                              ),
                                          );
                                      },
                                  },
                              );
                          })
                    : undefined
            }
        />
    );
}
