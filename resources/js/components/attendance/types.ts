import type { ChurchLocalization } from '@/lib/church-localization';
import type { ServiceTemplate } from '@/types/settings';

export interface Service {
    id: string;
    name: string;
    service_type: string;
    service_date: string;
    present_count: number;
}

export interface AttendancePageProps {
    services: Service[];
    settings: {
        services: {
            default_service_time: string | null;
            service_templates: ServiceTemplate[];
            attendance_capture_mode: string;
            default_no_show_status: string;
            checkin_window_before_minutes: number;
            checkin_window_after_minutes: number;
        };
        localization: ChurchLocalization;
    };
    can: {
        create_service: boolean;
    };
}

export interface AttendanceSummary {
    totalServices: number;
    maxPresent: number;
    latestService: Service | null;
    highAttendanceCutoff: number;
    servicesThisMonth: number;
    servicesLastMonth: number;
}

export type ServiceWindow = 'all' | 'month' | 'quarter' | 'high';

export const WINDOW_OPTIONS: Array<{ value: ServiceWindow; label: string }> = [
    { value: 'all', label: 'All services' },
    { value: 'month', label: 'This month' },
    { value: 'quarter', label: 'Past 90 days' },
    { value: 'high', label: 'High turnout' },
];

export const CUSTOM_TEMPLATE_VALUE = '__custom__';
