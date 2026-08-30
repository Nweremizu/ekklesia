import type { AttendanceLockMeta } from '@/components/attendance/types';
import type { ChurchLocalization } from '@/lib/church-localization';

export type AttendanceStatusValue = 'present' | 'late' | 'absent' | 'excused';
export type MemberStatusFilter = AttendanceStatusValue | 'unmarked' | 'all';
export type AttendanceRosterView = 'list' | 'card';

export interface AttendanceService extends AttendanceLockMeta {
    id: string;
    name: string;
    service_type: string;
    service_date: string;
    present_count: number;
}

export interface AttendanceMember {
    id: string;
    name: string;
    phone: string | null;
    family_id: string | null;
    family_name: string | null;
    group_ids: string[];
    membership_status: string;
    photo: string | null;
}

export interface AttendanceRecord {
    id: string;
    member_id: string;
    status: AttendanceStatusValue;
}

export interface AttendanceOption {
    id: string;
    name: string;
}

export interface AttendanceSummary {
    total: number;
    marked: number;
    attending: number;
    unmarked: number;
}

export interface AttendanceShowPageProps {
    service: AttendanceService;
    /** Deferred — undefined until the roster follow-up request resolves. */
    members: AttendanceMember[] | undefined;
    /** Deferred — undefined until the roster follow-up request resolves. */
    attendances: Record<string, AttendanceRecord> | undefined;
    /** Deferred — undefined until the roster follow-up request resolves. */
    groups: AttendanceOption[] | undefined;
    /** Deferred — undefined until the roster follow-up request resolves. */
    families: AttendanceOption[] | undefined;
    settings: {
        services: {
            attendance_capture_mode: string;
        };
        localization: ChurchLocalization;
    };
    can: {
        mark: boolean;
        update: boolean;
        override_lock: boolean;
    };
}
