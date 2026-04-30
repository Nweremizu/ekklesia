type ChurchLocalizationSettings = {
    date_format: string;
    time_format: '12h' | '24h';
    first_day_of_week: number;
    locale: string;
};

type ChurchServiceSettings = {
    default_service_time: string | null;
    attendance_capture_mode: 'self_checkin' | 'qr' | 'roster';
    default_no_show_status: 'present' | 'late' | 'absent' | 'excused';
    checkin_window_before_minutes: number;
    checkin_window_after_minutes: number;
    late_threshold_minutes: number;
};

type ChurchMembershipSettings = {
    default_membership_status: string;
    default_membership_type: string;
    required_member_fields: string[];
    custom_member_fields: unknown[];
    family_auto_link: boolean;
    minor_age_cutoff: number;
    photo_on_file_required: boolean;
};

type ChurchGroupSettings = {
    default_group_type: string;
    group_join_approval_required: boolean;
    group_max_members: number | null;
    group_leader_required: boolean;
    group_default_meeting_frequency: 'weekly' | 'biweekly' | 'monthly' | 'none';
};

type ChurchSettings = {
    localization: ChurchLocalizationSettings;
    services: ChurchServiceSettings;
    membership: ChurchMembershipSettings;
    groups: ChurchGroupSettings;
};

export type User = {
    id: string;
    name: string;
    email: string;
    status: 'pending' | 'active' | 'suspended';
    email_verified_at: string | null;
    is_church_owner: boolean;
    permissions: string[];
    role: { id: string; name: string } | null;
    church: {
        id: string;
        name: string;
        legal_name: string | null;
        slug: string;
        status: string;
        currency: string;
        timezone: string;
        logo_path: string | null;
        favicon_path: string | null;
        brand_primary_color: string | null;
        settings: ChurchSettings | null;
    } | null;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
};
