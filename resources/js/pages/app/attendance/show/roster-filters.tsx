import {
    ArrowRight01Icon,
    CheckmarkCircle02Icon,
    GridViewIcon,
    Search01Icon,
    TableRowsSplitIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import type { IconSvgElement } from '@hugeicons/react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { cn } from '@/lib/utils';
import type {
    AttendanceOption,
    AttendanceRosterView,
    MemberStatusFilter,
} from './types';

interface RosterFiltersProps {
    query: string;
    familyId: string;
    groupId: string;
    status: MemberStatusFilter;
    families: AttendanceOption[];
    groups: AttendanceOption[];
    resultCount: number;
    view: AttendanceRosterView;
    onQueryChange: (value: string) => void;
    onFamilyChange: (value: string) => void;
    onGroupChange: (value: string) => void;
    onStatusChange: (value: MemberStatusFilter) => void;
    onViewChange: (value: AttendanceRosterView) => void;
    onClear: () => void;
}

const STATUS_OPTIONS: Array<{
    value: MemberStatusFilter;
    label: string;
}> = [
    { value: 'all', label: 'All' },
    { value: 'present', label: 'Present' },
    { value: 'late', label: 'Late' },
    { value: 'absent', label: 'Absent' },
    { value: 'excused', label: 'Excused' },
    { value: 'unmarked', label: 'Unmarked' },
];

type FilterScreen = null | 'status';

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

export function AttendanceRosterFilters({
    query,
    familyId,
    groupId,
    status,
    families,
    groups,
    resultCount,
    view,
    onQueryChange,
    onFamilyChange,
    onGroupChange,
    onStatusChange,
    onViewChange,
    onClear,
}: RosterFiltersProps) {
    const [screen, setScreen] = useState<FilterScreen>(null);
    const [direction, setDirection] = useState(1);
    const selectedFamilyLabel =
        familyId === 'all'
            ? 'All families'
            : (families.find((family) => family.id === familyId)?.name ??
              'All families');
    const selectedGroupLabel =
        groupId === 'all'
            ? 'All groups'
            : (groups.find((group) => group.id === groupId)?.name ??
              'All groups');
    const hasFilters =
        query.trim().length > 0 ||
        familyId !== 'all' ||
        groupId !== 'all' ||
        status !== 'all';
    const activeCount = [familyId, groupId, status].filter(
        (value) => value !== 'all',
    ).length;
    const selectedStatusLabel =
        STATUS_OPTIONS.find((option) => option.value === status)?.label ??
        'All';
    const screenMotion = {
        initial: { x: direction > 0 ? 22 : -22, opacity: 0 },
        animate: { x: 0, opacity: 1 },
        exit: { x: direction > 0 ? -22 : 22, opacity: 0 },
    };

    const goTo = (nextScreen: FilterScreen) => {
        setDirection(1);
        setScreen(nextScreen);
    };

    const goBack = () => {
        setDirection(-1);
        setScreen(null);
    };

    return (
        <section className="border-b border-border/70 pb-4">
            <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                    <div className="flex min-w-0 flex-1 flex-col gap-3 xl:flex-row xl:items-center">
                        <div className="relative min-w-0 flex-1">
                            <Label
                                htmlFor="attendance-member-search"
                                className="sr-only"
                            >
                                Search members
                            </Label>
                            <HugeiconsIcon
                                icon={Search01Icon}
                                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                aria-hidden
                            />
                            <Input
                                id="attendance-member-search"
                                value={query}
                                onChange={(event) =>
                                    onQueryChange(event.target.value)
                                }
                                placeholder="Search member, phone, or family"
                                className="border-border/70 pr-3 pl-10"
                            />
                        </div>

                        <FilterMenu
                            activeCount={activeCount}
                            familyId={familyId}
                            groupId={groupId}
                            status={status}
                            families={families}
                            groups={groups}
                            selectedFamilyLabel={selectedFamilyLabel}
                            selectedGroupLabel={selectedGroupLabel}
                            selectedStatusLabel={selectedStatusLabel}
                            screen={screen}
                            direction={direction}
                            screenMotion={screenMotion}
                            onGoTo={goTo}
                            onGoBack={goBack}
                            onFamilyChange={onFamilyChange}
                            onGroupChange={onGroupChange}
                            onStatusChange={onStatusChange}
                            onClear={onClear}
                        />
                    </div>

                    <div className="inline-flex w-fit items-center rounded-full border border-border/70 bg-background/80 p-1">
                        <ViewButton
                            label="List"
                            icon={TableRowsSplitIcon}
                            active={view === 'list'}
                            onClick={() => onViewChange('list')}
                        />
                        <ViewButton
                            label="Card"
                            icon={GridViewIcon}
                            active={view === 'card'}
                            onClick={() => onViewChange('card')}
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-sm text-muted-foreground tabular-nums">
                            {resultCount.toLocaleString()} members shown
                        </p>
                        <Button
                            type="button"
                            variant="ghost"
                            size="lg"
                            onClick={onClear}
                            disabled={!hasFilters}
                            className="h-9 rounded-full px-4"
                        >
                            Clear filters
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
}

function FilterMenu({
    activeCount,
    familyId,
    groupId,
    status,
    families,
    groups,
    selectedFamilyLabel,
    selectedGroupLabel,
    selectedStatusLabel,
    screen,
    direction,
    screenMotion,
    onGoTo,
    onGoBack,
    onFamilyChange,
    onGroupChange,
    onStatusChange,
    onClear,
}: {
    activeCount: number;
    familyId: string;
    groupId: string;
    status: MemberStatusFilter;
    families: AttendanceOption[];
    groups: AttendanceOption[];
    selectedFamilyLabel: string;
    selectedGroupLabel: string;
    selectedStatusLabel: string;
    screen: FilterScreen;
    direction: number;
    screenMotion: {
        initial: { x: number; opacity: number };
        animate: { x: number; opacity: number };
        exit: { x: number; opacity: number };
    };
    onGoTo: (screen: FilterScreen) => void;
    onGoBack: () => void;
    onFamilyChange: (value: string) => void;
    onGroupChange: (value: string) => void;
    onStatusChange: (value: MemberStatusFilter) => void;
    onClear: () => void;
}) {
    return (
        <Popover>
            <PopoverTrigger>
                <Button variant="outline" size="lg" className="h-11 gap-2">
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

            <PopoverContent align="start" className="w-72 overflow-hidden p-0">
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
                                        Filter roster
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
                                            onClick={() => onGoTo('status')}
                                            className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 transition-colors hover:bg-muted/50"
                                        >
                                            <span className="text-sm font-medium">
                                                Status
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-muted-foreground">
                                                    {selectedStatusLabel}
                                                </span>
                                                <HugeiconsIcon
                                                    icon={ArrowRight01Icon}
                                                    className="size-4 text-muted-foreground"
                                                    aria-hidden
                                                />
                                            </div>
                                        </button>
                                    </div>

                                    <div className="px-4 py-3">
                                        <Label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                                            Family
                                        </Label>
                                        <Select
                                            value={familyId}
                                            onValueChange={(value) =>
                                                onFamilyChange(value ?? 'all')
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="All families">
                                                    {selectedFamilyLabel}
                                                </SelectValue>
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">
                                                    All families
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

                                    <div className="px-4 py-3">
                                        <Label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                                            Group
                                        </Label>
                                        <Select
                                            value={groupId}
                                            onValueChange={(value) =>
                                                onGroupChange(value ?? 'all')
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="All groups">
                                                    {selectedGroupLabel}
                                                </SelectValue>
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">
                                                    All groups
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
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="status"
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
                                        onClick={onGoBack}
                                        className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                        aria-label="Back"
                                    >
                                        <HugeiconsIcon
                                            icon={ArrowRight01Icon}
                                            className="size-4 rotate-180"
                                        />
                                    </button>
                                    <p className="text-sm font-semibold">
                                        Status
                                    </p>
                                </div>

                                <Separator />

                                <div className="max-h-[52vh] overflow-y-auto py-1">
                                    {STATUS_OPTIONS.map((option) => {
                                        const selected =
                                            status === option.value;

                                        return (
                                            <div
                                                key={option.value}
                                                className="p-1 px-1.5 pt-0"
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onStatusChange(
                                                            option.value,
                                                        )
                                                    }
                                                    className={cn(
                                                        'flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm transition-colors',
                                                        selected
                                                            ? 'bg-primary/5 font-semibold text-primary'
                                                            : 'font-normal text-foreground hover:bg-muted/50',
                                                    )}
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
                                                                    icon={
                                                                        CheckmarkCircle02Icon
                                                                    }
                                                                    className="size-4 text-primary"
                                                                />
                                                            </motion.span>
                                                        )}
                                                    </AnimatePresence>
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </PopoverContent>
        </Popover>
    );
}

function ViewButton({
    label,
    icon: Icon,
    active,
    onClick,
}: {
    label: string;
    icon: IconSvgElement;
    active: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={cn(
                'inline-flex h-8 items-center gap-2 rounded-full px-3.5 text-sm font-medium transition-colors',
                active
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:text-foreground',
            )}
        >
            <HugeiconsIcon icon={Icon} className="size-4" aria-hidden />
            {label}
        </button>
    );
}
