import {
    ArrowLeft01Icon,
    ArrowReloadHorizontalIcon,
    Calendar01Icon,
    CheckmarkCircle02Icon,
    FingerPrintIcon,
    FloppyDiskIcon,
    LockIcon,
    UserGroupIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import type { IconSvgElement } from '@hugeicons/react';
import { Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import {
    clearLockOverride,
    index,
    startLockOverride,
} from '@/actions/App/Http/Controllers/AttendanceController';
import {
    lockMetaCopy,
    lockStateClassName,
    lockStateLabel,
} from '@/components/attendance/lock-utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
    NativeSelect,
    NativeSelectOption,
} from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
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
    canOverrideLock: boolean;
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
    canOverrideLock,
    processing,
    onSave,
    onReset,
}: ServiceHeaderProps) {
    const serviceDate = new Date(service.service_date);
    const canSave = canMark && pendingChanges > 0 && !processing;
    const [overrideDialogOpen, setOverrideDialogOpen] = useState(false);
    const overrideForm = useForm({
        duration_minutes: '30',
        reason: '',
    });
    const lockCopy = lockMetaCopy(service, localization);

    const handleStartOverride = () => {
        overrideForm.transform((data) => ({
            ...data,
            duration_minutes: Number(data.duration_minutes),
        }));

        overrideForm.post(startLockOverride.url(service.id), {
            preserveScroll: true,
            onSuccess: () => {
                setOverrideDialogOpen(false);
                overrideForm.reset();
            },
        });
    };

    const handleClearOverride = () => {
        router.delete(clearLockOverride.url(service.id), {
            preserveScroll: true,
        });
    };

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
                            <Badge
                                variant="outline"
                                className={cn(
                                    'rounded-full px-3 py-1 text-[0.78rem]',
                                    lockStateClassName(service.lock_state),
                                )}
                            >
                                {lockStateLabel(service.lock_state)}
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

                    {(canMark || canOverrideLock) && (
                        <div className="flex flex-wrap items-center gap-2">
                            {canMark ? (
                                <>
                                    <Button
                                        id="attendance-reset-changes"
                                        type="button"
                                        variant="ghost"
                                        size="lg"
                                        onClick={onReset}
                                        disabled={
                                            pendingChanges === 0 || processing
                                        }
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
                                        {processing
                                            ? 'Saving...'
                                            : 'Save changes'}
                                    </Button>
                                </>
                            ) : null}

                            {canOverrideLock && service.lock_state === 'locked' ? (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="lg"
                                    onClick={() => setOverrideDialogOpen(true)}
                                    className="h-10 rounded-full px-4"
                                >
                                    <HugeiconsIcon
                                        icon={LockIcon}
                                        className="size-4"
                                        aria-hidden
                                    />
                                    Unlock temporarily
                                </Button>
                            ) : null}

                            {canOverrideLock &&
                            service.lock_state === 'override' ? (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="lg"
                                    onClick={handleClearOverride}
                                    className="h-10 rounded-full px-4"
                                >
                                    <HugeiconsIcon
                                        icon={LockIcon}
                                        className="size-4"
                                        aria-hidden
                                    />
                                    Restore lock
                                </Button>
                            ) : null}
                        </div>
                    )}
                </div>

                <Alert
                    className={cn(
                        'border px-4 py-3',
                        lockStateClassName(service.lock_state),
                    )}
                >
                    <HugeiconsIcon icon={LockIcon} className="size-4" />
                    <AlertTitle>{lockCopy.title}</AlertTitle>
                    <AlertDescription>{lockCopy.detail}</AlertDescription>
                </Alert>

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

            <Dialog
                open={overrideDialogOpen}
                onOpenChange={setOverrideDialogOpen}
            >
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Temporary unlock</DialogTitle>
                        <DialogDescription>
                            Allow short-lived corrections to a locked attendance
                            roster. This should only be used for verified
                            reconciliation work.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="attendance_override_duration">
                                Unlock duration
                            </Label>
                            <NativeSelect
                                id="attendance_override_duration"
                                className="w-full"
                                value={overrideForm.data.duration_minutes}
                                onChange={(event) =>
                                    overrideForm.setData(
                                        'duration_minutes',
                                        event.target.value,
                                    )
                                }
                                disabled={overrideForm.processing}
                            >
                                <NativeSelectOption value="15">
                                    15 minutes
                                </NativeSelectOption>
                                <NativeSelectOption value="30">
                                    30 minutes
                                </NativeSelectOption>
                                <NativeSelectOption value="45">
                                    45 minutes
                                </NativeSelectOption>
                                <NativeSelectOption value="60">
                                    60 minutes
                                </NativeSelectOption>
                            </NativeSelect>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="attendance_override_reason">
                                Reason
                            </Label>
                            <Textarea
                                id="attendance_override_reason"
                                value={overrideForm.data.reason}
                                onChange={(event) =>
                                    overrideForm.setData(
                                        'reason',
                                        event.target.value,
                                    )
                                }
                                rows={4}
                                maxLength={500}
                                disabled={overrideForm.processing}
                                placeholder="Describe why this roster needs a temporary correction window."
                            />
                            {overrideForm.errors.reason ? (
                                <p className="text-sm text-destructive">
                                    {overrideForm.errors.reason}
                                </p>
                            ) : null}
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOverrideDialogOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            onClick={handleStartOverride}
                            disabled={overrideForm.processing}
                        >
                            {overrideForm.processing
                                ? 'Unlocking...'
                                : 'Unlock roster'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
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
