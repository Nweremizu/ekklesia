import { Head } from '@inertiajs/react';
import {
    differenceInCalendarDays,
    startOfMonth,
    subDays,
    subMonths,
} from 'date-fns';
import { useMemo, useState } from 'react';
import { AttendanceFilters } from '@/components/attendance/attendance-filters';
import { AttendanceServiceList } from '@/components/attendance/attendance-service-list';
import { CreateServiceModal } from '@/components/attendance/create-service-modal';
import type {
    AttendancePageProps,
    AttendanceSummary,
    ServiceWindow,
} from '@/components/attendance/types';
import { EntityPageHeader } from '@/components/entities/page-header';
import type {
    EntityHeaderMetric,
    EntityHeaderSegment,
} from '@/components/entities/page-header';
import AppLayout from '@/layouts/app-layout';
import {
    formatChurchDate,
    nowInChurchTimezone,
} from '@/lib/church-localization';

export default function AttendancePage({
    services,
    settings,
    can,
}: AttendancePageProps) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [windowFilter, setWindowFilter] = useState<ServiceWindow>('all');
    const localization = settings.localization;

    const orderedServices = useMemo(
        () =>
            [...services].sort(
                (a, b) =>
                    new Date(b.service_date).getTime() -
                    new Date(a.service_date).getTime(),
            ),
        [services],
    );

    const summary = useMemo<AttendanceSummary>(() => {
        const totalServices = orderedServices.length;
        const maxPresent = orderedServices.reduce(
            (max, service) => Math.max(max, service.present_count),
            0,
        );
        const latestService = orderedServices[0] ?? null;
        const now = nowInChurchTimezone(localization);
        const monthStart = startOfMonth(now);
        const previousMonthStart = startOfMonth(subMonths(now, 1));

        const servicesThisMonth = orderedServices.filter((service) => {
            const serviceDate = new Date(service.service_date);

            return serviceDate >= monthStart;
        }).length;

        const servicesLastMonth = orderedServices.filter((service) => {
            const serviceDate = new Date(service.service_date);

            return (
                serviceDate >= previousMonthStart && serviceDate < monthStart
            );
        }).length;

        const attendanceCounts = orderedServices
            .map((service) => service.present_count)
            .sort((a, b) => a - b);
        const highIndex = Math.floor((attendanceCounts.length - 1) * 0.75);
        const highAttendanceCutoff = attendanceCounts[highIndex] ?? 0;

        return {
            totalServices,
            maxPresent,
            latestService,
            highAttendanceCutoff,
            servicesThisMonth,
            servicesLastMonth,
        };
    }, [localization, orderedServices]);

    const headerSegments = useMemo<EntityHeaderSegment[]>(() => {
        const segments: EntityHeaderSegment[] = [
            {
                key: 'this-month',
                label: 'This month',
                value: summary.servicesThisMonth,
                accent: true,
            },
            {
                key: 'last-month',
                label: 'Last month',
                value: summary.servicesLastMonth,
            },
        ];

        if (summary.highAttendanceCutoff > 0) {
            segments.push({
                key: 'high-turnout',
                label: 'High turnout',
                value: summary.highAttendanceCutoff,
            });
        }

        return segments;
    }, [
        summary.highAttendanceCutoff,
        summary.servicesLastMonth,
        summary.servicesThisMonth,
    ]);

    const headerMetrics = useMemo<EntityHeaderMetric[]>(() => {
        const daysSinceLatest = summary.latestService
            ? Math.max(
                  0,
                  differenceInCalendarDays(
                      nowInChurchTimezone(localization),
                      new Date(summary.latestService.service_date),
                  ),
              )
            : 0;
        const latestServiceMetricHelper = summary.latestService
            ? formatChurchDate(summary.latestService.service_date, localization)
            : 'Not set';

        return [
            {
                key: 'peak-turnout',
                label: 'Peak turnout',
                value: summary.maxPresent,
                helper:
                    summary.highAttendanceCutoff > 0
                        ? `${summary.highAttendanceCutoff.toLocaleString()} high-turnout cutoff`
                        : 'No attendance records yet.',
            },
            {
                key: 'latest-gap',
                label: 'Days since latest',
                value: daysSinceLatest,
                helper: latestServiceMetricHelper,
            },
            {
                key: 'services-last-month',
                label: 'Last month',
                value: summary.servicesLastMonth,
                helper: `${summary.servicesThisMonth.toLocaleString()} recorded this month`,
            },
        ];
    }, [
        localization,
        summary.highAttendanceCutoff,
        summary.latestService,
        summary.maxPresent,
        summary.servicesLastMonth,
        summary.servicesThisMonth,
    ]);

    const filteredServices = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();
        const now = nowInChurchTimezone(localization);
        const monthStart = startOfMonth(now);
        const ninetyDaysAgo = subDays(now, 90);

        return orderedServices.filter((service) => {
            const serviceDate = new Date(service.service_date);
            const matchesQuery =
                normalizedQuery.length === 0 ||
                service.name.toLowerCase().includes(normalizedQuery) ||
                service.service_type.toLowerCase().includes(normalizedQuery);

            let matchesWindow = true;

            if (windowFilter === 'month') {
                matchesWindow = serviceDate >= monthStart;
            } else if (windowFilter === 'quarter') {
                matchesWindow = serviceDate >= ninetyDaysAgo;
            } else if (windowFilter === 'high') {
                matchesWindow =
                    summary.highAttendanceCutoff > 0
                        ? service.present_count >= summary.highAttendanceCutoff
                        : service.present_count > 0;
            }

            return matchesQuery && matchesWindow;
        });
    }, [
        localization,
        orderedServices,
        query,
        summary.highAttendanceCutoff,
        windowFilter,
    ]);

    const hasActiveFilters = query.trim().length > 0 || windowFilter !== 'all';
    const latestDaysAgo = summary.latestService
        ? differenceInCalendarDays(
              nowInChurchTimezone(localization),
              new Date(summary.latestService.service_date),
          )
        : null;

    const latestServiceHelper = summary.latestService
        ? latestDaysAgo === 0
            ? 'Recorded today.'
            : latestDaysAgo !== null && latestDaysAgo < 0
              ? `In ${Math.abs(latestDaysAgo)} days.`
              : `${latestDaysAgo} days ago.`
        : 'Create your first service to start tracking.';

    return (
        <>
            <Head title="Attendance" />

            <main className="flex flex-1 flex-col gap-5 overflow-x-hidden p-4 md:p-6">
                <EntityPageHeader
                    title="Attendance"
                    description="Review recorded services, scan turnout, and open each attendance roster quickly."
                    snapshotLabel="Attendance snapshot"
                    total={summary.totalServices}
                    totalLabel={`${summary.totalServices === 1 ? 'service' : 'services'} recorded`}
                    helperBadge={latestServiceHelper}
                    segments={headerSegments}
                    metrics={headerMetrics}
                    canCreate={can.create_service}
                    createLabel="New service"
                    onAdd={() => setIsCreateModalOpen(true)}
                />

                <AttendanceFilters
                    query={query}
                    onQueryChange={setQuery}
                    windowFilter={windowFilter}
                    onWindowChange={setWindowFilter}
                    resultCount={filteredServices.length}
                />

                <AttendanceServiceList
                    services={filteredServices}
                    localization={localization}
                    maxPresent={summary.maxPresent}
                    hasActiveFilters={hasActiveFilters}
                    canCreate={can.create_service}
                    onCreate={() => setIsCreateModalOpen(true)}
                    onClearFilters={() => {
                        setQuery('');
                        setWindowFilter('all');
                    }}
                />
            </main>

            <CreateServiceModal
                open={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                settings={settings}
            />
        </>
    );
}

AttendancePage.layout = (page: React.ReactNode) => (
    <AppLayout breadcrumbs={[{ title: 'Attendance', href: '/attendance' }]}>
        {page}
    </AppLayout>
);
