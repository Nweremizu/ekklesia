export type RoleOption = {
    id: string;
    name: string;
};

export type MemberInviteOption = {
    id: string;
    name: string;
    email: string;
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
    memberInviteOptions: MemberInviteOption[];
    defaultInviteRoleId: string | null;
    currentUserId: string;
    can: TeamPagePermissions;
};

export type InviteFormData = {
    email: string;
    role_id: string;
    note: string;
};
