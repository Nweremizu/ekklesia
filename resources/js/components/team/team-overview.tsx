import {
    Mail01Icon,
    ShieldUserIcon,
    UserGroupIcon,
} from '@hugeicons/core-free-icons';
import { DashCard } from '@/components/dashboard/metric-card';

type TeamOverviewProps = {
    totalMembers: number;
    activeMembers: number;
    pendingInvitations: number;
};

const metrics = [
    {
        key: 'members',
        label: 'Team members',
        helper: 'People with workspace access',
        icon: UserGroupIcon,
        accent: true,
    },
    {
        key: 'active',
        label: 'Active accounts',
        helper: 'Members currently enabled',
        icon: ShieldUserIcon,
        accent: false,
    },
    {
        key: 'invites',
        label: 'Pending invites',
        helper: 'Waiting to be accepted',
        icon: Mail01Icon,
        accent: false,
    },
] as const;

export function TeamOverview({
    totalMembers,
    activeMembers,
    pendingInvitations,
}: TeamOverviewProps) {
    const values = {
        members: totalMembers,
        active: activeMembers,
        invites: pendingInvitations,
    };

    return (
        <section className="grid gap-3 lg:grid-cols-12">
            {metrics.map((metric, index) => (
                <DashCard
                    key={metric.key}
                    index={index}
                    label={metric.label}
                    icon={metric.icon}
                    containerClassName={
                        metric.accent
                            ? 'lg:col-span-6'
                            : 'sm:col-span-1 lg:col-span-3'
                    }
                    className={
                        metric.accent
                            ? 'items-start justify-between bg-[linear-gradient(180deg,color-mix(in_oklab,var(--primary)_8%,white),white_72%)] dark:bg-[linear-gradient(180deg,color-mix(in_oklab,var(--primary)_12%,var(--background)),var(--background)_80%)]'
                            : 'items-start justify-between'
                    }
                >
                    <div className="space-y-2">
                        <p className="font-heading text-4xl font-semibold tracking-tight text-foreground tabular-nums">
                            {values[metric.key]}
                        </p>
                        <p className="max-w-[24ch] text-sm text-muted-foreground">
                            {metric.helper}
                        </p>
                    </div>
                </DashCard>
            ))}
        </section>
    );
}
