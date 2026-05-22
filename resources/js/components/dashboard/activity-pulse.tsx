import {
    Clock01Icon,
    Cake,
    Search01Icon,
    UserPlus,
    UserWarning02Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { DashCard } from '@/components/dashboard/metric-card';
import type { TabKey } from '@/components/dashboard/utils';
import {
    daysSince,
    formatBirthdayChip,
    isTabKey,
    relativeLabel,
    TABS,
} from '@/components/dashboard/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useChurchLocalization } from '@/hooks/use-church-localization';
import { formatChurchDate } from '@/lib/church-localization';
import type { ChurchLocalization } from '@/lib/church-localization';
import type {
    AtRiskMember,
    BirthdayMember,
    RecentJoiner,
} from '@/types/dashboard';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
type ActivityKind = 'joiner' | 'birthday' | 'risk';

interface ActivityItem {
    id: string;
    kind: ActivityKind;
    memberId: string;
    name: string;
    title: string;
    detail: string;
    time: string;
    sortKey: number;
}

interface Props {
    joiners: RecentJoiner[];
    birthdays: BirthdayMember[];
    atRisk: AtRiskMember[];
}

export function ActivityPulse({ joiners, birthdays, atRisk }: Props) {
    const localization = useChurchLocalization();
    const [tab, setTab] = useState<TabKey>('week');
    const [tabDirection, setTabDirection] = useState<1 | -1>(1);
    const [query, setQuery] = useState('');

    const all = useMemo(
        () => buildActivities(joiners, birthdays, atRisk, localization),
        [joiners, birthdays, atRisk, localization],
    );

    const filteredByTab = useMemo<Record<TabKey, ActivityItem[]>>(() => {
        const q = query.trim().toLowerCase();
        const matchesQuery = (item: ActivityItem) => {
            if (q === '') {
                return true;
            }

            return (
                item.name.toLowerCase().includes(q) ||
                item.title.toLowerCase().includes(q) ||
                item.detail.toLowerCase().includes(q)
            );
        };

        const byTab = {} as Record<TabKey, ActivityItem[]>;

        for (const range of TABS) {
            byTab[range.key] = all
                .filter((item) => {
                    if (item.kind === 'joiner' || item.kind === 'birthday') {
                        return item.sortKey <= range.days;
                    }

                    if (range.key === 'today') {
                        return false;
                    }

                    return true;
                })
                .filter(matchesQuery)
                .slice(0, 12);
        }

        return byTab;
    }, [all, query]);

    const filtered = filteredByTab[tab];

    const handleTabChange = (nextTab: string) => {
        if (!isTabKey(nextTab) || nextTab === tab) {
            return;
        }

        const currentIndex = TABS.findIndex((item) => item.key === tab);
        const nextIndex = TABS.findIndex((item) => item.key === nextTab);

        setTabDirection(nextIndex >= currentIndex ? 1 : -1);
        setTab(nextTab);
    };

    return (
        <DashCard
            index={3}
            label="Activity pulse"
            icon={Clock01Icon}
            containerClassName={'w-full'}
            className="h-[95.4%] p-2!"
        >
            <Tabs
                value={tab}
                onValueChange={handleTabChange}
                className="flex h-full w-full flex-1! flex-col"
            >
                <div className={'px-2 pt-3'}>
                    <TabsList className="grid h-auto w-full grid-cols-3 rounded-lg bg-muted p-0.5 text-[12px]">
                        {TABS.map((item) => (
                            <TabsTrigger
                                key={item.key}
                                value={item.key}
                                className="h-7 rounded-md text-[12px] font-medium transition-[color,background-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none data-active:bg-primary!"
                            >
                                {item.label}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-border bg-background p-2">
                        <HugeiconsIcon
                            icon={Search01Icon}
                            className="size-4 text-muted-foreground"
                            aria-hidden
                        />
                        <input
                            type="text"
                            placeholder="Filter activity..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            className="w-full border-0 bg-transparent p-0 text-sm outline-0 placeholder:text-muted-foreground focus:ring-0"
                            aria-label="Filter activity"
                        />
                    </div>
                    <p className="mt-3 text-xs text-muted-foreground">
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.span
                                key={`${tab}-${filtered.length}`}
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -3 }}
                                transition={{ duration: 0.18, ease: EASE_OUT }}
                                className="font-medium text-foreground tabular-nums"
                            >
                                {filtered.length}
                            </motion.span>
                        </AnimatePresence>{' '}
                        {filtered.length === 1 ? 'update' : 'updates'}
                    </p>
                </div>
                <div className="mt-1 flex-1 overflow-hidden">
                    {TABS.map((range) => {
                        const items = filteredByTab[range.key];

                        return (
                            <TabsContent
                                key={range.key}
                                value={range.key}
                                className="mt-0 h-full px-2 pb-2"
                            >
                                <AnimatePresence mode="wait" initial={false}>
                                    {tab === range.key ? (
                                        <motion.div
                                            key={`${range.key}-${query}`}
                                            initial={{
                                                opacity: 0,
                                                x: tabDirection * 14,
                                            }}
                                            animate={{
                                                opacity: 1,
                                                x: 0,
                                                transition: {
                                                    duration: 0.24,
                                                    ease: EASE_OUT,
                                                },
                                            }}
                                            exit={{
                                                opacity: 0,
                                                x: tabDirection * -10,
                                                transition: {
                                                    duration: 0.18,
                                                    ease: EASE_OUT,
                                                },
                                            }}
                                            className="h-full overflow-y-auto motion-reduce:transform-none"
                                        >
                                            {items.length === 0 ? (
                                                <div className="mx-2 mt-2 rounded-lg border border-dashed border-border/60 p-4 text-center">
                                                    <p className="text-sm font-medium">
                                                        Nothing in this window.
                                                    </p>
                                                    <p className="mt-1 text-[11px] text-muted-foreground">
                                                        Try a wider timeframe or
                                                        clear your search.
                                                    </p>
                                                </div>
                                            ) : (
                                                <ul className="flex flex-col">
                                                    {items.map((item, i) => (
                                                        <motion.li
                                                            key={item.id}
                                                            className="motion-reduce:transform-none"
                                                        >
                                                            <Link
                                                                href="#"
                                                                className="group/row grid grid-cols-[1.75rem_1fr] items-start gap-x-3 rounded-lg px-2 py-2.5 transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-accent/60 motion-reduce:transition-none"
                                                            >
                                                                <div className="relative flex w-7 justify-center">
                                                                    <KindIcon
                                                                        kind={
                                                                            item.kind
                                                                        }
                                                                    />

                                                                    {i <
                                                                    items.length -
                                                                        1 ? (
                                                                        <span
                                                                            aria-hidden
                                                                            className="absolute top-8 -bottom-2.5 left-1/2 h-6 w-0.5 -translate-x-1/2 rounded-full border-r border-dashed bg-transparent"
                                                                        />
                                                                    ) : null}
                                                                </div>

                                                                <div className="min-w-0">
                                                                    <div className="flex items-baseline justify-between gap-2">
                                                                        <p className="truncate text-[13px] font-medium">
                                                                            {
                                                                                item.title
                                                                            }
                                                                        </p>
                                                                        <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                                                                            {
                                                                                item.time
                                                                            }
                                                                        </span>
                                                                    </div>
                                                                    <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
                                                                        {
                                                                            item.detail
                                                                        }
                                                                    </p>
                                                                </div>
                                                            </Link>
                                                        </motion.li>
                                                    ))}
                                                </ul>
                                            )}
                                        </motion.div>
                                    ) : null}
                                </AnimatePresence>
                            </TabsContent>
                        );
                    })}
                </div>
            </Tabs>
        </DashCard>
    );
}

function buildActivities(
    joiners: RecentJoiner[],
    birthdays: BirthdayMember[],
    atRisk: AtRiskMember[],
    localization: ChurchLocalization,
): ActivityItem[] {
    const items: ActivityItem[] = [];

    for (const j of joiners) {
        const days = j.joined_at ? daysSince(j.joined_at) : 30;
        items.push({
            id: `joiner-${j.id}`,
            kind: 'joiner',
            memberId: j.id,
            name: j.name,
            title: `${j.name} joined`,
            detail: `New ${j.membership_type.replace(/_/g, ' ')}`,
            time: j.joined_at
                ? formatChurchDate(j.joined_at, localization)
                : '—',
            sortKey: days,
        });
    }

    for (const b of birthdays) {
        items.push({
            id: `birthday-${b.id}`,
            kind: 'birthday',
            memberId: b.id,
            name: b.name,
            title: `${b.name} turns ${b.turns}`,
            detail: relativeLabel(b.days_away, localization),
            time: formatBirthdayChip(b.date_of_birth, localization),
            sortKey: -b.days_away,
        });
    }

    for (const r of atRisk) {
        items.push({
            id: `risk-${r.id}`,
            kind: 'risk',
            memberId: r.id,
            name: r.name,
            title: `${r.name} at risk`,
            detail: `Missed ${r.weeks_missed} weeks${
                r.last_seen
                    ? ` · last seen ${formatChurchDate(r.last_seen, localization)}`
                    : ''
            }`,
            time: `${r.weeks_missed}w`,
            sortKey: r.weeks_missed * 7,
        });
    }

    return items.sort((a, b) => a.sortKey - b.sortKey);
}

function KindIcon({ kind }: { kind: ActivityKind }) {
    const map = {
        joiner: {
            icon: (
                <HugeiconsIcon icon={UserPlus} className="size-4" aria-hidden />
            ),
            bg: 'color-mix(in oklch, var(--chart-1) 18%, var(--card))',
            fg: 'color-mix(in oklch, var(--chart-1) 85%, var(--foreground))',
        },
        birthday: {
            icon: <HugeiconsIcon icon={Cake} className="size-4" aria-hidden />,
            bg: 'color-mix(in oklch, var(--chart-4) 18%, var(--card))',
            fg: 'color-mix(in oklch, var(--chart-2) 85%, var(--foreground))',
        },
        risk: {
            icon: (
                <HugeiconsIcon
                    icon={UserWarning02Icon}
                    className="size-4"
                    aria-hidden
                />
            ),
            bg: 'color-mix(in oklch, var(--chart-3) 18%, var(--card))',
            fg: 'color-mix(in oklch, var(--destructive) 85%, var(--chart-3))',
        },
    }[kind];

    return (
        <span
            aria-hidden
            className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-linear-to-b from-transparent via-transparent to-neutral-100 p-1.5 text-center text-sm font-medium ring-1 ring-border ring-inset dark:to-neutral-950 dark:ring-border/20"
            style={{ color: map.fg }}
        >
            {map.icon}
        </span>
    );
}
