export type FamilyStatusFilter = 'active' | 'archived' | 'incomplete';
export type FamilySizeFilter = '1' | '2_4' | '5_plus';

export type FamilyStatusFlag =
    | 'archived'
    | 'incomplete'
    | 'no_head_assigned'
    | 'missing_primary_contact'
    | 'no_members';

export interface FamilyHead {
    id: string;
    display_name: string;
    email?: string | null;
    phone?: string | null;
}

export interface FamilyRow {
    id: string;
    name: string;
    head: FamilyHead | null;
    member_count: number;
    primary_contact: {
        phone: string | null;
        email: string | null;
    };
    address: string | null;
    state: string | null;
    status_flags: FamilyStatusFlag[];
    is_archived: boolean;
}

export interface FamilyMemberRow {
    id: string;
    display_name: string;
    email: string | null;
    phone: string | null;
    membership_status: string | null;
    membership_type: string | null;
    age: number | null;
    joined_at: string | null;
    is_head: boolean;
}

export interface AddableFamilyMemberRow {
    id: string;
    display_name: string;
    email: string | null;
    phone: string | null;
    membership_status: string | null;
    current_family: { id: string; name: string } | null;
}

export interface FamilyOption {
    id: string;
    display_name: string;
}

export interface FamilyFilters {
    search?: string;
    status?: FamilyStatusFilter | null;
    state?: string | null;
    size?: FamilySizeFilter | null;
    per_page?: number | null;
}

export interface FamilyPagination {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

export interface FamilyStats {
    total: number;
    active: number;
    archived: number;
    incomplete: number;
}

export interface FamilyDetails {
    id: string;
    name: string;
    preferred_salutation: string | null;
    primary_phone: string | null;
    primary_email: string | null;
    address_line_one: string | null;
    address_line_two: string | null;
    city: string | null;
    state: string | null;
    country: string | null;
    address: string | null;
    notes: string | null;
    tags: string[];
    head: FamilyHead | null;
    member_count: number;
    status_flags: FamilyStatusFlag[];
    is_archived: boolean;
    archived_at: string | null;
    archived_by_name: string | null;
    created_at: string | null;
    updated_at: string | null;
}

export interface FamilyFormContext {
    localization: {
        timezone: string;
        date_format: string;
        time_format: '12h' | '24h';
        locale: string;
    };
    membership: {
        default_membership_status: string;
        default_membership_type: string;
        status_options: Array<{ value: string; label: string }>;
        type_options: Array<{ value: string; label: string }>;
    };
}

export interface FamilyFormData {
    name: string;
    preferred_salutation: string;
    primary_phone: string;
    primary_email: string;
    address_line_one: string;
    address_line_two: string;
    city: string;
    state: string;
    country: string;
    notes: string;
    tags: string;
    head_id: string;
}

export interface FamiliesIndexPageProps {
    families: FamilyRow[];
    pagination: FamilyPagination;
    filters: FamilyFilters;
    stats: FamilyStats;
    can: {
        create: boolean;
    };
}

export interface FamilyCreatePageProps {
    form: FamilyFormContext;
}

export interface FamilyEditPageProps {
    family: Omit<FamilyDetails, 'head' | 'member_count' | 'status_flags' | 'archived_at' | 'archived_by_name' | 'created_at' | 'updated_at' | 'address'> & {
        head_id: string | null;
    };
    head_options: FamilyOption[];
    form: FamilyFormContext;
}

export interface FamilyShowPageProps {
    family: FamilyDetails;
    members: FamilyMemberRow[];
    available_members: AddableFamilyMemberRow[];
    head_options: FamilyOption[];
    form: FamilyFormContext;
    can: {
        update: boolean;
        archive: boolean;
    };
}
