import { Head, router } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import { markBulk } from '@/actions/App/Http/Controllers/AttendanceController';
import AppLayout from '@/layouts/app-layout';
import { AttendanceRosterFilters } from './show/roster-filters';
import { AttendanceRosterList } from './show/roster-list';
import { AttendanceServiceHeader } from './show/service-header';
import type {
    AttendanceRosterView,
    AttendanceShowPageProps,
    AttendanceSummary,
    AttendanceStatusValue,
    MemberStatusFilter,
} from './show/types';
import { buildAttendanceSummary } from './show/utils';

const VIEW_STORAGE_KEY = 'attendance-roster-view';

const EMPTY_SUMMARY: AttendanceSummary = {
    total: 0,
    marked: 0,
    attending: 0,
    unmarked: 0,
};

function readStoredView(): AttendanceRosterView {
    if (typeof window === 'undefined') {
        return 'list';
    }

    const value = window.localStorage.getItem(
        VIEW_STORAGE_KEY,
    ) as AttendanceRosterView | null;

    return value === 'card' ? 'card' : 'list';
}

export default function AttendanceShowPage({
    service,
    members,
    attendances,
    groups,
    families,
    settings,
    can,
}: AttendanceShowPageProps) {
    const isRosterLoading = members === undefined;

    const baselineStatusMap = useMemo(
        () =>
            members && attendances
                ? (Object.fromEntries(
                      members.map((member) => [
                          member.id,
                          attendances[member.id]?.status ?? null,
                      ]),
                  ) as Record<string, AttendanceStatusValue | null>)
                : ({} as Record<string, AttendanceStatusValue | null>),
        [attendances, members],
    );

    const [statusMap, setStatusMap] = useState(baselineStatusMap);
    const [query, setQuery] = useState('');
    const [familyId, setFamilyId] = useState('all');
    const [groupId, setGroupId] = useState('all');
    const [statusFilter, setStatusFilter] = useState<MemberStatusFilter>('all');
    const [isSaving, setIsSaving] = useState(false);
    const [view, setView] = useState<AttendanceRosterView>(() =>
        readStoredView(),
    );

    // Sync statusMap when deferred roster arrives.
    useEffect(() => {
        setStatusMap(baselineStatusMap);
    }, [baselineStatusMap]);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }

        window.localStorage.setItem(VIEW_STORAGE_KEY, view);
    }, [view]);

    const pendingChanges = useMemo(
        () =>
            (members ?? []).reduce((count, member) => {
                const current = statusMap[member.id] ?? null;
                const original = baselineStatusMap[member.id] ?? null;

                return current === original ? count : count + 1;
            }, 0),
        [baselineStatusMap, members, statusMap],
    );

    const summary = useMemo(
        () =>
            members
                ? buildAttendanceSummary(members, statusMap)
                : EMPTY_SUMMARY,
        [members, statusMap],
    );

    const groupNamesById = useMemo(
        () =>
            Object.fromEntries(
                (groups ?? []).map((group) => [group.id, group.name]),
            ),
        [groups],
    );

    const filteredMembers = useMemo(() => {
        if (!members) return [];

        const normalizedQuery = query.trim().toLowerCase();

        return members.filter((member) => {
            const recordStatus = statusMap[member.id] ?? null;
            const matchesQuery =
                normalizedQuery.length === 0 ||
                member.name.toLowerCase().includes(normalizedQuery) ||
                member.phone?.toLowerCase().includes(normalizedQuery) ||
                member.family_name?.toLowerCase().includes(normalizedQuery);

            const matchesFamily =
                familyId === 'all' || member.family_id === familyId;
            const matchesGroup =
                groupId === 'all' || member.group_ids.includes(groupId);
            const matchesStatus =
                statusFilter === 'all'
                    ? true
                    : statusFilter === 'unmarked'
                      ? recordStatus === null
                      : recordStatus === statusFilter;

            return (
                matchesQuery && matchesFamily && matchesGroup && matchesStatus
            );
        });
    }, [familyId, groupId, members, query, statusFilter, statusMap]);

    const handleSave = () => {
        if (!members) return;

        const changedRecords = members
            .filter(
                (member) =>
                    (statusMap[member.id] ?? null) !==
                    (baselineStatusMap[member.id] ?? null),
            )
            .map((member) => ({
                member_id: member.id,
                status: statusMap[member.id] ?? null,
            }));

        if (changedRecords.length === 0 || isSaving) {
            return;
        }

        setIsSaving(true);

        router.post(
            markBulk.url(service.id),
            { records: changedRecords },
            {
                preserveScroll: true,
                onFinish: () => setIsSaving(false),
            },
        );
    };

    const handleReset = () => {
        setStatusMap(baselineStatusMap);
    };

    const clearFilters = () => {
        setQuery('');
        setFamilyId('all');
        setGroupId('all');
        setStatusFilter('all');
    };

    return (
        <>
            <Head title={`${service.name} attendance`} />

            <main className="mx-auto flex w-full max-w-352 flex-1 flex-col gap-5 px-4 pt-6 pb-16 md:px-6 md:pt-8">
                <AttendanceServiceHeader
                    service={service}
                    localization={settings.localization}
                    captureMode={settings.services.attendance_capture_mode}
                    summary={summary}
                    pendingChanges={pendingChanges}
                    canMark={can.mark && !isRosterLoading}
                    canOverrideLock={can.override_lock}
                    processing={isSaving}
                    onSave={handleSave}
                    onReset={handleReset}
                />

                {isRosterLoading ? (
                    <RosterSkeleton />
                ) : (
                    <>
                        <AttendanceRosterFilters
                            query={query}
                            familyId={familyId}
                            groupId={groupId}
                            status={statusFilter}
                            families={families ?? []}
                            groups={groups ?? []}
                            resultCount={filteredMembers.length}
                            view={view}
                            onQueryChange={setQuery}
                            onFamilyChange={setFamilyId}
                            onGroupChange={setGroupId}
                            onStatusChange={setStatusFilter}
                            onViewChange={setView}
                            onClear={clearFilters}
                        />

                        <AttendanceRosterList
                            members={filteredMembers}
                            statusMap={statusMap}
                            groupNamesById={groupNamesById}
                            view={view}
                            canMark={can.mark}
                            onStatusChange={(memberId, nextStatus) =>
                                setStatusMap((current) => ({
                                    ...current,
                                    [memberId]: nextStatus,
                                }))
                            }
                        />
                    </>
                )}
            </main>
        </>
    );
}

function RosterSkeleton() {
    return (
        <div className="animate-pulse space-y-3" aria-label="Loading roster…">
            <div className="h-10 w-full rounded-xl bg-muted/60" />
            {Array.from({ length: 8 }).map((_, i) => (
                <div
                    key={i}
                    className="flex items-center gap-4 border-b border-border/50 py-4"
                >
                    <div className="size-10 shrink-0 rounded-full bg-muted/60" />
                    <div className="flex-1 space-y-2">
                        <div className="h-3.5 w-40 rounded bg-muted/60" />
                        <div className="h-3 w-24 rounded bg-muted/40" />
                    </div>
                    <div className="h-9 w-48 rounded-full bg-muted/60" />
                </div>
            ))}
        </div>
    );
}

AttendanceShowPage.layout = (page: React.ReactNode) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Attendance', href: '/attendance' },
            { title: 'Details', href: '#' },
        ]}
    >
        {page}
    </AppLayout>
);
