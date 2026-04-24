import { useMemo } from 'react';
import { EntityPageHeader } from '@/components/entities/page-header';
import type {
    EntityHeaderMetric,
    EntityHeaderSegment,
} from '@/components/entities/page-header';
import type { GroupType, GroupsStats } from '@/types';

interface Props {
    stats: GroupsStats;
    canCreate: boolean;
    onAdd?: () => void;
}

const TYPE_LABEL: Record<GroupType, string> = {
    ministry: 'Ministry',
    department: 'Department',
    small_group: 'Small group',
    choir: 'Choir',
    youth: 'Youth',
    children: 'Children',
    cell: 'Cell',
    other: 'Other',
};

export function GroupsPageHeader({ stats, canCreate, onAdd }: Props) {
    const segments = useMemo<EntityHeaderSegment[]>(() => {
        const entries = Object.entries(stats.by_type ?? {}) as [
            GroupType,
            number,
        ][];
        entries.sort((a, b) => b[1] - a[1]);

        if (entries.length === 0) {
            return [];
        }

        const top = entries.slice(0, 3);
        const rest = entries
            .slice(3)
            .reduce((sum, [, value]) => sum + value, 0);

        const result: EntityHeaderSegment[] = top.map(
            ([type, value], index) => ({
                key: type,
                label: TYPE_LABEL[type] ?? type,
                value,
                accent: index === 0,
            }),
        );

        if (rest > 0) {
            result.push({ key: 'other', label: 'Other', value: rest });
        }

        return result;
    }, [stats]);

    const metrics = useMemo<EntityHeaderMetric[]>(() => {
        const percent = (value: number) =>
            stats.total > 0 ? Math.round((value / stats.total) * 100) : 0;

        return [
            {
                key: 'active',
                label: 'Active',
                value: stats.active,
                helper: `${percent(stats.active)}% running`,
            },
            {
                key: 'paused',
                label: 'Paused',
                value: stats.inactive,
                helper:
                    stats.inactive === 0
                        ? 'Everything is running.'
                        : `${percent(stats.inactive)}% paused`,
            },
            {
                key: 'new-this-month',
                label: 'New this month',
                value: stats.new_this_month,
                helper: newThisMonthHelper(stats.new_this_month),
            },
        ];
    }, [stats]);

    return (
        <EntityPageHeader
            title="Groups"
            description="Ministries, small groups, and teams in your church."
            snapshotLabel="Group snapshot"
            total={stats.total}
            totalLabel={`${stats.total === 1 ? 'group' : 'groups'} in your directory`}
            helperBadge={newThisMonthHelper(stats.new_this_month)}
            segments={segments}
            metrics={metrics}
            canCreate={canCreate}
            createLabel="Add group"
            onAdd={onAdd}
        />
    );
}

function newThisMonthHelper(count: number): string {
    if (count === 0) {
        return 'Nothing new this month.';
    }

    const monthName = new Date().toLocaleString(undefined, { month: 'long' });

    return `Since ${monthName} 1`;
}
