import {
    MoreHorizontal,
    SearchIcon,
    SpamIcon,
    UserCheck01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useMemo, useState } from 'react';
import { DashCard } from '@/components/dashboard/metric-card';
import type { SortDir, SortKey } from '@/components/dashboard/risk-utils';
import {
    EmptyStatePanel,
    Row,
    SortButton,
} from '@/components/dashboard/risk-utils';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Table,
    TableBody,
    TableHead,
    TableHeader,
} from '@/components/ui/table';
import { useChurchLocalization } from '@/hooks/use-church-localization';
import type { AtRiskSummary } from '@/types/dashboard';

interface Props {
    data: AtRiskSummary;
}

export function AtRiskTable({ data }: Props) {
    const localization = useChurchLocalization();
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({
        key: 'weeks_missed',
        dir: 'desc',
    });

    const rows = useMemo(() => {
        const q = query.trim().toLowerCase();
        const filtered =
            q === ''
                ? data.members
                : data.members.filter((m) => m.name.toLowerCase().includes(q));

        return [...filtered].sort((a, b) => {
            const dir = sort.dir === 'asc' ? 1 : -1;

            if (sort.key === 'name') {
                return a.name.localeCompare(b.name) * dir;
            }

            if (sort.key === 'weeks_missed') {
                return (a.weeks_missed - b.weeks_missed) * dir;
            }

            const aTime = a.last_seen ? new Date(a.last_seen).getTime() : 0;
            const bTime = b.last_seen ? new Date(b.last_seen).getTime() : 0;

            return (aTime - bTime) * dir;
        });
    }, [data.members, query, sort]);

    const allChecked = rows.length > 0 && rows.every((r) => selected.has(r.id));

    const toggleAll = () => {
        if (allChecked) {
            setSelected(new Set());
        } else {
            setSelected(new Set(rows.map((r) => r.id)));
        }
    };

    const toggleOne = (id: string) => {
        setSelected((prev) => {
            const next = new Set(prev);

            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }

            return next;
        });
    };

    const toggleSort = (key: SortKey) => {
        setSort((prev) =>
            prev.key === key
                ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
                : { key, dir: key === 'name' ? 'asc' : 'desc' },
        );
    };

    const emptyReason = data.reason === 'insufficient_services';

    return (
        <DashCard
            index={4}
            headerChildren={
                <header className="flex flex-col gap-3 p-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2">
                        <HugeiconsIcon icon={SpamIcon} className="size-4.5" />
                        <h2 className="font-heading text-[15px] font-semibold tracking-tight">
                            Member watchlist
                        </h2>
                        {data.service_type_label && (
                            <span className="rounded-full bg-secondary/12 px-2 py-0.5 text-[10px] font-medium tracking-[0.08em] text-secondary-foreground/80 uppercase">
                                {data.service_type_label}
                            </span>
                        )}
                        {rows.length > 0 && (
                            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
                                {rows.length}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="flex w-full items-center gap-2 rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30 sm:w-64">
                            <HugeiconsIcon
                                icon={SearchIcon}
                                className="size-3.5 shrink-0 text-muted-foreground"
                                aria-hidden
                            />
                            <input
                                type="search"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search members"
                                className="w-full bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
                                aria-label="Search at-risk members"
                            />
                        </div>
                        {/*<button*/}
                        {/*    type="button"*/}
                        {/*    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-[12px] font-medium text-muted-foreground shadow-xs transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"*/}
                        {/*>*/}
                        {/*    <HugeiconsIcon*/}
                        {/*        icon={FilterMailIcon}*/}
                        {/*        className="size-3.5"*/}
                        {/*        aria-hidden*/}
                        {/*    />*/}
                        {/*    Filter*/}
                        {/*</button>*/}
                        <button
                            type="button"
                            aria-label="More table options"
                            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-xs transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                        >
                            <HugeiconsIcon
                                icon={MoreHorizontal}
                                className="size-3.5"
                                aria-hidden
                            />
                        </button>
                    </div>
                </header>
            }
            className={'p-0'}
        >
            {emptyReason ? (
                <EmptyStatePanel
                    title={
                        data.reason === 'no_service_type'
                            ? 'No service type available yet.'
                            : 'Not enough ' +
                              (data.service_type_label ?? 'service') +
                              ' history yet.'
                    }
                    body={
                        data.reason === 'no_service_type'
                            ? 'Add a service type in service settings or create a typed service to start service-specific risk tracking.'
                            : 'Record three consecutive ' +
                              (data.service_type_label ?? 'service') +
                              ' weeks and we will surface members who are slipping away.'
                    }
                    action={
                        data.reason === 'no_service_type'
                            ? undefined
                            : {
                                  label: 'Record a service',
                                  // TODO: href: attendance.index().url,
                                  href: '#',
                              }
                    }
                />
            ) : rows.length === 0 ? (
                <EmptyStatePanel
                    icon={
                        <HugeiconsIcon
                            icon={UserCheck01Icon}
                            className={'size-4'}
                            aria-hidden
                        />
                    }
                    title="Nobody's missing."
                    body={
                        'Every active member has shown up in the recent ' +
                        (data.service_type_label ?? 'tracked') +
                        ' services.'
                    }
                />
            ) : (
                <div className={'relative max-h-160 w-full overflow-y-auto'}>
                    <Table className="min-w-160 text-left text-[13px]">
                        <TableHeader className="text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
                            <tr>
                                <TableHead
                                    scope="col"
                                    className="sticky top-0 z-10 h-auto w-10 bg-muted/40 py-2.5 pl-5"
                                >
                                    <Checkbox
                                        checked={allChecked}
                                        onCheckedChange={toggleAll}
                                        aria-label="Select all"
                                    />
                                </TableHead>
                                <TableHead
                                    scope="col"
                                    className="sticky top-0 z-10 h-auto bg-muted/40 py-3 font-medium"
                                >
                                    <SortButton
                                        active={sort.key === 'name'}
                                        dir={sort.dir}
                                        onClick={() => toggleSort('name')}
                                    >
                                        Member
                                    </SortButton>
                                </TableHead>
                                <TableHead
                                    scope="col"
                                    className="sticky top-0 z-10 h-auto bg-muted/40 py-2.5 font-medium"
                                >
                                    <SortButton
                                        active={sort.key === 'weeks_missed'}
                                        dir={sort.dir}
                                        onClick={() =>
                                            toggleSort('weeks_missed')
                                        }
                                    >
                                        Missed
                                    </SortButton>
                                </TableHead>
                                <TableHead
                                    scope="col"
                                    className="sticky top-0 z-10 h-auto bg-muted/40 py-2.5 font-medium"
                                >
                                    Status
                                </TableHead>
                                <TableHead
                                    scope="col"
                                    className="sticky top-0 z-10 h-auto bg-muted/40 py-2.5 font-medium"
                                >
                                    <SortButton
                                        active={sort.key === 'last_seen'}
                                        dir={sort.dir}
                                        onClick={() => toggleSort('last_seen')}
                                    >
                                        Last seen
                                    </SortButton>
                                </TableHead>
                                <TableHead
                                    scope="col"
                                    className="sticky top-0 z-10 h-auto bg-muted/40 py-2.5 pr-5 font-medium"
                                >
                                    Outreach
                                </TableHead>
                                <TableHead
                                    scope="col"
                                    className="sticky top-0 z-10 h-auto w-10 bg-muted/40 py-2.5 pr-4"
                                />
                            </tr>
                        </TableHeader>
                        <TableBody className="divide-y divide-border/60">
                            {rows.map((m) => (
                                <Row
                                    key={m.id}
                                    member={m}
                                    checked={selected.has(m.id)}
                                    onCheck={() => toggleOne(m.id)}
                                    localization={localization}
                                />
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}
        </DashCard>
    );
}
