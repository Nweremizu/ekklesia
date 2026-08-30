import { Head, router } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import React, { useMemo, useState } from 'react';
import { FadeInView } from '@/components/Animations/words-pullup';
import { ActivityPulse } from '@/components/dashboard/activity-pulse';
import { AtRiskTable } from '@/components/dashboard/at-risk-table';
import { AttendanceChart } from '@/components/dashboard/attendance-chart';
import { DashboardSkeleton } from '@/components/dashboard/dashboard-skeleton';
import { GreetingHeader } from '@/components/dashboard/greeting-header';
import { MetricCards } from '@/components/dashboard/metric-cards';
import { VisitorPipelineWidget } from '@/components/dashboard/visitor-pipeline-widget';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { index as dashboard } from '@/actions/App/Http/Controllers/DashboardController';
import type {
    AtRiskMember,
    AtRiskSummary,
    AttendanceTrendMeta,
    AttendanceTrendPoint,
    BirthdayMember,
    DashboardPageProps,
    LastServiceSummary,
    MembershipStats,
    RecentJoiner,
} from '@/types/dashboard';

type MockScenario = 'up' | 'down' | 'flat' | 'spiky' | 'heavy';

interface MockScenarioData {
    members: MembershipStats;
    lastService: LastServiceSummary;
    overviewTrend: AttendanceTrendPoint[];
    attendanceMeta: AttendanceTrendMeta;
    attendanceTrend: AttendanceTrendPoint[];
    joiners: RecentJoiner[];
    birthdays: BirthdayMember[];
    atRisk: AtRiskSummary;
}

const MOCK_ATTENDANCE_META: AttendanceTrendMeta = {
    granularity: 'week',
    count: 12,
    service_type: null,
    service_type_label: null,
    service_type_options: [],
    empty_reason: null,
};

const MOCK_TODAY = new Date('2026-04-22T00:00:00Z');
const MOCK_MEMBERSHIP_TYPES = [
    'full_member',
    'worker',
    'associate_member',
    'youth_member',
    'regular_attendee',
];
const MOCK_HEAVY_NAMES = [
    'Ava Johnson',
    'Noah Williams',
    'Mia Brown',
    'Liam Davis',
    'Emma Wilson',
    'Elijah Miller',
    'Sophia Moore',
    'James Taylor',
    'Isabella Anderson',
    'Benjamin Thomas',
    'Amelia Jackson',
    'Lucas White',
    'Harper Harris',
    'Mason Martin',
    'Evelyn Thompson',
    'Logan Garcia',
    'Abigail Martinez',
    'Ethan Robinson',
    'Ella Clark',
    'Jacob Rodriguez',
    'Aria Lewis',
    'Michael Lee',
    'Charlotte Walker',
    'Daniel Hall',
    'Scarlett Allen',
    'Henry Young',
    'Grace King',
    'Samuel Wright',
    'Luna Scott',
    'Owen Green',
    'Chloe Adams',
    'David Baker',
    'Zoe Nelson',
    'Joseph Carter',
    'Nora Mitchell',
    'Andrew Perez',
    'Layla Roberts',
    'Joshua Turner',
    'Hannah Phillips',
    'Nathan Campbell',
    'Aaliyah Parker',
    'Christopher Evans',
    'Leah Edwards',
    'Matthew Collins',
    'Naomi Stewart',
    'John Sanchez',
    'Audrey Morris',
    'Ryan Rogers',
    'Maya Reed',
    'Gabriel Cook',
];

function pad2(value: number): string {
    return value.toString().padStart(2, '0');
}

function toIsoDate(date: Date): string {
    const y = date.getUTCFullYear();
    const m = pad2(date.getUTCMonth() + 1);
    const d = pad2(date.getUTCDate());

    return `${y}-${m}-${d}`;
}

function addDays(base: Date, offset: number): Date {
    const next = new Date(base);
    next.setUTCDate(next.getUTCDate() + offset);

    return next;
}

function buildHeavyJoiners(count: number): RecentJoiner[] {
    return Array.from({ length: count }, (_, i) => ({
        id: `hj-${i + 1}`,
        name: MOCK_HEAVY_NAMES[i % MOCK_HEAVY_NAMES.length],
        photo: '',
        joined_at: toIsoDate(addDays(MOCK_TODAY, -(i * 2 + 1))),
        membership_type:
            MOCK_MEMBERSHIP_TYPES[i % MOCK_MEMBERSHIP_TYPES.length],
    }));
}

function buildHeavyBirthdays(count: number): BirthdayMember[] {
    return Array.from({ length: count }, (_, i) => {
        const daysAway = i % 46;
        const dobYear = 1978 + (i % 26);
        const birthdayDate = addDays(MOCK_TODAY, daysAway);
        const thisYearTurns = MOCK_TODAY.getUTCFullYear() - dobYear;

        return {
            id: `hb-${i + 1}`,
            name: MOCK_HEAVY_NAMES[(i + 13) % MOCK_HEAVY_NAMES.length],
            photo: '',
            date_of_birth: `${dobYear}-${pad2(birthdayDate.getUTCMonth() + 1)}-${pad2(
                birthdayDate.getUTCDate(),
            )}`,
            turns: thisYearTurns,
            days_away: daysAway,
        };
    });
}

function buildHeavyAtRiskSummary(count: number): AtRiskSummary {
    const members: AtRiskMember[] = Array.from({ length: count }, (_, i) => {
        const weeksMissed = 1 + (i % 8);
        const lastSeen =
            i % 7 === 0
                ? null
                : toIsoDate(addDays(MOCK_TODAY, -(weeksMissed * 7 + (i % 4))));

        return {
            id: `hr-${i + 1}`,
            name: MOCK_HEAVY_NAMES[(i + 27) % MOCK_HEAVY_NAMES.length],
            photo: '',
            weeks_missed: weeksMissed,
            last_seen: lastSeen,
        };
    });

    return {
        members,
        reason: null,
        service_type: 'sunday-celebration',
        service_type_label: 'Sunday Celebration',
    };
}

const MOCK_SCENARIOS: Record<MockScenario, MockScenarioData> = {
    up: {
        members: {
            total: 1380,
            active: 914,
            visitors: 63,
            inactive: 403,
            new_this_month: 46,
            new_last_month: 31,
            delta: 15,
            by_status: { active: 914, visitor: 63, inactive: 403 },
        },
        lastService: {
            service: {
                id: 'mock-up',
                name: 'Sunday Celebration',
                date: '2026-04-20',
            },
            present: 728,
            late: 22,
            absent: 164,
            total_marked: 914,
            active_members: 914,
            rate: 80,
        },
        overviewTrend: [
            {
                period_start: '2026-03-03',
                label: 'W1',
                services_count: 2,
                avg_present: 642,
                avg_rate: 74,
            },
            {
                period_start: '2026-03-10',
                label: 'W2',
                services_count: 2,
                avg_present: 668,
                avg_rate: 76,
            },
            {
                period_start: '2026-03-17',
                label: 'W3',
                services_count: 2,
                avg_present: 701,
                avg_rate: 78,
            },
            {
                period_start: '2026-03-24',
                label: 'W4',
                services_count: 2,
                avg_present: 689,
                avg_rate: 76,
            },
            {
                period_start: '2026-03-31',
                label: 'W5',
                services_count: 2,
                avg_present: 716,
                avg_rate: 79,
            },
            {
                period_start: '2026-04-07',
                label: 'W6',
                services_count: 2,
                avg_present: 739,
                avg_rate: 81,
            },
            {
                period_start: '2026-04-14',
                label: 'W7',
                services_count: 2,
                avg_present: 728,
                avg_rate: 80,
            },
        ],
        attendanceMeta: MOCK_ATTENDANCE_META,
        attendanceTrend: [
            {
                period_start: '2026-02-24',
                label: 'W1',
                services_count: 3,
                avg_present: 520,
                avg_rate: 61,
            },
            {
                period_start: '2026-03-03',
                label: 'W2',
                services_count: 3,
                avg_present: 608,
                avg_rate: 71,
            },
            {
                period_start: '2026-03-10',
                label: 'W3',
                services_count: 4,
                avg_present: 742,
                avg_rate: 83,
            },
            {
                period_start: '2026-03-17',
                label: 'W4',
                services_count: 4,
                avg_present: 690,
                avg_rate: 77,
            },
            {
                period_start: '2026-03-24',
                label: 'W5',
                services_count: 4,
                avg_present: 781,
                avg_rate: 87,
            },
            {
                period_start: '2026-03-31',
                label: 'W6',
                services_count: 5,
                avg_present: 835,
                avg_rate: 91,
            },
            {
                period_start: '2026-04-07',
                label: 'W7',
                services_count: 4,
                avg_present: 794,
                avg_rate: 88,
            },
            {
                period_start: '2026-04-14',
                label: 'W8',
                services_count: 5,
                avg_present: 862,
                avg_rate: 94,
            },
            {
                period_start: '2026-04-21',
                label: 'W9',
                services_count: 5,
                avg_present: 848,
                avg_rate: 92,
            },
            {
                period_start: '2026-04-28',
                label: 'W10',
                services_count: 6,
                avg_present: 904,
                avg_rate: 96,
            },
            {
                period_start: '2026-05-05',
                label: 'W11',
                services_count: 6,
                avg_present: 878,
                avg_rate: 93,
            },
            {
                period_start: '2026-05-12',
                label: 'W12',
                services_count: 6,
                avg_present: 931,
                avg_rate: 98,
            },
        ],
        joiners: [
            {
                id: 'ju-1',
                name: 'Mara Fields',
                photo: '',
                joined_at: '2026-04-18',
                membership_type: 'full_member',
            },
            {
                id: 'ju-2',
                name: 'Daniel Hope',
                photo: '',
                joined_at: '2026-04-11',
                membership_type: 'worker',
            },
            {
                id: 'ju-3',
                name: 'Anita Cole',
                photo: '',
                joined_at: '2026-04-03',
                membership_type: 'youth_member',
            },
        ],
        birthdays: [
            {
                id: 'bu-1',
                name: 'Tessa Gray',
                photo: '',
                date_of_birth: '1994-04-25',
                turns: 32,
                days_away: 4,
            },
            {
                id: 'bu-2',
                name: 'Rami Patel',
                photo: '',
                date_of_birth: '1988-04-22',
                turns: 38,
                days_away: 1,
            },
        ],
        atRisk: {
            members: [
                {
                    id: 'au-1',
                    name: 'Emeka N.',
                    photo: '',
                    weeks_missed: 3,
                    last_seen: '2026-03-30',
                },
                {
                    id: 'au-2',
                    name: 'Lena R.',
                    photo: '',
                    weeks_missed: 4,
                    last_seen: '2026-03-22',
                },
            ],
            reason: null,
            service_type: null,
            service_type_label: null,
        },
    },
    down: {
        members: {
            total: 1380,
            active: 802,
            visitors: 40,
            inactive: 538,
            new_this_month: 18,
            new_last_month: 34,
            delta: -16,
            by_status: { active: 802, visitor: 40, inactive: 538 },
        },
        lastService: {
            service: {
                id: 'mock-down',
                name: 'Sunday Celebration',
                date: '2026-04-20',
            },
            present: 542,
            late: 18,
            absent: 260,
            total_marked: 820,
            active_members: 802,
            rate: 68,
        },
        overviewTrend: [
            {
                period_start: '2026-03-03',
                label: 'W1',
                services_count: 2,
                avg_present: 780,
                avg_rate: 86,
            },
            {
                period_start: '2026-03-10',
                label: 'W2',
                services_count: 2,
                avg_present: 758,
                avg_rate: 84,
            },
            {
                period_start: '2026-03-17',
                label: 'W3',
                services_count: 2,
                avg_present: 721,
                avg_rate: 80,
            },
            {
                period_start: '2026-03-24',
                label: 'W4',
                services_count: 2,
                avg_present: 688,
                avg_rate: 77,
            },
            {
                period_start: '2026-03-31',
                label: 'W5',
                services_count: 2,
                avg_present: 654,
                avg_rate: 74,
            },
            {
                period_start: '2026-04-07',
                label: 'W6',
                services_count: 2,
                avg_present: 611,
                avg_rate: 71,
            },
            {
                period_start: '2026-04-14',
                label: 'W7',
                services_count: 2,
                avg_present: 572,
                avg_rate: 68,
            },
        ],
        attendanceMeta: MOCK_ATTENDANCE_META,
        attendanceTrend: [
            {
                period_start: '2026-02-24',
                label: 'W1',
                services_count: 4,
                avg_present: 930,
                avg_rate: 97,
            },
            {
                period_start: '2026-03-03',
                label: 'W2',
                services_count: 4,
                avg_present: 901,
                avg_rate: 94,
            },
            {
                period_start: '2026-03-10',
                label: 'W3',
                services_count: 4,
                avg_present: 872,
                avg_rate: 92,
            },
            {
                period_start: '2026-03-17',
                label: 'W4',
                services_count: 4,
                avg_present: 834,
                avg_rate: 89,
            },
            {
                period_start: '2026-03-24',
                label: 'W5',
                services_count: 4,
                avg_present: 799,
                avg_rate: 86,
            },
            {
                period_start: '2026-03-31',
                label: 'W6',
                services_count: 4,
                avg_present: 762,
                avg_rate: 83,
            },
            {
                period_start: '2026-04-07',
                label: 'W7',
                services_count: 4,
                avg_present: 721,
                avg_rate: 80,
            },
            {
                period_start: '2026-04-14',
                label: 'W8',
                services_count: 4,
                avg_present: 692,
                avg_rate: 77,
            },
            {
                period_start: '2026-04-21',
                label: 'W9',
                services_count: 4,
                avg_present: 661,
                avg_rate: 74,
            },
            {
                period_start: '2026-04-28',
                label: 'W10',
                services_count: 4,
                avg_present: 633,
                avg_rate: 72,
            },
            {
                period_start: '2026-05-05',
                label: 'W11',
                services_count: 4,
                avg_present: 601,
                avg_rate: 70,
            },
            {
                period_start: '2026-05-12',
                label: 'W12',
                services_count: 4,
                avg_present: 572,
                avg_rate: 68,
            },
        ],
        joiners: [
            {
                id: 'jd-1',
                name: 'Noah King',
                photo: '',
                joined_at: '2026-04-10',
                membership_type: 'full_member',
            },
        ],
        birthdays: [
            {
                id: 'bd-1',
                name: 'Ruth Allen',
                photo: '',
                date_of_birth: '1982-04-26',
                turns: 44,
                days_away: 5,
            },
        ],
        atRisk: {
            members: [
                {
                    id: 'ad-1',
                    name: 'Jason W.',
                    photo: '',
                    weeks_missed: 6,
                    last_seen: '2026-03-02',
                },
                {
                    id: 'ad-2',
                    name: 'Mina B.',
                    photo: '',
                    weeks_missed: 5,
                    last_seen: '2026-03-09',
                },
                {
                    id: 'ad-3',
                    name: 'Carlo T.',
                    photo: '',
                    weeks_missed: 4,
                    last_seen: '2026-03-16',
                },
            ],
            reason: null,
            service_type: null,
            service_type_label: null,
        },
    },
    flat: {
        members: {
            total: 1380,
            active: 860,
            visitors: 50,
            inactive: 470,
            new_this_month: 24,
            new_last_month: 24,
            delta: 0,
            by_status: { active: 860, visitor: 50, inactive: 470 },
        },
        lastService: {
            service: {
                id: 'mock-flat',
                name: 'Sunday Celebration',
                date: '2026-04-20',
            },
            present: 688,
            late: 20,
            absent: 172,
            total_marked: 880,
            active_members: 860,
            rate: 78,
        },
        overviewTrend: [
            {
                period_start: '2026-03-03',
                label: 'W1',
                services_count: 2,
                avg_present: 686,
                avg_rate: 77,
            },
            {
                period_start: '2026-03-10',
                label: 'W2',
                services_count: 2,
                avg_present: 692,
                avg_rate: 78,
            },
            {
                period_start: '2026-03-17',
                label: 'W3',
                services_count: 2,
                avg_present: 689,
                avg_rate: 78,
            },
            {
                period_start: '2026-03-24',
                label: 'W4',
                services_count: 2,
                avg_present: 690,
                avg_rate: 78,
            },
            {
                period_start: '2026-03-31',
                label: 'W5',
                services_count: 2,
                avg_present: 694,
                avg_rate: 79,
            },
            {
                period_start: '2026-04-07',
                label: 'W6',
                services_count: 2,
                avg_present: 688,
                avg_rate: 78,
            },
            {
                period_start: '2026-04-14',
                label: 'W7',
                services_count: 2,
                avg_present: 691,
                avg_rate: 78,
            },
        ],
        attendanceMeta: MOCK_ATTENDANCE_META,
        attendanceTrend: [
            {
                period_start: '2026-02-24',
                label: 'W1',
                services_count: 4,
                avg_present: 700,
                avg_rate: 80,
            },
            {
                period_start: '2026-03-03',
                label: 'W2',
                services_count: 4,
                avg_present: 694,
                avg_rate: 79,
            },
            {
                period_start: '2026-03-10',
                label: 'W3',
                services_count: 4,
                avg_present: 702,
                avg_rate: 80,
            },
            {
                period_start: '2026-03-17',
                label: 'W4',
                services_count: 4,
                avg_present: 698,
                avg_rate: 79,
            },
            {
                period_start: '2026-03-24',
                label: 'W5',
                services_count: 4,
                avg_present: 703,
                avg_rate: 80,
            },
            {
                period_start: '2026-03-31',
                label: 'W6',
                services_count: 4,
                avg_present: 695,
                avg_rate: 79,
            },
            {
                period_start: '2026-04-07',
                label: 'W7',
                services_count: 4,
                avg_present: 701,
                avg_rate: 80,
            },
            {
                period_start: '2026-04-14',
                label: 'W8',
                services_count: 4,
                avg_present: 697,
                avg_rate: 79,
            },
            {
                period_start: '2026-04-21',
                label: 'W9',
                services_count: 4,
                avg_present: 704,
                avg_rate: 80,
            },
            {
                period_start: '2026-04-28',
                label: 'W10',
                services_count: 4,
                avg_present: 696,
                avg_rate: 79,
            },
            {
                period_start: '2026-05-05',
                label: 'W11',
                services_count: 4,
                avg_present: 700,
                avg_rate: 80,
            },
            {
                period_start: '2026-05-12',
                label: 'W12',
                services_count: 4,
                avg_present: 699,
                avg_rate: 79,
            },
        ],
        joiners: [
            {
                id: 'jf-1',
                name: 'Chris Dunn',
                photo: '',
                joined_at: '2026-04-15',
                membership_type: 'full_member',
            },
            {
                id: 'jf-2',
                name: 'Nora Lee',
                photo: '',
                joined_at: '2026-04-08',
                membership_type: 'associate_member',
            },
        ],
        birthdays: [
            {
                id: 'bf-1',
                name: 'Ifeoma O.',
                photo: '',
                date_of_birth: '1999-04-24',
                turns: 27,
                days_away: 3,
            },
            {
                id: 'bf-2',
                name: 'Paul Grant',
                photo: '',
                date_of_birth: '1991-04-29',
                turns: 35,
                days_away: 8,
            },
        ],
        atRisk: {
            members: [
                {
                    id: 'af-1',
                    name: 'Tobi A.',
                    photo: '',
                    weeks_missed: 2,
                    last_seen: '2026-04-06',
                },
            ],
            reason: null,
            service_type: null,
            service_type_label: null,
        },
    },
    spiky: {
        members: {
            total: 1380,
            active: 914,
            visitors: 63,
            inactive: 403,
            new_this_month: 46,
            new_last_month: 31,
            delta: 15,
            by_status: { active: 914, visitor: 63, inactive: 403 },
        },
        lastService: {
            service: {
                id: 'mock-spiky',
                name: 'Sunday Celebration',
                date: '2026-04-20',
            },
            present: 728,
            late: 22,
            absent: 164,
            total_marked: 914,
            active_members: 914,
            rate: 80,
        },
        overviewTrend: [
            {
                period_start: '2026-03-03',
                label: 'W1',
                services_count: 2,
                avg_present: 610,
                avg_rate: 71,
            },
            {
                period_start: '2026-03-10',
                label: 'W2',
                services_count: 2,
                avg_present: 760,
                avg_rate: 84,
            },
            {
                period_start: '2026-03-17',
                label: 'W3',
                services_count: 2,
                avg_present: 640,
                avg_rate: 74,
            },
            {
                period_start: '2026-03-24',
                label: 'W4',
                services_count: 2,
                avg_present: 810,
                avg_rate: 88,
            },
            {
                period_start: '2026-03-31',
                label: 'W5',
                services_count: 2,
                avg_present: 690,
                avg_rate: 77,
            },
            {
                period_start: '2026-04-07',
                label: 'W6',
                services_count: 2,
                avg_present: 845,
                avg_rate: 91,
            },
            {
                period_start: '2026-04-14',
                label: 'W7',
                services_count: 2,
                avg_present: 728,
                avg_rate: 80,
            },
        ],
        attendanceMeta: MOCK_ATTENDANCE_META,
        attendanceTrend: [
            {
                period_start: '2026-02-24',
                label: 'W1',
                services_count: 3,
                avg_present: 510,
                avg_rate: 60,
            },
            {
                period_start: '2026-03-03',
                label: 'W2',
                services_count: 3,
                avg_present: 690,
                avg_rate: 78,
            },
            {
                period_start: '2026-03-10',
                label: 'W3',
                services_count: 4,
                avg_present: 560,
                avg_rate: 65,
            },
            {
                period_start: '2026-03-17',
                label: 'W4',
                services_count: 4,
                avg_present: 820,
                avg_rate: 90,
            },
            {
                period_start: '2026-03-24',
                label: 'W5',
                services_count: 4,
                avg_present: 600,
                avg_rate: 69,
            },
            {
                period_start: '2026-03-31',
                label: 'W6',
                services_count: 5,
                avg_present: 900,
                avg_rate: 95,
            },
            {
                period_start: '2026-04-07',
                label: 'W7',
                services_count: 4,
                avg_present: 650,
                avg_rate: 73,
            },
            {
                period_start: '2026-04-14',
                label: 'W8',
                services_count: 5,
                avg_present: 880,
                avg_rate: 93,
            },
            {
                period_start: '2026-04-21',
                label: 'W9',
                services_count: 5,
                avg_present: 620,
                avg_rate: 70,
            },
            {
                period_start: '2026-04-28',
                label: 'W10',
                services_count: 6,
                avg_present: 930,
                avg_rate: 98,
            },
            {
                period_start: '2026-05-05',
                label: 'W11',
                services_count: 6,
                avg_present: 700,
                avg_rate: 76,
            },
            {
                period_start: '2026-05-12',
                label: 'W12',
                services_count: 6,
                avg_present: 950,
                avg_rate: 99,
            },
        ],
        joiners: buildHeavyJoiners(30),
        birthdays: buildHeavyBirthdays(30),
        atRisk: buildHeavyAtRiskSummary(42),
    },
    heavy: {
        members: {
            total: 1680,
            active: 1124,
            visitors: 118,
            inactive: 438,
            new_this_month: 94,
            new_last_month: 57,
            delta: 37,
            by_status: { active: 1124, visitor: 118, inactive: 438 },
        },
        lastService: {
            service: {
                id: 'mock-heavy',
                name: 'Sunday Celebration',
                date: '2026-04-20',
            },
            present: 1028,
            late: 46,
            absent: 214,
            total_marked: 1288,
            active_members: 1124,
            rate: 91,
        },
        overviewTrend: [
            {
                period_start: '2026-03-03',
                label: 'W1',
                services_count: 2,
                avg_present: 840,
                avg_rate: 76,
            },
            {
                period_start: '2026-03-10',
                label: 'W2',
                services_count: 2,
                avg_present: 990,
                avg_rate: 84,
            },
            {
                period_start: '2026-03-17',
                label: 'W3',
                services_count: 2,
                avg_present: 905,
                avg_rate: 80,
            },
            {
                period_start: '2026-03-24',
                label: 'W4',
                services_count: 2,
                avg_present: 1080,
                avg_rate: 90,
            },
            {
                period_start: '2026-03-31',
                label: 'W5',
                services_count: 2,
                avg_present: 940,
                avg_rate: 82,
            },
            {
                period_start: '2026-04-07',
                label: 'W6',
                services_count: 2,
                avg_present: 1118,
                avg_rate: 92,
            },
            {
                period_start: '2026-04-14',
                label: 'W7',
                services_count: 2,
                avg_present: 1028,
                avg_rate: 91,
            },
        ],
        attendanceMeta: MOCK_ATTENDANCE_META,
        attendanceTrend: [
            {
                period_start: '2026-02-24',
                label: 'W1',
                services_count: 4,
                avg_present: 720,
                avg_rate: 66,
            },
            {
                period_start: '2026-03-03',
                label: 'W2',
                services_count: 4,
                avg_present: 920,
                avg_rate: 78,
            },
            {
                period_start: '2026-03-10',
                label: 'W3',
                services_count: 5,
                avg_present: 810,
                avg_rate: 73,
            },
            {
                period_start: '2026-03-17',
                label: 'W4',
                services_count: 5,
                avg_present: 1040,
                avg_rate: 88,
            },
            {
                period_start: '2026-03-24',
                label: 'W5',
                services_count: 5,
                avg_present: 860,
                avg_rate: 75,
            },
            {
                period_start: '2026-03-31',
                label: 'W6',
                services_count: 6,
                avg_present: 1180,
                avg_rate: 95,
            },
            {
                period_start: '2026-04-07',
                label: 'W7',
                services_count: 5,
                avg_present: 900,
                avg_rate: 79,
            },
            {
                period_start: '2026-04-14',
                label: 'W8',
                services_count: 6,
                avg_present: 1220,
                avg_rate: 97,
            },
            {
                period_start: '2026-04-21',
                label: 'W9',
                services_count: 6,
                avg_present: 920,
                avg_rate: 81,
            },
            {
                period_start: '2026-04-28',
                label: 'W10',
                services_count: 7,
                avg_present: 1260,
                avg_rate: 99,
            },
            {
                period_start: '2026-05-05',
                label: 'W11',
                services_count: 7,
                avg_present: 990,
                avg_rate: 85,
            },
            {
                period_start: '2026-05-12',
                label: 'W12',
                services_count: 7,
                avg_present: 1290,
                avg_rate: 99,
            },
        ],
        joiners: buildHeavyJoiners(120),
        birthdays: buildHeavyBirthdays(120),
        atRisk: buildHeavyAtRiskSummary(320),
    },
};

function resolveMockScenario(): MockScenario | null {
    if (!import.meta.env.DEV || typeof window === 'undefined') {
        return null;
    }

    const value = new URLSearchParams(window.location.search).get(
        'mockMetrics',
    );

    if (!value) {
        return null;
    }

    if (value === '1') {
        return 'spiky';
    }

    if (
        value === 'up' ||
        value === 'down' ||
        value === 'flat' ||
        value === 'spiky' ||
        value === 'heavy'
    ) {
        return value;
    }

    return null;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export default function Dashboard(props: DashboardPageProps) {
    const [filterReloading, setFilterReloading] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const handleRefreshData = () => {
        setIsRefreshing(true);
        router.reload({
            onFinish: () => setIsRefreshing(false),
        });
    };

    // eslint-disable-next-line react-hooks/use-memo
    const mockScenario = useMemo(resolveMockScenario, []);
    const mockData = mockScenario ? MOCK_SCENARIOS[mockScenario] : null;

    const metricMembers = mockData?.members ?? props.members;
    const metricLastService = mockData?.lastService ?? props.lastService;
    const metricTrend =
        mockData?.overviewTrend ?? props.attendanceOverviewTrend;
    const attendanceTrend = mockData?.attendanceTrend ?? props.attendanceTrend;
    const attendanceTrendMeta =
        mockData?.attendanceMeta ?? props.attendanceTrendMeta;

    const activityJoiners = mockData?.joiners ?? props.recentJoiners;
    const activityBirthdays = mockData?.birthdays ?? props.upcomingBirthdays;
    const atRiskTableData = mockData?.atRisk ?? props.atRisk;
    const activityAtRiskMembers = atRiskTableData.members;

    const handleServiceTypeChange = (serviceType: string) => {
        if (mockData) {
            return;
        }

        if (
            filterReloading ||
            serviceType === (props.attendanceTrendMeta.service_type ?? '')
        ) {
            return;
        }

        setFilterReloading(true);

        router.reload({
            only: ['attendanceTrend', 'attendanceTrendMeta', 'atRisk'],
            data: {
                trend_granularity: props.attendanceTrendMeta.granularity,
                trend_count: props.attendanceTrendMeta.count,
                service_type: serviceType,
            },
            onFinish: () => setFilterReloading(false),
        });
    };

    return (
        <>
            <Head title="dashboard" />
            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <GreetingHeader
                    isRefreshing={isRefreshing}
                    onRefreshData={handleRefreshData}
                />

                <FadeInView>
                    <section className="flex flex-col gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-xs md:flex-row md:items-center md:justify-between">
                        <div>
                            <h2 className="font-heading text-[15px] font-semibold tracking-tight">
                                Attendance analytics scope
                            </h2>
                            <p className="mt-1 text-[12px] text-muted-foreground">
                                Trends and the watchlist are filtered by service
                                type. Summary cards stay global.
                            </p>
                        </div>

                        <div className="w-full md:w-72">
                            <Select
                                value={attendanceTrendMeta.service_type ?? ''}
                                disabled={
                                    Boolean(mockData) ||
                                    filterReloading ||
                                    attendanceTrendMeta.service_type_options
                                        .length === 0
                                }
                                onValueChange={(value) =>
                                    handleServiceTypeChange(value as string)
                                }
                                aria-label="Filter dashboard attendance analytics by service type"
                            >
                                <SelectTrigger>
                                    <SelectValue
                                        placeholder="All service types"
                                        className="w-full!"
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    {attendanceTrendMeta.service_type_options
                                        .length === 0 ? (
                                        <SelectItem value="">
                                            No Service types yet
                                        </SelectItem>
                                    ) : (
                                        attendanceTrendMeta.service_type_options.map(
                                            (option) => (
                                                <SelectItem
                                                    key={option.value}
                                                    value={option.value}
                                                >
                                                    {option.label}
                                                </SelectItem>
                                            ),
                                        )
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                    </section>
                </FadeInView>
                <AnimatePresence mode="sync" initial={false}>
                    {isRefreshing ? (
                        <motion.div
                            key="skeleton"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.18, ease: EASE_OUT }}
                        >
                            <DashboardSkeleton />
                        </motion.div>
                    ) : (
                        <motion.div
                            key="content"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.22, ease: EASE_OUT }}
                            className="flex flex-col gap-5"
                        >
                            <div className="grid gap-5 lg:grid-cols-12">
                                <div className="flex flex-col gap-5 lg:col-span-9">
                                    <MetricCards
                                        members={metricMembers}
                                        lastService={metricLastService}
                                        trend={metricTrend}
                                    />
                                    <AttendanceChart
                                        data={attendanceTrend}
                                        meta={attendanceTrendMeta}
                                    />
                                </div>
                                <div className="flex lg:col-span-3">
                                    <ActivityPulse
                                        joiners={activityJoiners}
                                        birthdays={activityBirthdays}
                                        atRisk={activityAtRiskMembers}
                                    />
                                </div>
                            </div>
                            <AtRiskTable data={atRiskTableData} />
                            {props.visitorPipeline && (
                                <VisitorPipelineWidget
                                    data={props.visitorPipeline}
                                />
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </>
    );
}

Dashboard.layout = (page: React.ReactNode) => (
    <AppLayout breadcrumbs={[{ title: 'Dashboard', href: dashboard().url }]}>
        {page}
    </AppLayout>
);
