import { useMemo } from 'react';
import { EntityPageHeader } from '@/components/entities/page-header';
import type {
    EntityHeaderMetric,
    EntityHeaderSegment,
} from '@/components/entities/page-header';
import type { MembersStats } from '@/types/members';

interface Props {
    stats: MembersStats;
    canCreate: boolean;
    canExport: boolean;
    onAdd?: () => void;
    onExport?: () => void;
}

export function MembersPageHeader({
    stats,
    canCreate,
    canExport,
    onAdd,
    onExport,
}: Props) {
    const segments = useMemo<EntityHeaderSegment[]>(() => {
        const active = stats.active;
        const visitors = stats.visitors;
        const others = Math.max(stats.total - active - visitors, 0);

        return [
            { key: 'active', label: 'Active', value: active, accent: true },
            { key: 'visitors', label: 'Visitors', value: visitors },
            { key: 'others', label: 'Others', value: others },
        ];
    }, [stats]);

    const metrics = useMemo<EntityHeaderMetric[]>(() => {
        const percent = (value: number) =>
            stats.total > 0 ? Math.round((value / stats.total) * 100) : 0;

        return [
            {
                key: 'active',
                label: 'Active',
                value: stats.active,
                helper: `${percent(stats.active)}% of total`,
            },
            {
                key: 'visitors',
                label: 'Visitors',
                value: stats.visitors,
                helper: `${percent(stats.visitors)}% of total`,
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
            title="Members"
            description="People, visitors, and prospects in your church."
            snapshotLabel="Directory snapshot"
            total={stats.total}
            totalLabel={`${stats.total === 1 ? 'person' : 'people'} in your directory`}
            helperBadge={newThisMonthHelper(stats.new_this_month)}
            segments={segments}
            metrics={metrics}
            canCreate={canCreate}
            createLabel="Add member"
            onAdd={onAdd}
            canExport={canExport}
            exportLabel="Export"
            onExport={onExport}
        />
    );
}

function newThisMonthHelper(count: number): string {
    if (count === 0) {
        return 'No one joined yet this month.';
    }

    const monthName = new Date().toLocaleString(undefined, { month: 'long' });

    return `Since ${monthName} 1`;
}
