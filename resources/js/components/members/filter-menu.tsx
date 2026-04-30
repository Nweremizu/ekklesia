import {
    ArrowLeft02Icon,
    Check,
    ChevronRight,
    FilterIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { DateRange } from 'react-day-picker';
import {
    formatIsoDate,
    formatJoinedSummary,
    GENDER_OPTIONS,
    hasJoinedFilter,
    JOINED_PRESET_OPTIONS,
    STATUS_OPTIONS,
    toDateRange,
    toIsoDate,
    TYPE_OPTIONS,
} from '@/components/members/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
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
    FamilyOption,
    GroupOption,
    JoinedDatePreset,
    MembersFilters,
} from '@/types';

interface Props {
    filters: MembersFilters;
    groups: GroupOption[];
    families: FamilyOption[];
    onChange: (next: MembersFilters) => void;
    onClear: () => void;
}

type FilterKey = keyof MembersFilters;
type Screen = null | 'status' | 'type' | 'gender' | 'joined';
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

export function FilterMenu({
    filters,
    groups,
    families,
    onChange,
    onClear,
}: Props) {
    const [screen, setScreen] = useState<Screen>(null);
    const [direction, setDirection] = useState(1);
    const [customRange, setCustomRange] = useState<DateRange | undefined>(() =>
        toDateRange(filters.joined_from, filters.joined_to),
    );

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCustomRange(toDateRange(filters.joined_from, filters.joined_to));
    }, [filters.joined_from, filters.joined_to]);

    const activeCount =
        (
            ['status', 'type', 'gender', 'group_id', 'family_id'] as FilterKey[]
        ).filter((key) => Boolean(filters[key])).length +
        (hasJoinedFilter(filters) ? 1 : 0);

    const patch = <K extends FilterKey>(
        key: K,
        value: MembersFilters[K] | null,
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
        Exclude<Screen, null | 'joined'>,
        {
            label: string;
            options: { value: string; label: string }[];
            key: FilterKey;
        }
    > = {
        status: { label: 'Status', options: STATUS_OPTIONS, key: 'status' },
        type: { label: 'Type', options: TYPE_OPTIONS, key: 'type' },
        gender: { label: 'Gender', options: GENDER_OPTIONS, key: 'gender' },
    };

    const selectJoinedPreset = (
        preset: Exclude<JoinedDatePreset, 'custom'>,
    ) => {
        onChange({
            ...filters,
            joined_period: preset,
            joined_from: null,
            joined_to: null,
        });
    };

    const applyCustomRange = () => {
        if (!customRange?.from || !customRange.to) {
            return;
        }

        onChange({
            ...filters,
            joined_period: 'custom',
            joined_from: toIsoDate(customRange.from),
            joined_to: toIsoDate(customRange.to),
        });
    };

    const clearJoined = () => {
        setCustomRange(undefined);
        onChange({
            ...filters,
            joined_period: null,
            joined_from: null,
            joined_to: null,
        });
    };

    const joinedSummary = formatJoinedSummary(filters);
    const selectedGroupLabel = filters.group_id
        ? (groups.find((group) => group.id === filters.group_id)?.name ??
          'Any group')
        : 'Any group';
    const selectedFamilyLabel = filters.family_id
        ? (families.find((family) => family.id === filters.family_id)?.name ??
          'Any family')
        : 'Any family';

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
                            transition={{
                                type: 'spring',
                                stiffness: 500,
                                damping: 30,
                            }}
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
                                        Filter members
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
                                    {(
                                        ['status', 'type', 'gender'] as Exclude<
                                            Screen,
                                            null | 'joined'
                                        >[]
                                    ).map((key) => {
                                        const { label } = detailConfig[key];
                                        const active = filters[
                                            key as FilterKey
                                        ] as string | null;

                                        return (
                                            <div
                                                key={key}
                                                className="p-1 px-1.5 pt-0"
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => goTo(key)}
                                                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 transition-colors hover:bg-muted/50"
                                                >
                                                    <span className="text-sm font-medium">
                                                        {label}
                                                    </span>
                                                    <div className="flex items-center gap-2">
                                                        {active && (
                                                            <span className="text-xs text-muted-foreground capitalize">
                                                                {active}
                                                            </span>
                                                        )}
                                                        <HugeiconsIcon
                                                            icon={ChevronRight}
                                                            className="size-4 text-muted-foreground"
                                                        />
                                                    </div>
                                                </button>
                                            </div>
                                        );
                                    })}

                                    <div className="p-1 px-1.5 pt-0">
                                        <button
                                            type="button"
                                            onClick={() => goTo('joined')}
                                            className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 transition-colors hover:bg-muted/50"
                                        >
                                            <span className="text-sm font-medium">
                                                Date joined
                                            </span>
                                            <div className="flex items-center gap-2">
                                                {joinedSummary && (
                                                    <span className="text-xs text-muted-foreground">
                                                        {joinedSummary}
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

                                    {groups.length > 0 && (
                                        <div className="px-4 py-3">
                                            <Label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                                                Group
                                            </Label>
                                            <Select
                                                value={filters.group_id ?? ALL}
                                                onValueChange={(value) =>
                                                    patch(
                                                        'group_id',
                                                        value === ALL
                                                            ? null
                                                            : value,
                                                    )
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Any group">
                                                        {selectedGroupLabel}
                                                    </SelectValue>
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value={ALL}>
                                                        Any group
                                                    </SelectItem>
                                                    {groups.map((group) => (
                                                        <SelectItem
                                                            key={group.id}
                                                            value={group.id}
                                                        >
                                                            {group.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    )}

                                    {families.length > 0 && (
                                        <div className="px-4 py-3">
                                            <Label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                                                Family
                                            </Label>
                                            <Select
                                                value={filters.family_id ?? ALL}
                                                onValueChange={(value) =>
                                                    patch(
                                                        'family_id',
                                                        value === ALL
                                                            ? null
                                                            : value,
                                                    )
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Any family">
                                                        {selectedFamilyLabel}
                                                    </SelectValue>
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value={ALL}>
                                                        Any family
                                                    </SelectItem>
                                                    {families.map((family) => (
                                                        <SelectItem
                                                            key={family.id}
                                                            value={family.id}
                                                        >
                                                            {family.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ) : screen === 'joined' ? (
                            <motion.div
                                key="joined"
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
                                        Date joined
                                    </p>
                                </div>

                                <Separator />

                                <div className="max-h-[60vh] overflow-y-auto px-2 py-2">
                                    <div className="space-y-1">
                                        <p className="px-2 text-xs font-medium text-muted-foreground">
                                            Quick ranges
                                        </p>
                                        {JOINED_PRESET_OPTIONS.map((option) => {
                                            const selected =
                                                filters.joined_period ===
                                                option.value;

                                            return (
                                                <button
                                                    key={option.value}
                                                    type="button"
                                                    onClick={() =>
                                                        selectJoinedPreset(
                                                            option.value,
                                                        )
                                                    }
                                                    className={[
                                                        'flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm transition-colors',
                                                        selected
                                                            ? 'bg-primary/5 font-semibold text-primary'
                                                            : 'font-normal text-foreground hover:bg-muted/50',
                                                    ].join(' ')}
                                                >
                                                    <span>{option.label}</span>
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
                                                                transition={{
                                                                    type: 'spring',
                                                                    stiffness: 500,
                                                                    damping: 30,
                                                                }}
                                                            >
                                                                <HugeiconsIcon
                                                                    icon={Check}
                                                                    className="size-4 text-primary"
                                                                />
                                                            </motion.span>
                                                        )}
                                                    </AnimatePresence>
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <Separator className="my-3" />

                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between px-2">
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Custom range
                                            </p>
                                            {filters.joined_period ===
                                                'custom' &&
                                                filters.joined_from &&
                                                filters.joined_to && (
                                                    <span className="text-[11px] text-muted-foreground">
                                                        {formatIsoDate(
                                                            filters.joined_from,
                                                        )}{' '}
                                                        -{' '}
                                                        {formatIsoDate(
                                                            filters.joined_to,
                                                        )}
                                                    </span>
                                                )}
                                        </div>

                                        <div className="rounded-lg border border-border/60">
                                            <Calendar
                                                mode="range"
                                                selected={customRange}
                                                onSelect={setCustomRange}
                                                className="mx-auto"
                                                disabled={{ after: new Date() }}
                                            />
                                        </div>

                                        <div className="flex items-center justify-between gap-2 px-1">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={clearJoined}
                                            >
                                                Clear
                                            </Button>
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={applyCustomRange}
                                                disabled={
                                                    !customRange?.from ||
                                                    !customRange?.to
                                                }
                                            >
                                                Apply range
                                            </Button>
                                        </div>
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
                                                                    transition={{
                                                                        type: 'spring',
                                                                        stiffness: 500,
                                                                        damping: 30,
                                                                    }}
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
