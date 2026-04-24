import type { IconSvgElement } from '@hugeicons/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { motion } from 'motion/react';
import React from 'react';
import { Sparkline } from '@/components/dashboard/sparkline';
import { cn } from '@/lib/utils';

interface MetricCardProps {
    index: number;
    label: string;
    value: string;
    icon?: IconSvgElement;
    delta: any;
    series: number[];
    direction: 'up' | 'down';
    accent?: boolean;
}
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function DashCard({
    children,
    headerChildren,
    className,
    containerClassName,
    icon,
    label,
    index = 1,
}: {
    headerChildren?: React.ReactNode;
    icon?: IconSvgElement;
    className?: string;
    containerClassName?: string;
    label?: string;
    children: React.ReactNode;
    index: number;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.28,
                ease: EASE_OUT,
                delay: 0.04 + index * 0.04,
            }}
            className={cn(
                'relative flex flex-col overflow-hidden rounded-xl border border-border bg-neutral-100 p-1 dark:bg-muted',
                containerClassName,
            )}
        >
            <div
                className="absolute inset-0 z-0  dash-grid"
            />

            {headerChildren ? (
                headerChildren
            ) : (
                <header className="flex items-center justify-between p-2 z-20">
                    <p className="text-sm font-medium tracking-widest text-muted-foreground capitalize">
                        {label}
                    </p>
                    <HugeiconsIcon
                        icon={icon as IconSvgElement}
                        className="size-4 text-muted-foreground"
                        aria-hidden
                    />
                </header>
            )}
            <div
                className={cn(
                    'flex items-end h-full w-full justify-between gap-3 rounded-xl bg-card p-4 pt-8 relative',
                    className,
                )}
            >
                {children}
            </div>
        </motion.div>
    );
}

export function MetricCard({
    index,
    label,
    value,
    delta,
    icon,
    series,
    direction,
}: MetricCardProps) {
    return (
        <DashCard index={index} label={label} icon={icon}>
            <div className="min-w-0">
                <p className="font-heading text-[30px] leading-none font-semibold tracking-tight tabular-nums">
                    {value}
                </p>
                <p className="mt-2 text-[11px] text-muted-foreground">
                    <span
                        className={cn(
                            'tabular-nums',
                            direction === 'up'
                                ? 'text-foreground/80'
                                : 'text-foreground/80',
                        )}
                    >
                        {delta}
                    </span>
                </p>
            </div>
            <Sparkline series={series} direction={direction} />
        </DashCard>
    );
}
