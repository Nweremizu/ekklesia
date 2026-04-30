import {
    ArrowLeft01Icon,
    ArrowReloadHorizontalIcon,
    Calendar01Icon,
    CheckmarkCircle02Icon,
    FingerPrintIcon,
    FloppyDiskIcon,
    UserGroupIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import type { IconSvgElement } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import { index } from '@/actions/App/Http/Controllers/AttendanceController';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { ChurchLocalization } from '@/lib/church-localization';
import {
    formatChurchDate,
    formatChurchTime,
    formatChurchWeekday,
} from '@/lib/church-localization';
import { cn } from '@/lib/utils';
import type { AttendanceService, AttendanceSummary } from './types';
import { formatCaptureMode } from './utils';

interface ServiceHeaderProps {
    service: AttendanceService;
    localization: ChurchLocalization;
    captureMode: string;
    summary: AttendanceSummary;
    pendingChanges: number;
    canMark: boolean;
    processing: boolean;
    onSave: () => void;
    onReset: () => void;
}

export function AttendanceServiceHeader({
    service,
    localization,
    captureMode,
    summary,
    pendingChanges,
    canMark,
    processing,
    onSave,
    onReset,
}: ServiceHeaderProps) {
    const serviceDate = new Date(service.service_date);
    const canSave = canMark && pendingChanges > 0 && !processing;

    return (
        <section className="border-b border-border/70 pb-5">
            <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                    <div className="min-w-0">
                        <Link
                            href={index()}
                            prefetch
                            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                            <HugeiconsIcon
                                icon={ArrowLeft01Icon}
                                className="size-4"
                                aria-hidden
                            />
                            All services
                        </Link>

                        <div className="mt-3 flex flex-wrap items-center gap-2.5">
                            <h1 className="font-heading text-[1.85rem] font-semibold tracking-tight text-foreground md:text-[2.2rem]">
                                {service.name}
                            </h1>
                            <Badge
                                variant="outline"
                                className="rounded-full border-border/70 px-3 py-1 text-[0.78rem]"
                            >
                                {service.service_type}
                            </Badge>
                            <Badge
                                variant="secondary"
                                className="rounded-full px-3 py-1 text-[0.78rem]"
                            >
                                {formatCaptureMode(captureMode)}
                            </Badge>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                            <InlineMeta
                                icon={Calendar01Icon}
                                label={`${formatChurchWeekday(serviceDate, localization)}, ${formatChurchDate(serviceDate, localization)}`}
                            />
                            <InlineMeta
                                icon={FingerPrintIcon}
                                label={formatChurchTime(
                                    serviceDate,
                                    localization,
                                )}
                            />
                        </div>
                    </div>

                    {canMark && (
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                id="attendance-reset-changes"
                                type="button"
                                variant="ghost"
                                size="lg"
                                onClick={onReset}
                                disabled={pendingChanges === 0 || processing}
                                className="h-10 rounded-full px-4"
                            >
                                <HugeiconsIcon
                                    icon={ArrowReloadHorizontalIcon}
                                    className="size-4"
                                    aria-hidden
                                />
                                Reset
                            </Button>
                            <Button
                                id="attendance-save-changes"
                                type="button"
                                size="lg"
                                onClick={onSave}
                                disabled={!canSave}
                                className="h-10 rounded-full px-4"
                            >
                                <HugeiconsIcon
                                    icon={FloppyDiskIcon}
                                    className="size-4"
                                    aria-hidden
                                />
                                {processing ? 'Saving...' : 'Save changes'}
                            </Button>
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap items-start gap-x-8 gap-y-4">
                    <SummaryMetric
                        icon={UserGroupIcon}
                        label="Roster"
                        value={summary.total.toLocaleString()}
                        helper="Eligible members"
                    />
                    <SummaryMetric
                        icon={FingerPrintIcon}
                        label="Marked"
                        value={summary.marked.toLocaleString()}
                        helper="Statuses recorded"
                    />
                    <SummaryMetric
                        icon={Calendar01Icon}
                        label="Attending"
                        value={summary.attending.toLocaleString()}
                        helper="Present or late"
                    />
                    <SummaryMetric
                        icon={
                            pendingChanges > 0
                                ? FloppyDiskIcon
                                : CheckmarkCircle02Icon
                        }
                        label="Draft"
                        value={pendingChanges.toLocaleString()}
                        helper={
                            pendingChanges > 0
                                ? 'Unsaved changes'
                                : 'Everything saved'
                        }
                        emphasized={pendingChanges > 0}
                    />
                </div>
            </div>
        </section>
    );
}

function InlineMeta({
    icon: Icon,
    label,
}: {
    icon: IconSvgElement;
    label: string;
}) {
    return (
        <span className="inline-flex items-center gap-2">
            <HugeiconsIcon
                icon={Icon}
                className="size-4 text-muted-foreground"
                aria-hidden
            />
            <span>{label}</span>
        </span>
    );
}

function SummaryMetric({
    icon: Icon,
    label,
    value,
    helper,
    emphasized = false,
}: {
    icon: IconSvgElement;
    label: string;
    value: string;
    helper: string;
    emphasized?: boolean;
}) {
    return (
        <div className="min-w-[8rem]">
            <div className="inline-flex items-center gap-2">
                <HugeiconsIcon
                    icon={Icon}
                    className={cn(
                        'size-4',
                        emphasized ? 'text-primary' : 'text-muted-foreground',
                    )}
                    aria-hidden
                />
                <p className="text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                    {label}
                </p>
            </div>
            <p
                className={cn(
                    'mt-1 font-heading text-2xl font-semibold tracking-tight tabular-nums',
                    emphasized ? 'text-primary' : 'text-foreground',
                )}
            >
                {value}
            </p>
            <p className="text-sm text-muted-foreground">{helper}</p>
        </div>
    );
}
