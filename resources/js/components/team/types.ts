export type RoleOption = {
    id: string;
    name: string;
};

export type InviteMeta = {
    searchable: boolean;
    min_query_length: number;
    max_results: number;
};

export type InviteAssignmentMode = 'shared' | 'per_user';

export type InviteCandidateState =
    | 'selectable'
    | 'already_on_team'
    | 'pending_invite'
    | 'missing_email';

export type InviteCandidate = {
    id: string;
    member_id: string;
    name: string;
    email: string | null;
    identifier: string | null;
    source: 'member';
    state: InviteCandidateState;
    state_reason: string | null;
    pending_invitation_id: string | null;
};

export type SelectedInviteDraft = {
    key: string;
    member_id: string | null;
    name: string;
    email: string;
    identifier: string | null;
    source: 'member' | 'manual';
    role_id: string | null;
    note: string | null;
};

export type BulkInvitePayload = {
    assignment_mode: InviteAssignmentMode;
    default_role_id: string | null;
    note: string | null;
    invites: Array<{
        member_id?: string | null;
        email: string;
        role_id?: string | null;
        note?: string | null;
    }>;
};

export type BulkInviteResultItem = {
    email: string;
    member_id: string | null;
    outcome:
        | 'created'
        | 'refreshed'
        | 'skipped_existing_user'
        | 'skipped_duplicate'
        | 'invalid';
    message: string;
    invitation_id: string | null;
};

export type BulkInviteResult = {
    created: number;
    refreshed: number;
    skipped: number;
    invalid: number;
    results: BulkInviteResultItem[];
};

export type TeamUser = {
    id: string;
    name: string;
    email: string;
    status: 'active' | 'pending' | 'disabled' | 'suspended';
    is_owner: boolean;
    role: {
        id: string;
        name: string;
    } | null;
    last_active_at: string | null;
};

export type PendingInvitation = {
    id: string;
    email: string;
    token: string;
    expires_at: string | null;
    created_at: string | null;
    note: string | null;
    inviter_name: string | null;
    role: {
        id: string;
        name: string;
    } | null;
};

export type TeamPagePermissions = {
    invite: boolean;
    update: boolean;
    deactivate: boolean;
    resend: boolean;
};

export type TeamPageProps = {
    users: TeamUser[];
    pendingInvitations: PendingInvitation[];
    roleOptions: RoleOption[];
    defaultInviteRoleId: string | null;
    currentUserId: string;
    inviteMeta: InviteMeta;
    can: TeamPagePermissions;
};
