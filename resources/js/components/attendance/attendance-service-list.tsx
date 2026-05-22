import {
    ArrowRight01Icon,
    CalendarCheckIn01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import { motion, useReducedMotion } from 'motion/react';
import { show } from '@/actions/App/Http/Controllers/AttendanceController';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from '@/components/ui/empty';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    formatChurchDate,
    formatChurchWeekday,
} from '@/lib/church-localization';
import type { ChurchLocalization } from '@/lib/church-localization';
import { cn } from '@/lib/utils';
import {
    lockMetaCopy,
    lockStateClassName,
    lockStateLabel,
} from './lock-utils';
import type { Service } from './types';

interface AttendanceServiceListProps {
    services: Service[];
    localization: ChurchLocalization;
    maxPresent: number;
    hasActiveFilters: boolean;
    canCreate: boolean;
    onCreate: () => void;
    onClearFilters: () => void;
}

export function AttendanceServiceList({
    services,
    localization,
    maxPresent,
    hasActiveFilters,
    canCreate,
    onCreate,
    onClearFilters,
}: AttendanceServiceListProps) {
    if (services.length === 0) {
        return (
            <Empty className="rounded-[2rem] border border-dashed border-foreground/15 bg-card/40 py-14">
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <HugeiconsIcon
                            icon={CalendarCheckIn01Icon}
                            className="size-4"
                            aria-hidden
                        />
                    </EmptyMedia>
                    <EmptyTitle>
                        {hasActiveFilters
                            ? 'No services match these filters'
                            : 'No services yet'}
                    </EmptyTitle>
                    <EmptyDescription>
                        {hasActiveFilters
                            ? 'Try a different search or reset the quick filters to see all services.'
                            : 'Create your first service to begin tracking attendance records.'}
                    </EmptyDescription>
                </EmptyHeader>

                <EmptyContent>
                    {hasActiveFilters ? (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={onClearFilters}
                        >
                            Clear filters
                        </Button>
                    ) : (
                        canCreate && (
                            <Button type="button" size="sm" onClick={onCreate}>
                                <HugeiconsIcon
                                    icon={CalendarCheckIn01Icon}
                                    className="size-4"
                                    aria-hidden
                                />
                                New service
                            </Button>
                        )
                    )}
                </EmptyContent>
            </Empty>
        );
    }

    return (
        <>
            <div className="hidden overflow-hidden rounded-xl border border-border/60 bg-card shadow-sm ring-1 ring-foreground/5 ring-inset md:block">
                <Table>
                    <TableHeader>
                        <TableRow className="hover:bg-transparent">
                            <TableHead className="pl-6">Service</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">
                                Attended
                            </TableHead>
                            <TableHead>Relative turnout</TableHead>
                            <TableHead className="pr-6">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {services.map((service) => (
                            <AttendanceTableRow
                                key={service.id}
                                service={service}
                                localization={localization}
                                maxPresent={maxPresent}
                            />
                        ))}
                    </TableBody>
                </Table>
            </div>

            <div className="grid gap-3 md:hidden">
                {services.map((service, index) => (
                    <AttendanceCard
                        key={service.id}
                        service={service}
                        localization={localization}
                        maxPresent={maxPresent}
                        index={index}
                    />
                ))}
            </div>
        </>
    );
}

function AttendanceTableRow({
    service,
    localization,
    maxPresent,
}: {
    service: Service;
    localization: ChurchLocalization;
    maxPresent: number;
}) {
    const serviceDate = new Date(service.service_date);
    const turnoutStrength =
        maxPresent > 0
            ? Math.round((service.present_count / maxPresent) * 100)
            : 0;

    return (
        <TableRow className="group">
            <TableCell className="pl-6">
                <Link
                    href={show(service.id)}
                    prefetch
                    className="block min-w-0"
                >
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <p className="truncate font-medium tracking-tight transition-colors group-hover:text-foreground">
                                {service.name}
                            </p>
                            <ServiceTypeChip value={service.service_type} />
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Service day:{' '}
                            {formatChurchWeekday(serviceDate, localization)}
                        </p>
                    </div>
                </Link>
            </TableCell>

            <TableCell className="text-sm text-muted-foreground tabular-nums">
                <Link href={show(service.id)} prefetch className="block">
                    {formatChurchDate(serviceDate, localization)}
                </Link>
            </TableCell>

            <TableCell className="text-right tabular-nums">
                <Link href={show(service.id)} prefetch className="block">
                    <span className="font-medium">
                        {service.present_count.toLocaleString()}
                    </span>
                </Link>
            </TableCell>

            <TableCell>
                <Link href={show(service.id)} prefetch className="block">
                    <TurnoutMeter value={turnoutStrength} compact />
                </Link>
            </TableCell>

            <TableCell className="pr-6">
                <Link href={show(service.id)} prefetch className="block">
                    <div className="flex items-center justify-between gap-3">
                        <div className="space-y-1">
                            <Badge
                                variant="outline"
                                className={cn(
                                    'rounded-full px-2.5 py-0.5',
                                    lockStateClassName(service.lock_state),
                                )}
                            >
                                {lockStateLabel(service.lock_state)}
                            </Badge>
                            <p className="text-xs text-muted-foreground">
                                {
                                    lockMetaCopy(service, localization).detail
                                        .split('. ')[0]
                                }
                            </p>
                        </div>
                        <span
                            aria-label={`Open attendance for ${service.name}`}
                            className={cn(
                                buttonVariants({
                                    variant: 'ghost',
                                    size: 'icon-sm',
                                }),
                                'transition-[transform,background] duration-150 hover:-translate-y-px',
                            )}
                        >
                            <HugeiconsIcon
                                icon={ArrowRight01Icon}
                                className="size-4"
                                aria-hidden
                            />
                        </span>
                    </div>
                </Link>
            </TableCell>
        </TableRow>
    );
}

function AttendanceCard({
    service,
    localization,
    maxPresent,
    index,
}: {
    service: Service;
    localization: ChurchLocalization;
    maxPresent: number;
    index: number;
}) {
    const serviceDate = new Date(service.service_date);
    const turnoutStrength =
        maxPresent > 0
            ? Math.round((service.present_count / maxPresent) * 100)
            : 0;
    const shouldReduceMotion = useReducedMotion();

    return (
        <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 8 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={
                shouldReduceMotion
                    ? undefined
                    : {
                          duration: 0.22,
                          delay: index * 0.03,
                          ease: [0.22, 1, 0.36, 1],
                      }
            }
        >
            <Link
                href={show(service.id)}
                prefetch
                className="group block rounded-[1.6rem] border border-border/65 bg-card px-4 py-4 shadow-sm transition-[transform,box-shadow,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px hover:border-foreground/15 hover:shadow-[0_18px_28px_-24px_color-mix(in_oklab,var(--foreground)_22%,transparent)]"
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-medium tracking-tight">
                                {service.name}
                            </p>
                            <ServiceTypeChip value={service.service_type} />
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                            {formatChurchDate(serviceDate, localization)}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                            <Badge
                                variant="outline"
                                className={cn(
                                    'rounded-full px-2.5 py-0.5',
                                    lockStateClassName(service.lock_state),
                                )}
                            >
                                {lockStateLabel(service.lock_state)}
                            </Badge>
                            <p className="text-xs text-muted-foreground">
                                {lockMetaCopy(service, localization).detail}
                            </p>
                        </div>
                    </div>
                    <HugeiconsIcon
                        icon={ArrowRight01Icon}
                        className="mt-0.5 size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-foreground"
                        aria-hidden
                    />
                </div>

                <div className="mt-4 flex items-end justify-between gap-4">
                    <div>
                        <p className="text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                            Attended
                        </p>
                        <p className="mt-1 font-heading text-2xl leading-none font-semibold tracking-tight tabular-nums">
                            {service.present_count.toLocaleString()}
                        </p>
                    </div>

                    <div className="min-w-30">
                        <TurnoutMeter value={turnoutStrength} />
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}

function TurnoutMeter({
    value,
    compact = false,
}: {
    value: number;
    compact?: boolean;
}) {
    return (
        <div className="flex items-center gap-2">
            <div
                className={cn(
                    'overflow-hidden rounded-full bg-foreground/10',
                    compact ? 'h-1.5 w-24' : 'h-1.5 w-full',
                )}
            >
                <span
                    className="block h-full rounded-full bg-chart-1/80 transition-[width] duration-300"
                    style={{ width: `${value}%` }}
                />
            </div>
            <span className="text-xs text-muted-foreground tabular-nums">
                {compact ? `${value}%` : `${value}% of peak`}
            </span>
        </div>
    );
}

function ServiceTypeChip({ value }: { value: string }) {
    return (
        <span className="inline-flex shrink-0 items-center rounded-full bg-secondary/20 px-2 py-0.5 text-[10px] font-medium tracking-[0.08em] text-secondary-foreground/85 uppercase">
            {value}
        </span>
    );
}
