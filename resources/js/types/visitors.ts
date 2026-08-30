export type PipelineStage =
    | 'outreach_contact'
    | 'invited'
    | 'first_timer'
    | 'returning_visitor'
    | 'regular_visitor'
    | 'prospect'
    | 'member'
    | 'disengaged';

export type ReferralSource =
    | 'friend'
    | 'family_member'
    | 'social_media'
    | 'website'
    | 'outreach_event'
    | 'walk_in'
    | 'advertisement'
    | 'broadcast'
    | 'other';

export type FollowUpType =
    | 'phone_call'
    | 'home_visit'
    | 'email'
    | 'text_message'
    | 'in_person'
    | 'other';

export type FollowUpPriority = 'low' | 'normal' | 'high' | 'urgent';

export type FollowUpStatus =
    | 'pending'
    | 'in_progress'
    | 'completed'
    | 'cancelled'
    | 'no_response';

export interface PipelineColumnDef {
    value: PipelineStage;
    label: string;
    color: string;
}

export interface PipelineMemberCard {
    id: string;
    display_name: string;
    phone: string | null;
    email: string | null;
    pipeline_stage: PipelineStage;
    pipeline_stage_suggestion: PipelineStage | null;
    membership_status: string;
    first_visit_at: string | null;
    referral_source: ReferralSource | null;
    referral_source_label: string | null;
    last_follow_up_at: string | null;
    photo: string;
    pending_follow_ups_count: number;
    overdue_follow_up: boolean;
}

export type PipelineColumns = Partial<Record<PipelineStage, PipelineMemberCard[]>>;

export interface PipelinePageProps {
    stages: PipelineColumnDef[];
    stats: Record<PipelineStage, number>;
    members: PipelineColumns;
    can: {
        manage: boolean;
    };
}

export interface FollowUpMemberRef {
    id: string;
    display_name: string;
    phone: string | null;
    pipeline_stage: PipelineStage | null;
    photo: string;
}

export interface FollowUpRow {
    id: string;
    member: FollowUpMemberRef | null;
    type: FollowUpType;
    type_label: string;
    priority: FollowUpPriority;
    priority_label: string;
    priority_color: string;
    status: FollowUpStatus;
    status_label: string;
    subject: string | null;
    notes: string | null;
    outcome_notes: string | null;
    due_date: string | null;
    completed_at: string | null;
    assigned_to: { id: string; name: string } | null;
    created_by: { id: string; name: string } | null;
    pipeline_stage_at_creation: PipelineStage | null;
    is_overdue: boolean;
}

export interface FollowUpsPageProps {
    myFollowUps: FollowUpRow[] | undefined;
    unassigned: FollowUpRow[] | undefined;
    overdue: FollowUpRow[] | undefined;
    can: { manage: boolean };
}

export interface VisitorPipelineWidget {
    funnel_stats: Record<PipelineStage, number>;
    needs_follow_up: Array<{
        id: string;
        display_name: string;
        photo: string;
        pipeline_stage: PipelineStage;
        first_visit_at: string | null;
    }>;
}

export interface MemberPipelineInfo {
    stage: PipelineStage;
    stage_label: string;
    stage_suggestion: PipelineStage | null;
    stage_suggestion_label: string | null;
    first_visit_at: string | null;
    visit_count: number;
    referral_source: ReferralSource | null;
    referral_source_label: string | null;
    referral_source_detail: string | null;
    last_follow_up_at: string | null;
}

export interface MemberFollowUpRow {
    id: string;
    type: FollowUpType;
    type_label: string;
    priority: FollowUpPriority;
    priority_color: string;
    status: FollowUpStatus;
    status_label: string;
    subject: string | null;
    notes: string | null;
    outcome_notes: string | null;
    due_date: string | null;
    completed_at: string | null;
    assigned_to: { id: string; name: string } | null;
    created_by: { id: string; name: string } | null;
    is_overdue: boolean;
}

export const PIPELINE_STAGE_LABELS: Record<PipelineStage, string> = {
    outreach_contact: 'Outreach Contact',
    invited: 'Invited',
    first_timer: 'First Timer',
    returning_visitor: 'Returning Visitor',
    regular_visitor: 'Regular Visitor',
    prospect: 'Prospect',
    member: 'Member',
    disengaged: 'Disengaged',
};

export const PIPELINE_STAGE_COLORS: Record<PipelineStage, string> = {
    outreach_contact: 'purple',
    invited: 'indigo',
    first_timer: 'blue',
    returning_visitor: 'cyan',
    regular_visitor: 'teal',
    prospect: 'yellow',
    member: 'green',
    disengaged: 'gray',
};
