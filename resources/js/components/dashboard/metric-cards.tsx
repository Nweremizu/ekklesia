import {
    AddTeamIcon,
    CalendarCheckIn01Icon,
    User02Icon,
} from '@hugeicons/core-free-icons';
import { useMemo } from 'react';
import { MetricCard } from '@/components/dashboard/metric-card';
import { computeJoinerSeries, formatDelta } from '@/components/dashboard/utils';
import type {
    AttendanceTrendPoint,
    LastServiceSummary,
    MembershipStats,
} from '@/types/dashboard';


interface Props {
    members: MembershipStats;
    lastService: LastServiceSummary;
    trend: AttendanceTrendPoint[];
}
export function MetricCards({ members, lastService, trend }: Props) {


    const attendanceSeries = useMemo(
        () => trend.map((p) => p.avg_rate),
        [trend],
    );
    const presentSeries = useMemo(
        () => trend.map((p) => p.avg_present),
        [trend],
    );

    const newThisMonthDelta = members.delta;

    return (
        <div className="grid gap-3 md:grid-cols-3">
            <MetricCard
                index={0}
                accent
                label="Active members"
                value={members.active.toLocaleString()}
                icon={User02Icon}
                delta={formatDelta(
                    members.new_this_month - members.new_last_month,
                    'vs last month',
                )}
                series={presentSeries.length > 0 ? presentSeries : [0, 0, 0, 0]}
                direction="up"
            />
            <MetricCard
                index={1}
                label="Last turnout"
                value={`${lastService.rate}%`}
                icon={CalendarCheckIn01Icon}
                delta={
                    lastService.service
                        ? `${lastService.present.toLocaleString()} of ${lastService.active_members.toLocaleString()} active`
                        : 'No service logged yet'
                }
                series={
                    attendanceSeries.length > 0
                        ? attendanceSeries
                        : [0, 0, 0, 0]
                }
                direction={
                    attendanceSeries.length >= 2 &&
                    attendanceSeries[attendanceSeries.length - 1] <
                        attendanceSeries[attendanceSeries.length - 2]
                        ? 'down'
                        : 'up'
                }
            />
            <MetricCard
                index={2}
                label="New this month"
                icon={AddTeamIcon}
                value={members.new_this_month.toLocaleString()}
                delta={formatDelta(newThisMonthDelta, 'vs last month')}
                series={computeJoinerSeries(
                    members.new_this_month,
                    members.new_last_month,
                )}
                direction={newThisMonthDelta >= 0 ? 'up' : 'down'}
            />
        </div>
    );
}
