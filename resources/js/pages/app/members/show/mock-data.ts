import type { PageProps } from '@/pages/app/members/sub-types';

type MockMemberScenario = 'sample' | 'empty' | 'locked';

interface MockMemberData {
    member: PageProps['member'];
    notes: PageProps['notes'];
    activity: PageProps['activity'];
    attendance: PageProps['attendance'];
    can: PageProps['can'];
}

function isoDateDaysAgo(days: number): string {
    const date = new Date();
    date.setDate(date.getDate() - days);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export function resolveMockMemberScenario(): MockMemberScenario | null {
    if (!import.meta.env.DEV || typeof window === 'undefined') {
        return null;
    }

    const value = new URLSearchParams(window.location.search).get('mockMember');

    if (!value) {
        return null;
    }

    if (value === '1' || value === 'sample') {
        return 'sample';
    }

    if (value === 'empty' || value === 'locked') {
        return value;
    }

    return null;
}

export function buildMockMemberData(
    scenario: MockMemberScenario | null,
    fallbackMemberId: string,
): MockMemberData | null {
    if (!scenario) {
        return null;
    }

    const mockMember: PageProps['member'] = {
        id: fallbackMemberId,
        member_number: 'M-2048',
        first_name: 'Adaeze',
        last_name: 'Okafor',
        middle_name: null,
        display_name: 'Adaeze Okafor',
        full_name: 'Adaeze Okafor',
        gender: 'female',
        email: 'adaeze.okafor@example.test',
        phone: '+1 555 010 2048',
        city: 'Austin',
        state: 'TX',
        address: '422 Cedar Hill Rd',
        date_of_birth: '1994-06-18',
        membership_status: 'active',
        membership_type: 'full',
        joined_at: isoDateDaysAgo(560),
        profile_photo_url: '',
        age: 31,
        family: { id: 'fam-1', name: 'Okafor Family' },
    };

    const sampleNotes: PageProps['notes'] = [
        {
            id: 'note-1',
            type: 'pastoral',
            content:
                'Visited after Sunday service. Requested follow-up prayer with family.',
            is_private: true,
            author_name: 'Pastor James',
            created_at: isoDateDaysAgo(2),
            updated_at: isoDateDaysAgo(2),
        },
        {
            id: 'note-2',
            type: 'follow_up',
            content:
                'Invited to women fellowship. She plans to attend next week.',
            is_private: false,
            author_name: 'Grace N.',
            created_at: isoDateDaysAgo(7),
            updated_at: isoDateDaysAgo(5),
        },
        {
            id: 'note-3',
            type: 'general',
            content: 'Completed newcomer class and onboarding checklist.',
            is_private: false,
            author_name: 'Admin',
            created_at: isoDateDaysAgo(20),
            updated_at: isoDateDaysAgo(20),
        },
    ];

    const sampleActivity: PageProps['activity'] = {
        groups: [
            {
                id: 'group-1',
                name: 'Sunday Service',
                type: 'service',
                role: 'Member',
                joined_at: isoDateDaysAgo(540),
            },
            {
                id: 'group-2',
                name: 'Prayer Team',
                type: 'ministry',
                role: 'Volunteer',
                joined_at: isoDateDaysAgo(220),
            },
        ],
    };

    const sampleAttendance: PageProps['attendance'] = {
        attended_count: 34,
        last_services: [
            {
                id: 'svc-1',
                name: 'Sunday Worship',
                date: isoDateDaysAgo(3),
                status: 'present',
            },
            {
                id: 'svc-2',
                name: 'Midweek Prayer',
                date: isoDateDaysAgo(6),
                status: 'present',
            },
            {
                id: 'svc-3',
                name: 'Sunday Worship',
                date: isoDateDaysAgo(10),
                status: 'absent',
            },
        ],
    };

    const baseCan: PageProps['can'] = {
        update: false,
        manageNotes: false,
        delete: false,
        delete_blocked_reason: 'Mock mode is read-only.',
    };

    if (scenario === 'empty') {
        return {
            member: mockMember,
            notes: [],
            activity: { groups: [] },
            attendance: { attended_count: 0, last_services: [] },
            can: baseCan,
        };
    }

    if (scenario === 'locked') {
        return {
            member: { ...mockMember, membership_status: 'inactive' },
            notes: sampleNotes,
            activity: sampleActivity,
            attendance: sampleAttendance,
            can: {
                ...baseCan,
                delete_blocked_reason:
                    'Cannot delete in this scenario because this member is linked to protected records.',
            },
        };
    }

    return {
        member: mockMember,
        notes: sampleNotes,
        activity: sampleActivity,
        attendance: sampleAttendance,
        can: baseCan,
    };
}
