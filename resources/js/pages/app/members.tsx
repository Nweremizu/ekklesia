import { Head, router } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
    bulkDestroy,
    exportMembers,
} from '@/actions/App/Http/Controllers/MemberController';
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
import { FilterMenu } from '@/components/members/filter-menu';
import {
    compact,
    FILTER_STORAGE_KEY,
    GENDER_OPTIONS,
    JOINED_PERIOD_LABELS,
    normalizeFilters,
    readStoredView,
    STATUS_OPTIONS,
    TYPE_OPTIONS,
    VIEW_MODES,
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

    const headerSegments = useMemo<EntityHeaderSegment[]>(() => {
        const active = pageStats.active;
        const visitors = pageStats.visitors;
        const others = Math.max(pageStats.total - active - visitors, 0);

        return [
            { key: 'active', label: 'Active', value: active, accent: true },
            { key: 'visitors', label: 'Visitors', value: visitors },
            { key: 'others', label: 'Others', value: others },
        ];
    }, [pageStats]);

    const headerMetrics = useMemo<EntityHeaderMetric[]>(() => {
        const percent = (value: number) =>
            pageStats.total > 0
                ? Math.round((value / pageStats.total) * 100)
                : 0;

        return [
            {
                key: 'active',
                label: 'Active',
                value: pageStats.active,
                helper: `${percent(pageStats.active)}% of total`,
            },
            {
                key: 'visitors',
                label: 'Visitors',
                value: pageStats.visitors,
                helper: `${percent(pageStats.visitors)}% of total`,
            },
            {
                key: 'new-this-month',
                label: 'New this month',
                value: pageStats.new_this_month,
                helper: newMembersThisMonthHelper(pageStats.new_this_month),
            },
        ];
    }, [pageStats]);

    const chips = useMemo(
        () => buildMemberFilterChips(filters, pageGroups, pageFamilies),
        [filters, pageGroups, pageFamilies],
    );

    return (
        <>
            <Head title="members" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <EntityPageHeader
                    title="Members"
                    description="People, visitors, and prospects in your church."
                    snapshotLabel="Directory snapshot"
                    total={pageStats.total}
                    totalLabel={`${pageStats.total === 1 ? 'person' : 'people'} in your directory`}
                    helperBadge={newMembersThisMonthHelper(
                        pageStats.new_this_month,
                    )}
                    segments={headerSegments}
                    metrics={headerMetrics}
                    canCreate={pageCan.create}
                    createLabel="Add member"
                    onAdd={() => setIsCreateMemberOpen(true)}
                    canExport={pageCan.export}
                    exportLabel="Export"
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
                    <EntityToolbar
                        searchPlaceholder="Search name, email, phone, number…"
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
                                groups={pageGroups}
                                families={pageFamilies}
                                onChange={updateFilters}
                                onClear={clearFilters}
                            />
                        }
                        viewControl={
                            <EntityViewSwitcher
                                layoutId="members-view-pill"
                                options={VIEW_MODES}
                                value={view}
                                onChange={setView}
                            />
                        }
                        animated
                    />
                    <EntityFilterChips
                        chips={chips}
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
                                <EntityEmptyState
                                    singularLabel="member"
                                    pluralLabel="members"
                                    createLabel="Add member"
                                    description="Add your first member to start building your church directory."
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

                <EntitySelectionActionBar
                    selectedIds={selectedIdsList}
                    singularLabel="member"
                    pluralLabel="members"
                    deleteDescription="This permanently removes the selected profiles. Members linked to a user account are skipped automatically."
                    onClear={clearSelection}
                    canExport
                    canDelete
                    onExport={() => {
                        window.location.assign(
                            exportMembers.url({
                                query: { ids: selectedIdsList },
                            }),
                        );
                    }}
                    onDelete={() =>
                        new Promise<void>((resolve, reject) => {
                            router.post(
                                bulkDestroy.url(),
                                { ids: selectedIdsList },
                                {
                                    preserveScroll: true,
                                    preserveState: false,
                                    onSuccess: () => resolve(),
                                    onError: () => {
                                        toast.error(
                                            'Could not delete the selected members',
                                        );
                                        reject(
                                            new Error(
                                                'Failed to delete members',
                                            ),
                                        );
                                    },
                                },
                            );
                        })
                    }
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

type MemberFilterChip = EntityFilterChip<keyof MembersFilters>;

function buildMemberFilterChips(
    filters: MembersFilters,
    groups: MembersPageProps['groups'],
    families: MembersPageProps['families'],
): MemberFilterChip[] {
    const chips: MemberFilterChip[] = [];
    const statusLabel = STATUS_OPTIONS.find(
        (o) => o.value === filters.status,
    )?.label;

    if (statusLabel) {
        chips.push({ key: 'status', label: 'Status', value: statusLabel });
    }

    const typeLabel = TYPE_OPTIONS.find((o) => o.value === filters.type)?.label;

    if (typeLabel) {
        chips.push({ key: 'type', label: 'Type', value: typeLabel });
    }

    const genderLabel = GENDER_OPTIONS.find(
        (o) => o.value === filters.gender,
    )?.label;

    if (genderLabel) {
        chips.push({ key: 'gender', label: 'Gender', value: genderLabel });
    }

    const groupName = groups.find(
        (group) => group.id === filters.group_id,
    )?.name;

    if (groupName) {
        chips.push({ key: 'group_id', label: 'Group', value: groupName });
    }

    const familyName = families.find(
        (family) => family.id === filters.family_id,
    )?.name;

    if (familyName) {
        chips.push({ key: 'family_id', label: 'Family', value: familyName });
    }

    const joinedValue = formatJoinedFilterValue(filters);

    if (joinedValue) {
        chips.push({
            key: 'joined_period',
            label: 'Date joined',
            value: joinedValue,
        });
    }

    return chips;
}

function formatJoinedFilterValue(filters: MembersFilters): string | null {
    if (!filters.joined_period) {
        return null;
    }

    if (filters.joined_period === 'custom') {
        if (filters.joined_from && filters.joined_to) {
            return `${formatMembersIsoDate(filters.joined_from)} - ${formatMembersIsoDate(filters.joined_to)}`;
        }

        if (filters.joined_from) {
            return `From ${formatMembersIsoDate(filters.joined_from)}`;
        }

        if (filters.joined_to) {
            return `Until ${formatMembersIsoDate(filters.joined_to)}`;
        }

        return null;
    }

    return JOINED_PERIOD_LABELS[filters.joined_period] ?? null;
}

function formatMembersIsoDate(value: string): string {
    const date = new Date(`${value}T00:00:00`);

    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
          });
}

function newMembersThisMonthHelper(count: number): string {
    if (count === 0) {
        return 'No one joined yet this month.';
    }

    const monthName = new Date().toLocaleString(undefined, { month: 'long' });

    return `Since ${monthName} 1`;
}
