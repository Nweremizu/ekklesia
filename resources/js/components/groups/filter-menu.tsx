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
import { ACTIVE_OPTIONS, TYPE_OPTIONS } from '@/components/groups/constants';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import type {
    GroupLeaderOption,
    GroupParentOption,
    GroupsFilters,
} from '@/types';

interface Props {
    filters: GroupsFilters;
    parents: GroupParentOption[];
    leaders: GroupLeaderOption[];
    onChange: (next: GroupsFilters) => void;
    onClear: () => void;
}

type FilterKey = keyof GroupsFilters;
type Screen = null | 'type' | 'status';
const ALL = '__all__';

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

export function FilterMenu({
    filters,
    parents,
    leaders,
    onChange,
    onClear,
}: Props) {
    const [screen, setScreen] = useState<Screen>(null);
    const [direction, setDirection] = useState(1);

    const activeCount = (
        ['type', 'is_active', 'parent_group_id', 'leader_id'] as FilterKey[]
    ).filter(
        (key) => filters[key] !== undefined && filters[key] !== null,
    ).length;

    const patch = <K extends FilterKey>(
        key: K,
        value: GroupsFilters[K] | null,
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
        }
    > = {
        type: {
            label: 'Type',
            options: TYPE_OPTIONS.map((option) => ({
                value: option.value,
                label: option.label,
            })),
        },
        status: {
            label: 'Status',
            options: ACTIVE_OPTIONS,
        },
    };

    const typeSummary = filters.type
        ? TYPE_OPTIONS.find((option) => option.value === filters.type)?.label
        : null;

    const statusSummary =
        filters.is_active === null || filters.is_active === undefined
            ? null
            : filters.is_active
              ? 'Active'
              : 'Inactive';
    const selectedParentLabel = filters.parent_group_id
        ? (parents.find((parent) => parent.id === filters.parent_group_id)
              ?.name ?? 'Any parent')
        : 'Any parent';
    const selectedLeaderLabel = filters.leader_id
        ? (leaders.find((leader) => leader.id === filters.leader_id)
              ?.display_name ?? 'Any leader')
        : 'Any leader';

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
                                        Filter groups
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
                                            onClick={() => goTo('type')}
                                            className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 transition-colors hover:bg-muted/50"
                                        >
                                            <span className="text-sm font-medium">
                                                Type
                                            </span>
                                            <div className="flex items-center gap-2">
                                                {typeSummary && (
                                                    <span className="text-xs text-muted-foreground">
                                                        {typeSummary}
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

                                    {parents.length > 0 && (
                                        <div className="px-4 py-3">
                                            <Label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                                                Parent group
                                            </Label>
                                            <Select
                                                value={
                                                    filters.parent_group_id ??
                                                    ALL
                                                }
                                                onValueChange={(value) =>
                                                    patch(
                                                        'parent_group_id',
                                                        value === ALL
                                                            ? null
                                                            : value,
                                                    )
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Any parent">
                                                        {selectedParentLabel}
                                                    </SelectValue>
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value={ALL}>
                                                        Any parent
                                                    </SelectItem>
                                                    {parents.map((parent) => (
                                                        <SelectItem
                                                            key={parent.id}
                                                            value={parent.id}
                                                        >
                                                            {parent.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    )}

                                    {leaders.length > 0 && (
                                        <div className="px-4 py-3">
                                            <Label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                                                Leader
                                            </Label>
                                            <Select
                                                value={filters.leader_id ?? ALL}
                                                onValueChange={(value) =>
                                                    patch(
                                                        'leader_id',
                                                        value === ALL
                                                            ? null
                                                            : value,
                                                    )
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Any leader">
                                                        {selectedLeaderLabel}
                                                    </SelectValue>
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value={ALL}>
                                                        Any leader
                                                    </SelectItem>
                                                    {leaders.map((leader) => (
                                                        <SelectItem
                                                            key={leader.id}
                                                            value={leader.id}
                                                        >
                                                            {
                                                                leader.display_name
                                                            }
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    )}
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
                                                screen === 'type'
                                                    ? filters.type ===
                                                      option.value
                                                    : (filters.is_active ===
                                                      true
                                                          ? 'true'
                                                          : filters.is_active ===
                                                              false
                                                            ? 'false'
                                                            : null) ===
                                                      option.value;

                                            return (
                                                <div
                                                    key={option.value}
                                                    className="p-1 px-1.5 pt-0"
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (
                                                                screen ===
                                                                'type'
                                                            ) {
                                                                patch(
                                                                    'type',
                                                                    selected
                                                                        ? null
                                                                        : (option.value as GroupsFilters['type']),
                                                                );

                                                                return;
                                                            }

                                                            patch(
                                                                'is_active',
                                                                selected
                                                                    ? null
                                                                    : option.value ===
                                                                          'true',
                                                            );
                                                        }}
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
