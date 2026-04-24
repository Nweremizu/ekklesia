export type MembershipStatus =
    | 'active'
    | 'inactive'
    | 'visitor'
    | 'prospect'
    | 'transferred'
    | 'deceased';

export type MembershipType = 'full' | 'associate' | 'child' | 'guest';

export type Gender = 'male' | 'female' | 'other';

export type JoinedDatePreset =
    | 'past_7_days'
    | 'past_1_month'
    | 'past_3_months'
    | 'past_quarter'
    | 'custom';

export interface MemberRow {
    id: string;
    member_number: string | null;
    first_name: string;
    last_name: string;
    middle_name: string | null;
    display_name: string;
    full_name: string;
    gender: Gender | null;
    email: string | null;
    phone: string | null;
    city: string | null;
    state: string | null;
    membership_status: MembershipStatus;
    membership_type: MembershipType;
    joined_at: string | null;
    profile_photo_url: string;
    age: number | null;
    family_id: string | null;
}

export interface GroupOption {
    id: string;
    name: string;
}

export interface FamilyOption {
    id: string;
    name: string;
}

export interface MembersFilters {
    search?: string;
    status?: MembershipStatus | null;
    type?: MembershipType | null;
    gender?: Gender | null;
    group_id?: string | null;
    family_id?: string | null;
    joined_period?: JoinedDatePreset | null;
    joined_from?: string | null;
    joined_to?: string | null;
    per_page?: number | null;
}

export interface MembersPagination {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

export type ViewMode = 'table' | 'list' | 'card';

export interface MembersStats {
    total: number;
    active: number;
    visitors: number;
    new_this_month: number;
}

export interface MembersSettings {
    membership: {
        default_membership_status: MembershipStatus;
        default_membership_type: MembershipType;
        required_member_fields: string[];
        custom_member_fields: Array<Record<string, unknown>>;
    };
    localization: {
        timezone: string;
        currency: string;
        date_format: string;
        time_format: '12h' | '24h';
        locale: string;
    };
}

export interface MembersPageProps {
    members: MemberRow[];
    pagination: MembersPagination;
    filters: MembersFilters;
    stats: MembersStats;
    groups: GroupOption[];
    families: FamilyOption[];
    settings: MembersSettings;
    can: {
        create: boolean;
        export: boolean;
    };
}
