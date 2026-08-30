import type { Gender, MembershipStatus, MembershipType } from '@/types';
import type {
    MemberFollowUpRow,
    MemberPipelineInfo,
} from '@/types/visitors';

type NoteType =
    | 'general'
    | 'pastoral'
    | 'prayer_request'
    | 'follow_up'
    | 'counselling';

interface MemberDetails {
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
    address: string | null;
    date_of_birth: string | null;
    membership_status: MembershipStatus;
    membership_type: MembershipType;
    joined_at: string | null;
    profile_photo_url: string;
    age: number | null;
    family: { id: string; name: string } | null;
}

interface MemberNoteRow {
    id: string;
    type: NoteType;
    content: string;
    is_private: boolean;
    author_name: string | null;
    created_at: string | null;
    updated_at: string | null;
}

interface ActiveMembership {
    id: string;
    name: string;
    type: string | null;
    role: string | null;
    joined_at: string | null;
}

interface AttendanceService {
    id: string;
    name: string;
    date: string | null;
    status: string;
}

interface PageProps {
    member: MemberDetails;
    notes: MemberNoteRow[];
    activity: { groups: ActiveMembership[] };
    attendance: {
        attended_count: number;
        last_services: AttendanceService[];
    };
    pipeline: MemberPipelineInfo | null;
    followUps: MemberFollowUpRow[] | undefined;
    can: {
        update: boolean;
        manageNotes: boolean;
        manage_pipeline: boolean;
        delete: boolean;
        delete_blocked_reason: string | null;
    };
}

type NoteFormData = {
    type: NoteType;
    content: string;
    is_private: boolean;
};

const NOTE_TYPES: { value: NoteType; label: string }[] = [
    { value: 'general', label: 'General' },
    { value: 'pastoral', label: 'Pastoral' },
    { value: 'prayer_request', label: 'Prayer request' },
    { value: 'follow_up', label: 'Follow up' },
    { value: 'counselling', label: 'Counselling' },
];

export type {
    MemberDetails,
    MemberNoteRow,
    ActiveMembership,
    AttendanceService,
    PageProps,
    NoteFormData,
    NoteType,
    MemberPipelineInfo,
    MemberFollowUpRow,
};

export { NOTE_TYPES };
