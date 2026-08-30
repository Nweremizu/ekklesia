export interface MembershipStats {
    total: number;
    active: number;
    visitors: number;
    inactive: number;
    new_this_month: number;
    new_last_month: number;
    delta: number;
    by_status: Record<string, number>;
}

export interface LastServiceSummary {
    service: { id: string; name: string; date: string } | null;
    present: number;
    late: number;
    absent: number;
    total_marked: number;
    active_members: number;
    rate: number;
}

export type AttendanceTrendGranularity = 'week' | 'month';

export interface AttendanceTrendPoint {
    period_start: string;
    label: string;
    services_count: number;
    avg_present: number;
    avg_rate: number;
}

export interface AttendanceTrendMeta {
    granularity: AttendanceTrendGranularity;
    count: number;
    service_type: string | null;
    service_type_label: string | null;
    service_type_options: Array<{ value: string; label: string }>;
    empty_reason: 'no_service_type' | null;
}

export interface AtRiskMember {
    id: string;
    name: string;
    photo: string;
    weeks_missed: number;
    last_seen: string | null;
}

export interface AtRiskSummary {
    members: AtRiskMember[];
    reason: 'insufficient_services' | 'no_service_type' | null;
    service_type: string | null;
    service_type_label: string | null;
}

export interface BirthdayMember {
    id: string;
    name: string;
    photo: string;
    date_of_birth: string;
    turns: number;
    days_away: number;
}

export interface RecentJoiner {
    id: string;
    name: string;
    photo: string;
    joined_at: string | null;
    membership_type: string;
}

export interface DemographicsData {
    gender: {
        female: number;
        male: number;
        other: number;
        unspecified: number;
    };
    age_buckets: { range: string; count: number }[];
    unknown_dob: number;
}

export interface GroupEngagementData {
    top_by_size: {
        id: string;
        name: string;
        type: string;
        members_count: number;
    }[];
    top_by_growth: {
        id: string;
        name: string;
        new_this_month: number;
    }[];
}

export interface DashboardPageProps {
    members: MembershipStats;
    lastService: LastServiceSummary;
    attendanceOverviewTrend: AttendanceTrendPoint[];
    attendanceTrend: AttendanceTrendPoint[];
    attendanceTrendMeta: AttendanceTrendMeta;
    atRisk: AtRiskSummary;
    upcomingBirthdays: BirthdayMember[];
    recentJoiners: RecentJoiner[];
    demographics: DemographicsData;
    groupEngagement: GroupEngagementData;
    visitorPipeline: import('./visitors').VisitorPipelineWidget | undefined;
}
