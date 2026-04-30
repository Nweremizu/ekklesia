import { Add01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import type { AttendanceSummary } from './types';

interface AttendanceOverviewProps {
    summary: AttendanceSummary;
    latestServiceText: string;
    latestServiceHelper: string;
    canCreate: boolean;
    onCreate: () => void;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function AttendanceOverview({
    summary,
    latestServiceText,
    latestServiceHelper,
    canCreate,
    onCreate,
}: AttendanceOverviewProps) {
    return (
        <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: EASE_OUT }}
            className="rounded-[1.75rem] border border-border/60 bg-card/70 px-5 py-5 shadow-sm ring-1 ring-foreground/5 ring-inset md:px-6 md:py-5"
        >
            <div className="flex flex-col gap-4">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="min-w-0">
                            <div className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                                <span
                                    aria-hidden
                                    className="size-1.5 rounded-full bg-chart-1"
                                />
                                Attendance
                            </div>

                            <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground md:text-[2rem]">
                                Attendance
                            </h1>

                            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
                                Review recorded services, scan turnout, and open
                                each attendance roster without losing space to
                                oversized summary blocks.
                            </p>
                        </div>

                        {canCreate && (
                            <Button
                                onClick={onCreate}
                                className="gap-2 shadow-sm transition-[transform,box-shadow] duration-200 hover:-translate-y-px"
                            >
                                <HugeiconsIcon
                                    icon={Add01Icon}
                                    className="size-4"
                                    aria-hidden
                                />
                                New service
                            </Button>
                        )}
                    </div>
                </div>

                <dl className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border/70 pt-4">
                    <CompactStat
                        label="Services"
                        value={summary.totalServices.toLocaleString()}
                        helper={`${summary.servicesThisMonth.toLocaleString()} this month`}
                    />
                    <CompactStat
                        label="Peak turnout"
                        value={summary.maxPresent.toLocaleString()}
                        helper={`${summary.highAttendanceCutoff.toLocaleString()} high-turnout cutoff`}
                    />
                    <CompactStat
                        label="Latest"
                        value={latestServiceText}
                        helper={latestServiceHelper}
                    />
                </dl>
            </div>
        </motion.section>
    );
}

function CompactStat({
    label,
    value,
    helper,
}: {
    label: string;
    value: string;
    helper: string;
}) {
    return (
        <div className="min-w-0">
            <dt className="text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                {label}
            </dt>
            <dd className="mt-1 font-heading text-lg font-semibold tracking-tight text-foreground tabular-nums">
                {value}
            </dd>
            <p className="mt-0.5 text-xs text-muted-foreground">{helper}</p>
        </div>
    );
}
