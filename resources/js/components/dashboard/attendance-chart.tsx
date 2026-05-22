import { ArrowRight01Icon, ChartSpline } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link, router } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    ReferenceLine,
    XAxis,
    YAxis,
} from 'recharts';
import { DashCard } from '@/components/dashboard/metric-card';
import { ChartContainer, ChartTooltip } from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';
import { cn } from '@/lib/utils';
import type {
    AttendanceTrendGranularity,
    AttendanceTrendMeta,
    AttendanceTrendPoint,
} from '@/types/dashboard';

interface Props {
    data: AttendanceTrendPoint[];
    meta: AttendanceTrendMeta;
    className?: string;
}
const DEFAULT_COUNT: Record<AttendanceTrendGranularity, number> = {
    week: 7,
    month: 6,
};

const config: ChartConfig = {
    avg_present: {
        label: 'Avg. present',
        color: 'var(--chart-1)',
    },
};

export function AttendanceChart({ data, meta, className }: Props) {
    const [reloading, setReloading] = useState(false);
    const [pendingGranularity, setPendingGranularity] =
        useState<AttendanceTrendGranularity | null>(null);
    const selectedGranularity = pendingGranularity ?? meta.granularity;

    const enriched = useMemo(() => {
        if (data.length === 0) {
            return [];
        }

        const maxIdx = data.reduce(
            (best, p, i) => (p.avg_present > data[best].avg_present ? i : best),
            0,
        );

        return data.map((d, i) => ({
            ...d,
            isPeak: i === maxIdx,
        }));
    }, [data]);

    const totalPresent = useMemo(
        () => data.reduce((s, d) => s + d.avg_present, 0),
        [data],
    );

    const hasAnyServices = data.some((d) => d.services_count > 0);
    const peak = enriched.find((d) => d.isPeak);

    const otherAvg = useMemo(() => {
        const others = enriched.filter((d) => !d.isPeak);

        if (others.length === 0) {
            return 0;
        }

        return others.reduce((s, d) => s + d.avg_present, 0) / others.length;
    }, [enriched]);

    const deltaPct =
        peak && otherAvg > 0
            ? Math.round(((peak.avg_present - otherAvg) / otherAvg) * 100)
            : 0;

    const handleGranularityChange = (next: AttendanceTrendGranularity) => {
        if (next === selectedGranularity || reloading) {
            return;
        }

        setPendingGranularity(next);
        setReloading(true);
        router.reload({
            only: ['attendanceTrend', 'attendanceTrendMeta'],
            data: {
                trend_granularity: next,
                trend_count: DEFAULT_COUNT[next],
                service_type: meta.service_type ?? '',
            },
            onError: () => setPendingGranularity(null),
            onFinish: () => {
                setReloading(false);
                setPendingGranularity(null);
            },
        });
    };

    return (
        <DashCard
            index={3}
            className={cn('flex w-full flex-col! items-start gap-3', className)}
            headerChildren={
                <header className="flex w-full flex-col gap-3 px-4 py-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2">
                        <HugeiconsIcon
                            icon={ChartSpline}
                            className={'size-4.5'}
                        />
                        <h2 className="font-heading text-[15px] font-semibold tracking-tight">
                            Attendance volume
                        </h2>
                        {meta.service_type_label && (
                            <span className="inline-flex items-center rounded-full bg-secondary/12 px-2 py-0.5 text-[10px] font-medium tracking-[0.08em] text-secondary-foreground/80 uppercase">
                                {meta.service_type_label}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <GranularityToggle
                            value={selectedGranularity}
                            onChange={handleGranularityChange}
                            disabled={reloading}
                        />
                        <Link
                            // href={attendance.index().url}
                            className="flex items-center gap-1.5 text-[12px] text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
                        >
                            <HugeiconsIcon
                                icon={ArrowRight01Icon}
                                className="size-3.5"
                            />
                        </Link>
                    </div>
                </header>
            }
        >
            <>
                <div
                    className={cn(
                        'rounded-t-xl bg-card px-5 pt-5 transition-opacity duration-200',
                        reloading && 'opacity-60',
                    )}
                    aria-busy={reloading}
                >
                    <div className="flex items-baseline gap-3">
                        <p className="font-heading text-[34px] leading-none font-semibold tracking-tight tabular-nums">
                            {totalPresent.toLocaleString()}
                        </p>
                        {hasAnyServices && peak && deltaPct !== 0 && (
                            <p className="text-[12px] text-muted-foreground">
                                <span className="tabular-nums">
                                    {deltaPct >= 0 ? '+' : ''}
                                    {deltaPct}%
                                </span>{' '}
                                peak on {peak.label}
                            </p>
                        )}
                    </div>
                    <p className="mt-1 text-[12px] text-muted-foreground">
                        Total present across the last{' '}
                        <span className="tabular-nums">{data.length}</span>{' '}
                        {meta.service_type_label
                            ? `${meta.service_type_label} `
                            : ''}
                        {meta.granularity === 'week'
                            ? data.length === 1
                                ? 'week'
                                : 'weeks'
                            : data.length === 1
                              ? 'month'
                              : 'months'}
                    </p>
                </div>

                {hasAnyServices ? (
                    <ChartContainer
                        config={config}
                        className={cn(
                            'mt-3 aspect-16/6 w-full px-2 pr-4 pb-4 transition-opacity duration-200',
                            reloading && 'opacity-60',
                        )}
                    >
                        <BarChart
                            data={enriched}
                            margin={{ left: 0, right: 8, top: 28, bottom: 4 }}
                            barCategoryGap="28%"
                        >
                            <CartesianGrid
                                vertical={false}
                                stroke="var(--border)"
                                strokeOpacity={0.45}
                                strokeDasharray="3 3"
                            />
                            <XAxis
                                dataKey="label"
                                tickLine={false}
                                axisLine={false}
                                tick={{
                                    fontSize: 11,
                                    fill: 'var(--muted-foreground)',
                                }}
                                padding={{ left: 8, right: 8 }}
                            />
                            <YAxis
                                orientation="right"
                                tickLine={false}
                                axisLine={false}
                                width={36}
                                tick={{
                                    fontSize: 11,
                                    fill: 'var(--muted-foreground)',
                                }}
                                allowDecimals={false}
                            />
                            <ChartTooltip
                                cursor={false}
                                content={
                                    <PeakTooltip
                                        granularity={meta.granularity}
                                    />
                                }
                            />
                            {peak && (
                                <ReferenceLine
                                    y={peak.avg_present}
                                    stroke="var(--foreground)"
                                    strokeOpacity={0.35}
                                    strokeDasharray="4 4"
                                />
                            )}
                            <Bar
                                dataKey="avg_present"
                                radius={[4, 4, 2, 2]}
                                isAnimationActive
                                animationDuration={600}
                                animationEasing="ease-out"
                                shape={(props: unknown) => {
                                    const p = props as {
                                        x: number;
                                        y: number;
                                        width: number;
                                        height: number;
                                        payload: { isPeak: boolean };
                                    };
                                    const isPeak = p.payload?.isPeak;

                                    return (
                                        <rect
                                            x={p.x}
                                            y={p.y}
                                            width={p.width}
                                            height={p.height}
                                            rx={4}
                                            ry={4}
                                            fill={
                                                isPeak
                                                    ? 'var(--chart-1)'
                                                    : 'var(--chart-5)'
                                            }
                                        />
                                    );
                                }}
                            />
                        </BarChart>
                    </ChartContainer>
                ) : (
                    <EmptyPlaceholder
                        granularity={meta.granularity}
                        emptyReason={meta.empty_reason}
                        serviceTypeLabel={meta.service_type_label}
                    />
                )}
            </>
        </DashCard>
    );
}

function EmptyPlaceholder({
    granularity,
    emptyReason,
    serviceTypeLabel,
}: {
    granularity: AttendanceTrendGranularity;
    emptyReason: AttendanceTrendMeta['empty_reason'];
    serviceTypeLabel: string | null;
}) {
    const bars = [30, 55, 42, 68, 35, 50, 40];

    return (
        <div className="flex w-full flex-1 flex-col items-center justify-center gap-3 px-5 pt-4 pb-8">
            <div className="flex h-32 w-full max-w-sm items-end gap-1.5">
                {bars.map((h, i) => (
                    <div
                        key={i}
                        className="flex-1 rounded-t-[3px] bg-muted"
                        style={{ height: `${h}%` }}
                    />
                ))}
            </div>
            <p className="text-[12px] text-muted-foreground">
                {emptyReason === 'no_service_type'
                    ? 'Add a service type in your service settings, or create a typed service, to unlock scoped attendance trends.'
                    : `Log a couple of ${
                          serviceTypeLabel ? `${serviceTypeLabel} ` : ''
                      }services to see ${
                          granularity === 'week' ? 'weekly' : 'monthly'
                      } turnout trends here.`}
            </p>
        </div>
    );
}

function GranularityToggle({
    value,
    onChange,
    disabled,
}: {
    value: AttendanceTrendGranularity;
    onChange: (next: AttendanceTrendGranularity) => void;
    disabled?: boolean;
}) {
    const options: { key: AttendanceTrendGranularity; label: string }[] = [
        { key: 'week', label: 'Weekly' },
        { key: 'month', label: 'Monthly' },
    ];

    return (
        <div
            role="tablist"
            aria-label="Trend granularity"
            className={cn(
                'inline-flex rounded-md border border-border bg-card p-0.5 text-[12px] shadow-xs',
                disabled && 'pointer-events-none opacity-60',
            )}
        >
            {options.map((o) => (
                <button
                    key={o.key}
                    type="button"
                    role="tab"
                    aria-selected={value === o.key}
                    disabled={disabled}
                    onClick={() => onChange(o.key)}
                    className={cn(
                        'rounded-[5px] px-2.5 py-1 font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none',
                        value === o.key
                            ? 'bg-primary text-foreground'
                            : 'text-muted-foreground hover:text-secondary',
                    )}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}

function PeakTooltip({
    active,
    payload,
    granularity,
}: {
    active?: boolean;
    payload?: Array<{ payload: AttendanceTrendPoint }>;
    granularity: AttendanceTrendGranularity;
}) {
    if (!active || !payload?.length) {
        return null;
    }

    const d = payload[0].payload;

    return (
        <div
            className="rounded-md px-2.5 py-1.5 text-[11px] shadow-md"
            style={{
                background: 'var(--secondary)',
                color: 'var(--secondary-foreground)',
            }}
        >
            <p className="font-medium tabular-nums">
                {d.label} : {d.avg_present.toLocaleString()}
            </p>
            <p className="mt-0.5 opacity-80">
                {d.services_count} service
                {d.services_count === 1 ? '' : 's'} this {granularity} &middot;{' '}
                {d.avg_rate}% turnout
            </p>
        </div>
    );
}
