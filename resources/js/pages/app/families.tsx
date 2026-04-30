import { Head, router } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useMemo, useState } from 'react';
import { create, index } from '@/actions/App/Http/Controllers/FamilyController';
import { EntityEmptyState } from '@/components/entities/empty-state';
import { EntityFilterChips } from '@/components/entities/filter-chips';
import type { EntityFilterChip } from '@/components/entities/filter-chips';
import { EntityPageHeader } from '@/components/entities/page-header';
import { EntityToolbar } from '@/components/entities/toolbar';
import { FilterMenu } from '@/components/families/filter-menu';
import { FamilyPaginationControls } from '@/components/families/pagination-controls';
import { FamiliesTableView } from '@/components/families/table';
import {
    compact,
    normalizeFilters,
    SIZE_OPTIONS,
    STATUS_OPTIONS,
    useDebouncedInertiaReload,
} from '@/components/families/utils';
import AppLayout from '@/layouts/app-layout';
import type { FamiliesIndexPageProps, FamilyFilters } from '@/types/families';

export default function FamiliesPage({
    families,
    pagination,
    filters: initialFilters,
    stats,
    can,
}: FamiliesIndexPageProps) {
    const [filters, setFilters] = useState<FamilyFilters>(() =>
        normalizeFilters(initialFilters, pagination.per_page),
    );

    const hasActiveFilters = useMemo(() => {
        const nonPaginationFilters: FamilyFilters = { ...filters };
        delete nonPaginationFilters.per_page;

        return Object.values(nonPaginationFilters).some((value) =>
            Boolean(value),
        );
    }, [filters]);

    const pushFilters = useDebouncedInertiaReload();

    const updateFilters = (next: FamilyFilters) => {
        const normalized = normalizeFilters(next, pagination.per_page);
        setFilters(normalized);
        pushFilters(normalized);
    };

    const clearFilters = () =>
        updateFilters({ per_page: filters.per_page ?? pagination.per_page });

    const removeFilter = (key: keyof FamilyFilters) =>
        updateFilters({ ...filters, [key]: undefined });

    const goToPage = useCallback(
        (page: number) => {
            if (page < 1 || page > pagination.last_page) {
                return;
            }

            router.get(
                index.url(),
                {
                    ...compact(filters),
                    page: String(page),
                },
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                    only: ['families', 'stats', 'filters', 'pagination'],
                },
            );
        },
        [filters, pagination.last_page],
    );

    const headerSegments = useMemo(
        () => [
            {
                key: 'active',
                label: 'Active',
                value: stats.active,
                accent: true,
            },
            { key: 'incomplete', label: 'Incomplete', value: stats.incomplete },
            { key: 'archived', label: 'Archived', value: stats.archived },
        ],
        [stats],
    );

    const headerMetrics = useMemo(
        () => [
            {
                key: 'active',
                label: 'Active',
                value: stats.active,
                helper: 'Visible in active household views',
            },
            {
                key: 'incomplete',
                label: 'Incomplete',
                value: stats.incomplete,
                helper: 'Families missing head, contact, or members',
            },
            {
                key: 'archived',
                label: 'Archived',
                value: stats.archived,
                helper: 'Hidden from active operations',
            },
        ],
        [stats],
    );

    const chips = useMemo(() => buildFamilyFilterChips(filters), [filters]);

    return (
        <>
            <Head title="Families" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <EntityPageHeader
                    title="Families"
                    description="Manage households, family-level contact details, and linked members from one shared workspace."
                    snapshotLabel="Household snapshot"
                    total={stats.total}
                    totalLabel={`${stats.total === 1 ? 'family' : 'families'} in your directory`}
                    helperBadge={familiesFollowUpHelper(stats.incomplete)}
                    segments={headerSegments}
                    metrics={headerMetrics}
                    canCreate={can.create}
                    createLabel="Create family"
                    onAdd={() => router.visit(create.url())}
                />

                <div className="flex flex-col gap-3">
                    <EntityToolbar
                        searchPlaceholder="Search family, contact, address…"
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
                                onChange={updateFilters}
                                onClear={clearFilters}
                            />
                        }
                        viewControl={null}
                    />
                    <EntityFilterChips
                        chips={chips}
                        onRemove={removeFilter}
                        onClearAll={clearFilters}
                    />
                </div>

                <div className="relative min-h-50">
                    <AnimatePresence mode="wait">
                        {families.length === 0 ? (
                            <motion.div
                                key="empty"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                            >
                                <EntityEmptyState
                                    singularLabel="family"
                                    pluralLabel="families"
                                    createLabel="Create family"
                                    description="Create a family to start grouping members into households."
                                    hasFilters={hasActiveFilters}
                                    onClearFilters={clearFilters}
                                    canCreate={can.create}
                                    onAdd={() => router.visit(create.url())}
                                />
                            </motion.div>
                        ) : (
                            <motion.div
                                key="table"
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.2 }}
                            >
                                <FamiliesTableView families={families} />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {pagination.total > 0 && (
                    <FamilyPaginationControls
                        pagination={pagination}
                        perPage={filters.per_page ?? pagination.per_page}
                        onPerPageChange={(perPage) =>
                            updateFilters({ ...filters, per_page: perPage })
                        }
                        onPageChange={goToPage}
                    />
                )}
            </div>
        </>
    );
}

FamiliesPage.layout = (page: React.ReactNode) => (
    <AppLayout breadcrumbs={[{ title: 'Families', href: '/families' }]}>
        {page}
    </AppLayout>
);

type FamilyFilterChip = EntityFilterChip<keyof FamilyFilters>;

function buildFamilyFilterChips(filters: FamilyFilters): FamilyFilterChip[] {
    const chips: FamilyFilterChip[] = [];
    const statusLabel = STATUS_OPTIONS.find(
        (option) => option.value === filters.status,
    )?.label;

    if (statusLabel) {
        chips.push({ key: 'status', label: 'Status', value: statusLabel });
    }

    const sizeLabel = SIZE_OPTIONS.find(
        (option) => option.value === filters.size,
    )?.label;

    if (sizeLabel) {
        chips.push({ key: 'size', label: 'Family size', value: sizeLabel });
    }

    if (filters.state) {
        chips.push({ key: 'state', label: 'State', value: filters.state });
    }

    return chips;
}

function familiesFollowUpHelper(count: number): string {
    if (count === 0) {
        return 'All household records look healthy';
    }

    return `${count} ${count === 1 ? 'needs' : 'need'} follow-up`;
}
