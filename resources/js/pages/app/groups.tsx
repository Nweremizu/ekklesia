/* eslint-disable react-hooks/set-state-in-effect */
import { Head } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { GroupsBulkActionBar } from '@/components/groups/bulk-bar';
import { GroupsCardView } from '@/components/groups/card';
import { GroupsEmptyState } from '@/components/groups/empty-state';
import { FilterChips } from '@/components/groups/filter-chips';
import { GroupsListView } from '@/components/groups/list';
import { GroupsPageHeader } from '@/components/groups/page-header';
import { GroupsTableView } from '@/components/groups/table';
import { GroupsToolbar } from '@/components/groups/toolbar';
import {
    readStoredView,
    useDebouncedInertiaReload,
} from '@/components/groups/utils';
import { FILTER_STORAGE_KEY } from '@/components/members/utils';
import { CreateGroupModal } from '@/components/modals/create-group-modal';
import AppLayout from '@/layouts/app-layout';
import type { GroupsFilters, GroupsPageProps, ViewMode } from '@/types';
export default function GroupsPage({
    groups,
    filters: initialFilters,
    stats,
    parents,
    leaders,
    all_members,
    settings,
    can,
}: GroupsPageProps) {
    const [view, setView] = useState<ViewMode>(() => readStoredView());
    const [filters, setFilters] = useState<GroupsFilters>(initialFilters);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(
        () => new Set(),
    );

    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(FILTER_STORAGE_KEY, view);
        }
    }, [view]);

    useEffect(() => {
        setFilters(initialFilters);
    }, [initialFilters]);

    const hasActiveFilters = useMemo(
        () =>
            Object.values(filters).some(
                (v) => v !== undefined && v !== null && v !== '',
            ),
        [filters],
    );

    const pushFilters = useDebouncedInertiaReload();

    const updateFilters = (next: GroupsFilters) => {
        setFilters(next);
        pushFilters(next);
    };

    const clearFilters = () => updateFilters({});

    const removeFilter = (key: keyof GroupsFilters) =>
        updateFilters({ ...filters, [key]: undefined });

    // Drop selections that are no longer visible after filtering.
    useEffect(() => {
        setSelectedIds((prev) => {
            if (prev.size === 0) {
                return prev;
            }

            const visible = new Set(groups.map((g) => g.id));
            const next = new Set<string>();

            for (const id of prev) {
                if (visible.has(id)) {
                    next.add(id);
                }
            }

            return next.size === prev.size ? prev : next;
        });
    }, [groups]);

    const toggleOne = useCallback((id: string) => {
        setSelectedIds((prev) => {
            const next = new Set(prev);

            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }

            return next;
        });
    }, []);

    const toggleAll = useCallback(
        (checked: boolean) => {
            setSelectedIds(
                checked ? new Set(groups.map((g) => g.id)) : new Set(),
            );
        },
        [groups],
    );

    const clearSelection = useCallback(() => setSelectedIds(new Set()), []);
    const selectedIdsList = useMemo(
        () => Array.from(selectedIds),
        [selectedIds],
    );
    const visibleSelectedIds = view === 'table' ? selectedIdsList : [];

    return (
        <>
            <Head title="Groups" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <GroupsPageHeader
                    stats={stats}
                    canCreate={can.create}
                    onAdd={() => setIsCreateOpen(true)}
                />

                <div className="flex flex-col gap-3">
                    <GroupsToolbar
                        filters={filters}
                        parents={parents}
                        leaders={leaders}
                        view={view}
                        onViewChange={setView}
                        onFiltersChange={updateFilters}
                        onClearFilters={clearFilters}
                    />
                    <FilterChips
                        filters={filters}
                        parents={parents}
                        leaders={leaders}
                        onRemove={removeFilter}
                        onClearAll={clearFilters}
                    />
                </div>

                <div className="relative min-h-50">
                    <AnimatePresence mode="wait">
                        {groups.length === 0 ? (
                            <motion.div
                                key="empty"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                            >
                                <GroupsEmptyState
                                    hasFilters={hasActiveFilters}
                                    onClearFilters={clearFilters}
                                    canCreate={can.create}
                                    onAdd={() => setIsCreateOpen(true)}
                                />
                            </motion.div>
                        ) : (
                            <motion.div
                                key={view}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.2 }}
                            >
                                {view === 'table' && (
                                    <GroupsTableView
                                        groups={groups}
                                        selectedIds={selectedIds}
                                        onToggleOne={toggleOne}
                                        onToggleAll={toggleAll}
                                        canUpdate={can.update}
                                        canDelete={can.delete}
                                    />
                                )}
                                {view === 'list' && (
                                    <GroupsListView groups={groups} />
                                )}
                                {view === 'card' && (
                                    <GroupsCardView groups={groups} />
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <CreateGroupModal
                    open={isCreateOpen}
                    onOpenChange={setIsCreateOpen}
                    parents={parents}
                    leaders={all_members}
                    settings={settings}
                />

                <GroupsBulkActionBar
                    selectedIds={visibleSelectedIds}
                    onClear={clearSelection}
                    canExport={can.export}
                    canDelete={can.delete}
                />
            </div>
        </>
    );
}

GroupsPage.layout = (page: React.ReactNode) => (
    <AppLayout breadcrumbs={[{ title: 'Groups', href: '/groups' }]}>
        {page}
    </AppLayout>
);
