'use client';

import {
    ArrowLeft02Icon,
    Check,
    ChevronRight,
    FilterIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { SIZE_OPTIONS, STATUS_OPTIONS } from '@/components/families/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import type { FamilyFilters } from '@/types/families';

interface Props {
    filters: FamilyFilters;
    onChange: (next: FamilyFilters) => void;
    onClear: () => void;
}

type FilterKey = keyof FamilyFilters;
type Screen = null | 'status' | 'size';

const layoutTransition = {
    type: 'spring' as const,
    stiffness: 230,
    damping: 30,
    mass: 0.95,
};

const screenTransition = {
    type: 'spring' as const,
    stiffness: 280,
    damping: 32,
    mass: 0.9,
};

const checkTransition = {
    type: 'spring' as const,
    stiffness: 500,
    damping: 30,
};

export function FilterMenu({ filters, onChange, onClear }: Props) {
    const [screen, setScreen] = useState<Screen>(null);
    const [direction, setDirection] = useState(1);

    const activeCount = (['status', 'state', 'size'] as FilterKey[]).filter(
        (key) => Boolean(filters[key]),
    ).length;

    const patch = <K extends FilterKey>(
        key: K,
        value: FamilyFilters[K] | null,
    ) => {
        onChange({ ...filters, [key]: value || null });
    };

    const goTo = (nextScreen: Screen) => {
        setDirection(1);
        setScreen(nextScreen);
    };

    const goBack = () => {
        setDirection(-1);
        setScreen(null);
    };

    const screenMotion = {
        initial: { x: direction > 0 ? 22 : -22, opacity: 0 },
        animate: { x: 0, opacity: 1 },
        exit: { x: direction > 0 ? -22 : 22, opacity: 0 },
    };

    const detailConfig: Record<
        Exclude<Screen, null>,
        {
            label: string;
            options: { value: string; label: string }[];
            key: 'status' | 'size';
        }
    > = {
        status: {
            label: 'Status',
            options: STATUS_OPTIONS,
            key: 'status',
        },
        size: {
            label: 'Family size',
            options: SIZE_OPTIONS,
            key: 'size',
        },
    };

    const statusSummary = filters.status
        ? (STATUS_OPTIONS.find((option) => option.value === filters.status)
              ?.label ?? null)
        : null;
    const sizeSummary = filters.size
        ? (SIZE_OPTIONS.find((option) => option.value === filters.size)
              ?.label ?? null)
        : null;

    return (
        <Popover>
            <PopoverTrigger>
                <Button variant="outline" size="lg" className="gap-2">
                    <HugeiconsIcon
                        icon={FilterIcon}
                        className="size-4"
                        aria-hidden
                    />
                    <span>Filter</span>
                    {activeCount > 0 && (
                        <motion.span
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={checkTransition}
                            className="ml-0.5 inline-flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground"
                        >
                            {activeCount}
                        </motion.span>
                    )}
                </Button>
            </PopoverTrigger>

            <PopoverContent align="end" className="w-72 overflow-hidden p-0">
                <motion.div
                    layout
                    transition={layoutTransition}
                    className="relative overflow-hidden"
                >
                    <AnimatePresence
                        mode="wait"
                        initial={false}
                        custom={direction}
                    >
                        {screen === null ? (
                            <motion.div
                                key="home"
                                custom={direction}
                                initial={screenMotion.initial}
                                animate={screenMotion.animate}
                                exit={screenMotion.exit}
                                transition={screenTransition}
                                className="flex flex-col"
                            >
                                <div className="flex shrink-0 items-center justify-between px-4 py-3">
                                    <p className="text-sm font-semibold">
                                        Filter families
                                    </p>
                                    {activeCount > 0 && (
                                        <button
                                            type="button"
                                            onClick={onClear}
                                            className="text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                                        >
                                            Clear all
                                        </button>
                                    )}
                                </div>

                                <Separator />

                                <div className="max-h-[52vh] overflow-y-auto py-1">
                                    <div className="p-1 px-1.5 pt-0">
                                        <button
                                            type="button"
                                            onClick={() => goTo('status')}
                                            className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 transition-colors hover:bg-muted/50"
                                        >
                                            <span className="text-sm font-medium">
                                                Status
                                            </span>
                                            <div className="flex items-center gap-2">
                                                {statusSummary && (
                                                    <span className="text-xs text-muted-foreground">
                                                        {statusSummary}
                                                    </span>
                                                )}
                                                <HugeiconsIcon
                                                    icon={ChevronRight}
                                                    className="size-4 text-muted-foreground"
                                                    aria-hidden
                                                />
                                            </div>
                                        </button>
                                    </div>

                                    <div className="p-1 px-1.5 pt-0">
                                        <button
                                            type="button"
                                            onClick={() => goTo('size')}
                                            className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 transition-colors hover:bg-muted/50"
                                        >
                                            <span className="text-sm font-medium">
                                                Family size
                                            </span>
                                            <div className="flex items-center gap-2">
                                                {sizeSummary && (
                                                    <span className="text-xs text-muted-foreground">
                                                        {sizeSummary}
                                                    </span>
                                                )}
                                                <HugeiconsIcon
                                                    icon={ChevronRight}
                                                    className="size-4 text-muted-foreground"
                                                    aria-hidden
                                                />
                                            </div>
                                        </button>
                                    </div>

                                    <div className="px-4 py-3">
                                        <Label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                                            State
                                        </Label>
                                        <Input
                                            placeholder="Any state"
                                            value={filters.state ?? ''}
                                            onChange={(event) =>
                                                patch(
                                                    'state',
                                                    event.target.value || null,
                                                )
                                            }
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key={screen}
                                custom={direction}
                                initial={screenMotion.initial}
                                animate={screenMotion.animate}
                                exit={screenMotion.exit}
                                transition={screenTransition}
                                className="flex flex-col"
                            >
                                <div className="flex shrink-0 items-center gap-2 px-3 py-3">
                                    <button
                                        type="button"
                                        onClick={goBack}
                                        className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                        aria-label="Back"
                                    >
                                        <HugeiconsIcon
                                            icon={ArrowLeft02Icon}
                                            className="size-4"
                                        />
                                    </button>
                                    <p className="text-sm font-semibold">
                                        {detailConfig[screen].label}
                                    </p>
                                </div>

                                <Separator />

                                <div className="max-h-[52vh] overflow-y-auto py-1">
                                    {detailConfig[screen].options.map(
                                        (option) => {
                                            const selected =
                                                filters[
                                                    detailConfig[screen].key
                                                ] === option.value;

                                            return (
                                                <div
                                                    key={option.value}
                                                    className="p-1 px-1.5 pt-0"
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            patch(
                                                                detailConfig[
                                                                    screen
                                                                ].key,
                                                                selected
                                                                    ? null
                                                                    : (option.value as never),
                                                            )
                                                        }
                                                        className={[
                                                            'flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm transition-colors',
                                                            selected
                                                                ? 'bg-primary/5 font-semibold text-primary'
                                                                : 'font-normal text-foreground hover:bg-muted/50',
                                                        ].join(' ')}
                                                    >
                                                        <span>
                                                            {option.label}
                                                        </span>
                                                        <AnimatePresence>
                                                            {selected && (
                                                                <motion.span
                                                                    key="check"
                                                                    initial={{
                                                                        scale: 0,
                                                                        opacity: 0,
                                                                    }}
                                                                    animate={{
                                                                        scale: 1,
                                                                        opacity: 1,
                                                                    }}
                                                                    exit={{
                                                                        scale: 0,
                                                                        opacity: 0,
                                                                    }}
                                                                    transition={
                                                                        checkTransition
                                                                    }
                                                                >
                                                                    <HugeiconsIcon
                                                                        icon={
                                                                            Check
                                                                        }
                                                                        className="size-4 text-primary"
                                                                    />
                                                                </motion.span>
                                                            )}
                                                        </AnimatePresence>
                                                    </button>
                                                </div>
                                            );
                                        },
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </PopoverContent>
        </Popover>
    );
}
