import { Add01Icon, Download04Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { DashCard } from '@/components/dashboard/metric-card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const EYEBROW_TEXT =
    'text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase';
const HELPER_TEXT = 'text-sm leading-5 text-muted-foreground';

export interface EntityHeaderSegment {
    key: string;
    label: string;
    value: number;
    accent?: boolean;
}

export interface EntityHeaderMetric {
    key: string;
    label: string;
    value: number;
    helper: string;
}

interface EntityPageHeaderProps {
    title: string;
    description: string;
    snapshotLabel: string;
    total: number;
    totalLabel: string;
    helperBadge: string;
    segments: EntityHeaderSegment[];
    metrics: EntityHeaderMetric[];
    canCreate?: boolean;
    createLabel?: string;
    onAdd?: () => void;
    canExport?: boolean;
    exportLabel?: string;
    onExport?: () => void;
}

export function EntityPageHeader({
    title,
    description,
    snapshotLabel,
    total,
    totalLabel,
    helperBadge,
    segments,
    metrics,
    canCreate = false,
    createLabel = 'Add',
    onAdd,
    canExport = false,
    exportLabel = 'Export',
    onExport,
}: EntityPageHeaderProps) {
    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="font-heading text-2xl font-semibold tracking-tight">
                        {title}
                    </h1>
                    <p className={cn(HELPER_TEXT, 'max-w-[58ch]')}>
                        {description}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {canExport && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={onExport}
                            className="gap-2 transition-[transform,background] duration-150 hover:-translate-y-px active:scale-[0.98]"
                        >
                            <HugeiconsIcon
                                icon={Download04Icon}
                                className="size-4"
                                aria-hidden
                            />
                            {exportLabel}
                        </Button>
                    )}
                    {canCreate && (
                        <Button
                            size="sm"
                            onClick={onAdd}
                            className="gap-2 transition-[transform,background] duration-150 hover:-translate-y-px active:scale-[0.98]"
                        >
                            <HugeiconsIcon
                                icon={Add01Icon}
                                className="size-4"
                                aria-hidden
                            />
                            {createLabel}
                        </Button>
                    )}
                </div>
            </div>

            <div className="grid gap-3 lg:grid-cols-12">
                <DashCard
                    index={0}
                    containerClassName="lg:col-span-6"
                    className="flex-col items-start justify-start gap-4 p-4 pt-3"
                    headerChildren={
                        <div className="flex w-full items-center justify-between p-2">
                            <div className="flex items-center gap-2">
                                <span
                                    aria-hidden
                                    className="size-1.5 rounded-full"
                                    style={{ background: 'var(--chart-1)' }}
                                />
                                <p className={EYEBROW_TEXT}>{snapshotLabel}</p>
                            </div>
                        </div>
                    }
                >
                    <div className="grid w-full gap-3 sm:grid-cols-[1.15fr_0.85fr]">
                        <div>
                            <p className="font-heading text-4xl leading-none font-semibold tracking-tight tabular-nums">
                                {total.toLocaleString()}
                            </p>
                            <p className={cn(HELPER_TEXT, 'mt-1')}>
                                {totalLabel}
                            </p>
                            <p className="mt-3 inline-flex rounded-md bg-foreground/5 px-2 py-1 text-xs font-medium text-muted-foreground">
                                {helperBadge}
                            </p>
                        </div>

                        <dl className="grid grid-cols-1 gap-1.5 text-xs sm:text-sm">
                            {segments.map((segment, index) => (
                                <div
                                    key={segment.key}
                                    className="flex items-center justify-between rounded-md border border-border/60 bg-background/70 px-2.5 py-1.5"
                                >
                                    <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                                        <span
                                            aria-hidden
                                            className="size-1.5 rounded-full"
                                            style={{
                                                background: segmentColor(
                                                    segment,
                                                    index,
                                                ),
                                            }}
                                        />
                                        {segment.label}
                                    </dt>
                                    <dd className="font-medium text-foreground tabular-nums">
                                        {segment.value.toLocaleString()}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </DashCard>

                <div className="grid gap-3 sm:grid-cols-3 lg:col-span-6">
                    {metrics.map((metric, index) => (
                        <DashCard
                            key={metric.key}
                            index={index + 2}
                            containerClassName="h-full"
                            headerChildren={
                                <p className={cn(EYEBROW_TEXT, 'p-2')}>
                                    {metric.label}
                                </p>
                            }
                            className="flex-1 grow basis-0"
                        >
                            <div className="min-w-full">
                                <p className="font-heading text-2xl leading-none font-semibold tracking-tight tabular-nums">
                                    {metric.value.toLocaleString()}
                                </p>
                                <p className={cn(HELPER_TEXT, 'mt-1.5')}>
                                    {metric.helper}
                                </p>
                            </div>
                        </DashCard>
                    ))}
                </div>
            </div>
        </div>
    );
}

function segmentColor(segment: EntityHeaderSegment, index: number): string {
    if (segment.accent) {
        return 'var(--chart-1)';
    }

    const palette = ['var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)'];

    return palette[index % palette.length];
}
