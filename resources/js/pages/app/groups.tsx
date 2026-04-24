/* eslint-disable react-hooks/set-state-in-effect */
import { Head, router } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
    bulkDestroy,
    exportGroups,
} from '@/actions/App/Http/Controllers/GroupController';
import { EntityEmptyState } from '@/components/entities/empty-state';
import { EntityFilterChips } from '@/components/entities/filter-chips';
import type { EntityFilterChip } from '@/components/entities/filter-chips';
import { EntityPageHeader } from '@/components/entities/page-header';
import type {
    EntityHeaderMetric,
    EntityHeaderSegment,
} from '@/components/entities/page-header';
import { EntitySelectionActionBar } from '@/components/entities/selection-action-bar';
import { EntityToolbar } from '@/components/entities/toolbar';
import { EntityViewSwitcher } from '@/components/entities/view-switcher';
import { GroupsCardView } from '@/components/groups/card';
import { TYPE_OPTIONS, VIEW_MODES } from '@/components/groups/constants';
import { FilterMenu } from '@/components/groups/filter-menu';
import { GroupsListView } from '@/components/groups/list';
import { GroupsTableView } from '@/components/groups/table';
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
    const headerSegments = useMemo<EntityHeaderSegment[]>(() => {
        const entries = Object.entries(stats.by_type ?? {}) as Array<
            [NonNullable<GroupsFilters['type']>, number]
        >;
        entries.sort((a, b) => b[1] - a[1]);

        const top = entries.slice(0, 3).map(([type, value], index) => ({
            key: type,
            label:
                TYPE_OPTIONS.find((option) => option.value === type)?.label ??
                type,
            value,
            accent: index === 0,
        }));
        const rest = entries
            .slice(3)
            .reduce((sum, [, value]) => sum + value, 0);

        return rest > 0
            ? [...top, { key: 'other-types', label: 'Other', value: rest }]
            : top;
    }, [stats.by_type]);
    const headerMetrics = useMemo<EntityHeaderMetric[]>(() => {
        const percent = (value: number) =>
            stats.total > 0 ? Math.round((value / stats.total) * 100) : 0;

        return [
            {
                key: 'active',
                label: 'Active',
                value: stats.active,
                helper: `${percent(stats.active)}% running`,
            },
            {
                key: 'paused',
                label: 'Paused',
                value: stats.inactive,
                helper:
                    stats.inactive === 0
                        ? 'Everything is running.'
                        : `${percent(stats.inactive)}% paused`,
            },
            {
                key: 'new-this-month',
                label: 'New this month',
                value: stats.new_this_month,
                helper: newGroupsThisMonthHelper(stats.new_this_month),
            },
        ];
    }, [stats]);
    const chips = useMemo(
        () => buildGroupFilterChips(filters, parents, leaders),
        [filters, parents, leaders],
    );

    return (
        <>
            <Head title="Groups" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <EntityPageHeader
                    title="Groups"
                    description="Ministries, small groups, and teams in your church."
                    snapshotLabel="Group snapshot"
                    total={stats.total}
                    totalLabel={`${stats.total === 1 ? 'group' : 'groups'} in your directory`}
                    helperBadge={newGroupsThisMonthHelper(stats.new_this_month)}
                    segments={headerSegments}
                    metrics={headerMetrics}
                    canCreate={can.create}
                    createLabel="Add group"
                    onAdd={() => setIsCreateOpen(true)}
                />

                <div className="flex flex-col gap-3">
                    <EntityToolbar
                        searchPlaceholder="Search group name or description…"
                        searchValue={filters.search ?? ''}
                        onSearchChange={(value) =>
                            updateFilters({
                                ...filters,
                                search: value || undefined,
                            })
                        }
                        filterControl={
                            <FilterMenu
                                filters={filters}
                                parents={parents}
                                leaders={leaders}
                                onChange={updateFilters}
                                onClear={clearFilters}
                            />
                        }
                        viewControl={
                            <EntityViewSwitcher
                                layoutId="groups-view-pill"
                                options={VIEW_MODES}
                                value={view}
                                onChange={setView}
                            />
                        }
                    />
                    <EntityFilterChips
                        chips={chips}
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
                                <EntityEmptyState
                                    singularLabel="group"
                                    pluralLabel="groups"
                                    createLabel="Add group"
                                    description="Add your first ministry, small group, or team to start organising people in your church."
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

                <EntitySelectionActionBar
                    selectedIds={visibleSelectedIds}
                    singularLabel="group"
                    pluralLabel="groups"
                    deleteDescription="This permanently removes the selected groups and their active group memberships."
                    onClear={clearSelection}
                    canExport={can.export}
                    canDelete={can.delete}
                    onExport={
                        can.export
                            ? () => {
                                  window.location.assign(
                                      exportGroups.url({
                                          query: { ids: visibleSelectedIds },
                                      }),
                                  );
                              }
                            : undefined
                    }
                    onDelete={
                        can.delete
                            ? () =>
                                  new Promise<void>((resolve, reject) => {
                                      router.post(
                                          bulkDestroy.url(),
                                          { ids: visibleSelectedIds },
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
            </div>
        </>
    );
}

GroupsPage.layout = (page: React.ReactNode) => (
    <AppLayout breadcrumbs={[{ title: 'Groups', href: '/groups' }]}>
        {page}
    </AppLayout>
);

type GroupFilterChip = EntityFilterChip<keyof GroupsFilters>;

function buildGroupFilterChips(
    filters: GroupsFilters,
    parents: GroupsPageProps['parents'],
    leaders: GroupsPageProps['leaders'],
): GroupFilterChip[] {
    const chips: GroupFilterChip[] = [];
    const typeLabel = TYPE_OPTIONS.find(
        (option) => option.value === filters.type,
    )?.label;

    if (typeLabel) {
        chips.push({ key: 'type', label: 'Type', value: typeLabel });
    }

    if (filters.is_active !== undefined && filters.is_active !== null) {
        chips.push({
            key: 'is_active',
            label: 'Status',
            value: filters.is_active ? 'Active' : 'Inactive',
        });
    }

    const parentName = parents.find(
        (parent) => parent.id === filters.parent_group_id,
    )?.name;

    if (parentName) {
        chips.push({
            key: 'parent_group_id',
            label: 'Parent',
            value: parentName,
        });
    }

    const leaderName = leaders.find(
        (leader) => leader.id === filters.leader_id,
    )?.display_name;

    if (leaderName) {
        chips.push({
            key: 'leader_id',
            label: 'Leader',
            value: leaderName,
        });
    }

    return chips;
}

function newGroupsThisMonthHelper(count: number): string {
    if (count === 0) {
        return 'Nothing new this month.';
    }

    const monthName = new Date().toLocaleString(undefined, { month: 'long' });

    return `Since ${monthName} 1`;
}
