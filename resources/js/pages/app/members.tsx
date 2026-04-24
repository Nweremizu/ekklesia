import { Head, router } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { exportMembers } from '@/actions/App/Http/Controllers/MemberController';
import { BulkActionBar } from '@/components/members/bulk-action-bar';
import { MembersEmptyState } from '@/components/members/empty-state';
import { FilterChips } from '@/components/members/filter-chips';
import { MembersPageHeader } from '@/components/members/page-header';
import { MembersToolbar } from '@/components/members/toolbar';
import {
    compact,
    FILTER_STORAGE_KEY,
    normalizeFilters,
    readStoredView,
    useDebouncedInertiaReload,
} from '@/components/members/utils';
import { MembersCardView } from '@/components/members/view/card';
import { MembersListView } from '@/components/members/view/list';
import { MembersPaginationControls } from '@/components/members/view/pagination-controls';
import { MembersTableView } from '@/components/members/view/table';
import { CreateMemberModal } from '@/components/modals/create-member-modal';
import AppLayout from '@/layouts/app-layout';
import type { MembersFilters, MembersPageProps, ViewMode } from '@/types';

type MockMembersScenario = 'sample' | 'empty' | 'heavy' | 'pagination';

interface MockMembersData {
    members: MembersPageProps['members'];
    stats: MembersPageProps['stats'];
    groups: MembersPageProps['groups'];
    families: MembersPageProps['families'];
    filters: MembersPageProps['filters'];
    pagination: MembersPageProps['pagination'];
}

const MOCK_NAMES = [
    ['Aiden', 'Cole'],
    ['Sophia', 'Morgan'],
    ['Liam', 'Bennett'],
    ['Olivia', 'Reed'],
    ['Noah', 'Hayes'],
    ['Emma', 'Price'],
    ['Ethan', 'Parker'],
    ['Amelia', 'Ward'],
    ['Mason', 'Brooks'],
    ['Isla', 'Fisher'],
    ['Lucas', 'James'],
    ['Mia', 'Turner'],
] as const;

const MOCK_CITIES = ['Austin', 'Seattle', 'Nashville', 'Phoenix', 'Atlanta'];
const MOCK_STATES = ['TX', 'WA', 'TN', 'AZ', 'GA'];
const MOCK_STATUSES: MembersPageProps['members'][number]['membership_status'][] =
    [
        'active',
        'active',
        'active',
        'visitor',
        'prospect',
        'inactive',
        'transferred',
        'deceased',
    ];
const MOCK_TYPES: MembersPageProps['members'][number]['membership_type'][] = [
    'full',
    'associate',
    'guest',
    'child',
];
const MOCK_GENDERS: NonNullable<
    MembersPageProps['members'][number]['gender']
>[] = ['male', 'female', 'other'];

function resolveMockMembersScenario(): MockMembersScenario | null {
    if (!import.meta.env.DEV || typeof window === 'undefined') {
        return null;
    }

    const value = new URLSearchParams(window.location.search).get(
        'mockMembers',
    );

    if (!value) {
        return null;
    }

    if (value === '1' || value === 'sample') {
        return 'sample';
    }

    if (value === 'empty' || value === 'heavy' || value === 'pagination') {
        return value;
    }

    return null;
}

function resolveInitialMockPage(): number {
    if (typeof window === 'undefined') {
        return 1;
    }

    const value = Number(
        new URLSearchParams(window.location.search).get('mockPage') ?? '1',
    );

    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 1;
}

function toIsoDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function minusDays(days: number): string {
    const date = new Date();
    date.setDate(date.getDate() - days);

    return toIsoDate(date);
}

function buildMockMembers(count: number): MembersPageProps['members'] {
    const families = ['fam-1', 'fam-2', 'fam-3', 'fam-4', null] as const;

    return Array.from({ length: count }, (_, i) => {
        const [firstName, lastName] = MOCK_NAMES[i % MOCK_NAMES.length];

        return {
            id: `mock-member-${i + 1}`,
            member_number: `M-${String(1000 + i)}`,
            first_name: firstName,
            last_name: lastName,
            middle_name: null,
            display_name: `${firstName} ${lastName}`,
            full_name: `${firstName} ${lastName}`,
            gender: MOCK_GENDERS[i % MOCK_GENDERS.length],
            email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i + 1}@example.test`,
            phone: `+1 555 01${String(i + 10).padStart(2, '0')}`,
            city: MOCK_CITIES[i % MOCK_CITIES.length],
            state: MOCK_STATES[i % MOCK_STATES.length],
            membership_status: MOCK_STATUSES[i % MOCK_STATUSES.length],
            membership_type: MOCK_TYPES[i % MOCK_TYPES.length],
            joined_at: minusDays((i + 1) * 3),
            profile_photo_url: '',
            age: 18 + (i % 47),
            family_id: families[i % families.length],
        };
    });
}

function buildMockData(
    scenario: MockMembersScenario,
    perPage: number,
    currentPage: number,
): MockMembersData {
    const totalCount =
        scenario === 'heavy'
            ? 240
            : scenario === 'pagination'
              ? 87
              : scenario === 'empty'
                ? 0
                : 24;

    const allMembers = buildMockMembers(totalCount);
    const safePerPage = perPage > 0 ? perPage : 15;
    const lastPage = Math.max(1, Math.ceil(allMembers.length / safePerPage));
    const safePage = Math.min(Math.max(1, currentPage), lastPage);
    const fromIndex = (safePage - 1) * safePerPage;
    const pageMembers = allMembers.slice(fromIndex, fromIndex + safePerPage);
    const from = pageMembers.length === 0 ? null : fromIndex + 1;
    const to = pageMembers.length === 0 ? null : fromIndex + pageMembers.length;

    return {
        members: pageMembers,
        stats: {
            total: allMembers.length,
            active: allMembers.filter((m) => m.membership_status === 'active')
                .length,
            visitors: allMembers.filter(
                (m) => m.membership_status === 'visitor',
            ).length,
            new_this_month: Math.min(12, allMembers.length),
        },
        groups: [
            { id: 'group-1', name: 'Sunday Service' },
            { id: 'group-2', name: 'Youth Fellowship' },
            { id: 'group-3', name: 'Prayer Team' },
            { id: 'group-4', name: 'Choir Ministry' },
        ],
        families: [
            { id: 'fam-1', name: 'Cole Family' },
            { id: 'fam-2', name: 'Reed Family' },
            { id: 'fam-3', name: 'Bennett Family' },
            { id: 'fam-4', name: 'Turner Family' },
        ],
        filters: { per_page: safePerPage },
        pagination: {
            current_page: safePage,
            last_page: lastPage,
            per_page: safePerPage,
            total: allMembers.length,
            from,
            to,
        },
    };
}

export default function MembersPage({
    members,
    pagination,
    filters: initialFilters,
    stats,
    groups,
    families,
    settings,
    can,
}: MembersPageProps) {
    // eslint-disable-next-line react-hooks/use-memo
    const mockScenario = useMemo(resolveMockMembersScenario, []);
    const [mockPage, setMockPage] = useState<number>(() =>
        resolveInitialMockPage(),
    );

    const [view, setView] = useState<ViewMode>(() => readStoredView());
    const [isCreateMemberOpen, setIsCreateMemberOpen] = useState(false);

    const [filters, setFilters] = useState<MembersFilters>(() =>
        normalizeFilters(initialFilters),
    );
    const [selectedIds, setSelectedIds] = useState<Set<string>>(
        () => new Set(),
    );

    const currentPerPage = filters.per_page ?? pagination.per_page ?? 15;
    const mockData = useMemo(
        () =>
            mockScenario
                ? buildMockData(mockScenario, currentPerPage, mockPage)
                : null,
        [mockScenario, currentPerPage, mockPage],
    );

    const pageMembers = mockData?.members ?? members;
    const pageStats = mockData?.stats ?? stats;
    const pageGroups = mockData?.groups ?? groups;
    const pageFamilies = mockData?.families ?? families;
    const pageCan = mockData ? { create: false, export: false } : can;
    const pagePagination = mockData?.pagination ?? pagination;

    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(FILTER_STORAGE_KEY, view);
        }
    }, [view]);

    // Drop selections that are no longer visible after a filter/search reload.
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSelectedIds((prev) => {
            if (prev.size === 0) {
                return prev;
            }

            const visible = new Set(pageMembers.map((m) => m.id));
            const next = new Set<string>();

            for (const id of prev) {
                if (visible.has(id)) {
                    next.add(id);
                }
            }

            return next.size === prev.size ? prev : next;
        });
    }, [pageMembers]);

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
                checked ? new Set(pageMembers.map((m) => m.id)) : new Set(),
            );
        },
        [pageMembers],
    );

    const clearSelection = useCallback(() => {
        setSelectedIds(new Set());
    }, []);

    const selectedIdsList = useMemo(
        () => Array.from(selectedIds),
        [selectedIds],
    );

    const hasActiveFilters = useMemo(() => {
        const nonPaginationFilters: MembersFilters = { ...filters };
        delete nonPaginationFilters.per_page;

        return Object.values(nonPaginationFilters).some((value) =>
            Boolean(value),
        );
    }, [filters]);

    const pushFilters = useDebouncedInertiaReload();

    const updateFilters = (next: MembersFilters) => {
        const normalized = normalizeFilters(next, filters.per_page ?? 15);
        setFilters(normalized);

        if (mockData) {
            setMockPage(1);

            return;
        }

        pushFilters(normalized);
    };

    const clearFilters = () =>
        updateFilters({ per_page: filters.per_page ?? 15 });

    const removeFilter = (key: keyof MembersFilters) => {
        if (
            key === 'joined_period' ||
            key === 'joined_from' ||
            key === 'joined_to'
        ) {
            updateFilters({
                ...filters,
                joined_period: undefined,
                joined_from: undefined,
                joined_to: undefined,
            });

            return;
        }

        updateFilters({ ...filters, [key]: undefined });
    };

    const goToPage = useCallback(
        (page: number) => {
            if (page < 1 || page > pagePagination.last_page) {
                return;
            }

            if (mockData) {
                setMockPage(page);

                return;
            }

            router.get(
                window.location.pathname,
                {
                    ...compact(filters),
                    page: String(page),
                },
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                    only: ['members', 'stats', 'filters', 'pagination'],
                },
            );
        },
        [filters, mockData, pagePagination.last_page],
    );

    const handleExport = () => {
        if (mockData) {
            return;
        }

        window.location.assign(exportMembers.url({ query: compact(filters) }));
    };

    return (
        <>
            <Head title="members" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <MembersPageHeader
                    stats={pageStats}
                    canCreate={pageCan.create}
                    canExport={pageCan.export}
                    onAdd={() => setIsCreateMemberOpen(true)}
                    onExport={handleExport}
                />
                {mockData && (
                    <div className="rounded-lg border border-dashed border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
                        Mock preview mode is enabled. Try mockMembers=sample,
                        mockMembers=pagination, mockMembers=heavy, or
                        mockMembers=empty. Remove mockMembers from the URL to
                        restore live members data.
                    </div>
                )}
                <div className="flex flex-col gap-3">
                    <MembersToolbar
                        filters={filters}
                        groups={pageGroups}
                        families={pageFamilies}
                        view={view}
                        onViewChange={setView}
                        onFiltersChange={updateFilters}
                        onClearFilters={clearFilters}
                    />
                    <FilterChips
                        filters={filters}
                        groups={pageGroups}
                        families={pageFamilies}
                        onRemove={removeFilter}
                        onClearAll={clearFilters}
                    />
                </div>

                <div className="relative min-h-50">
                    <AnimatePresence mode="wait">
                        {pageMembers.length === 0 ? (
                            <motion.div
                                key="empty"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                            >
                                <MembersEmptyState
                                    hasFilters={hasActiveFilters}
                                    onClearFilters={clearFilters}
                                    canCreate={pageCan.create}
                                    onAdd={() => setIsCreateMemberOpen(true)}
                                />
                            </motion.div>
                        ) : (
                            <motion.div
                                key={view}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.2 }}
                                className="flex-1"
                            >
                                {view === 'table' && (
                                    <MembersTableView
                                        members={pageMembers}
                                        selectedIds={selectedIds}
                                        onToggleOne={toggleOne}
                                        onToggleAll={toggleAll}
                                    />
                                )}
                                {view === 'list' && (
                                    <MembersListView members={pageMembers} />
                                )}

                                {view === 'card' && (
                                    <MembersCardView members={pageMembers} />
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {pagePagination.total > 0 && (
                    <MembersPaginationControls
                        pagination={pagePagination}
                        perPage={filters.per_page ?? pagePagination.per_page}
                        onPerPageChange={(perPage) =>
                            updateFilters({ ...filters, per_page: perPage })
                        }
                        onPageChange={goToPage}
                    />
                )}

                <CreateMemberModal
                    open={isCreateMemberOpen}
                    onOpenChange={setIsCreateMemberOpen}
                    families={families}
                    settings={settings}
                />

                <BulkActionBar
                    selectedIds={selectedIdsList}
                    onClear={clearSelection}
                />
            </div>
        </>
    );
}

MembersPage.layout = (page: React.ReactNode) => (
    <AppLayout breadcrumbs={[{ title: 'Members', href: '/members' }]}>
        {page}
    </AppLayout>
);
