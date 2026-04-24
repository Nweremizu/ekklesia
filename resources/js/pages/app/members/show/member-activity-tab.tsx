import {
    ActivityRow,
    ActivitySection,
} from '@/components/members/view/activity-section';
import { capitalize } from '@/lib/utils';
import type { PageProps } from '@/pages/app/members/sub-types';

interface MemberActivityTabProps {
    activity: PageProps['activity'];
    attendance: PageProps['attendance'];
}

export function MemberActivityTab({
    activity,
    attendance,
}: MemberActivityTabProps) {
    return (
        <>
            <ActivitySection
                title="Active groups"
                count={activity.groups.length}
                emptyText="Not part of any group yet."
            >
                {activity.groups.map((group) => (
                    <ActivityRow
                        key={group.id}
                        primary={group.name}
                        secondary={
                            [group.type, group.role]
                                .filter(Boolean)
                                .join(' · ') || 'Member'
                        }
                        trailing={
                            group.joined_at ? `since ${group.joined_at}` : null
                        }
                    />
                ))}
            </ActivitySection>

            <ActivitySection
                title="Recent services"
                count={`${attendance.attended_count} total`}
                emptyText="No service attendance recorded yet."
            >
                {attendance.last_services.map((service) => (
                    <ActivityRow
                        key={service.id}
                        primary={service.name}
                        secondary={capitalize(service.status)}
                        trailing={service.date}
                    />
                ))}
            </ActivitySection>
        </>
    );
}
