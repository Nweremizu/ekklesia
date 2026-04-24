export type GroupType =
    | 'ministry'
    | 'department'
    | 'small_group'
    | 'choir'
    | 'youth'
    | 'children'
    | 'cell'
    | 'other';

export type GroupRole =
    | 'leader'
    | 'co_leader'
    | 'secretary'
    | 'coordinator'
    | 'member';

export interface GroupLeaderOption {
    id: string;
    display_name: string;
}

export interface GroupParentOption {
    id: string;
    name: string;
}

export interface GroupRow {
    id: string;
    name: string;
    type: GroupType;
    description: string | null;
    is_active: boolean;
    leader_id: string | null;
    parent_group_id: string | null;
    meeting_day: string | null;
    meeting_time: string | null;
    meeting_location: string | null;
    members_count: number;
    leader: { id: string; display_name: string } | null;
    parent: { id: string; name: string } | null;
    created_at: string | null;
}

export interface GroupsFilters {
    search?: string;
    type?: GroupType | null;
    is_active?: boolean | null;
    parent_group_id?: string | null;
    leader_id?: string | null;
}

export interface GroupsStats {
    total: number;
    active: number;
    inactive: number;
    new_this_month: number;
    by_type: Partial<Record<GroupType, number>>;
}

export interface GroupsSettings {
    default_group_type: GroupType;
    group_directory_public: boolean;
    group_join_approval_required: boolean;
    group_max_members: number | null;
    group_leader_required: boolean;
    group_default_meeting_frequency: 'weekly' | 'biweekly' | 'monthly' | 'none';
}

export interface GroupsPageProps {
    groups: GroupRow[];
    filters: GroupsFilters;
    stats: GroupsStats;
    parents: GroupParentOption[];
    leaders: GroupLeaderOption[];
    all_members: GroupLeaderOption[];
    settings: GroupsSettings;
    can: {
        create: boolean;
        update: boolean;
        delete: boolean;
        export: boolean;
    };
}

export interface GroupMemberRow {
    id: string;
    display_name: string;
    profile_photo_url: string;
    role: GroupRole | string | null;
    joined_at: string | null;
}

export interface GroupChildRow {
    id: string;
    name: string;
    type: string | null;
}
