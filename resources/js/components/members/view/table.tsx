import { Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import { show } from '@/actions/App/Http/Controllers/MemberController';
import { TYPE_OPTIONS } from '@/components/members/utils';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type { MemberRow } from '@/types';
import { MemberAvatar } from './member-avatar';
import { StatusBadge } from './status-badge';
import { MemberRowActions } from './table-actions';

const TYPE_LABEL = Object.fromEntries(
    TYPE_OPTIONS.map((o) => [o.value, o.label]),
);

interface Props {
    members: MemberRow[];
    selectedIds: Set<string>;
    onToggleOne: (id: string) => void;
    onToggleAll: (checked: boolean) => void;
}

type CheckedState = boolean | 'indeterminate';

export function MembersTableView({
    members,
    selectedIds,
    onToggleOne,
    onToggleAll,
}: Props) {
    const allSelected =
        members.length > 0 && members.every((m) => selectedIds.has(m.id));
    const anySelected =
        !allSelected && members.some((m) => selectedIds.has(m.id));
    const headerState: CheckedState = allSelected
        ? true
        : anySelected
          ? 'indeterminate'
          : false;

    return (
        <div className="overflow-hidden rounded-3xl bg-card ring-1 ring-foreground/5 ring-inset">
            <Table>
                <TableHeader>
                    <TableRow className="hover:bg-transparent">
                        <TableHead className="w-12 pl-6">
                            <Checkbox
                                checked={headerState as boolean}
                                onCheckedChange={(v) => onToggleAll(v)}
                                aria-label="Select all members on this page"
                            />
                        </TableHead>
                        <TableHead>Member</TableHead>
                        <TableHead>#</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead className="text-right">Joined</TableHead>
                        <TableHead className="w-12 pr-4 text-right">
                            <span className="sr-only">Actions</span>
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {members.map((m, i) => {
                        const checked = selectedIds.has(m.id);

                        return (
                            <motion.tr
                                key={m.id}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    delay: Math.min(i, 12) * 0.02,
                                    duration: 0.2,
                                }}
                                data-state={checked ? 'selected' : undefined}
                                className={cn(
                                    'group relative border-b transition-colors last:border-0',
                                    checked
                                        ? 'bg-foreground/2.5 hover:bg-foreground/4'
                                        : 'hover:bg-muted/40',
                                )}
                            >
                                <TableCell className="relative pl-6">
                                    <span
                                        aria-hidden
                                        className={cn(
                                            'pointer-events-none absolute inset-y-0 left-0 w-0.5 origin-center scale-y-0 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]',
                                            checked && 'scale-y-100',
                                        )}
                                        style={{ background: 'var(--chart-1)' }}
                                    />
                                    <Checkbox
                                        checked={checked}
                                        onCheckedChange={() =>
                                            onToggleOne(m.id)
                                        }
                                        aria-label={`Select ${m.display_name}`}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Link
                                        href={show(m.id)}
                                        prefetch
                                        className="block"
                                    >
                                        <div className="flex items-center gap-3">
                                            <MemberAvatar
                                                member={m}
                                                size="sm"
                                            />
                                            <div className="flex flex-col">
                                                <span className="font-medium text-foreground transition-colors group-hover:text-primary">
                                                    {m.display_name}
                                                </span>
                                                {m.email && (
                                                    <span className="text-xs text-muted-foreground">
                                                        {m.email}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </Link>
                                </TableCell>
                                <TableCell className="font-mono text-xs text-muted-foreground">
                                    <Link
                                        href={show(m.id)}
                                        prefetch
                                        className="block"
                                    >
                                        {m.member_number ?? '\u2014'}
                                    </Link>
                                </TableCell>
                                <TableCell>
                                    <Link
                                        href={show(m.id)}
                                        prefetch
                                        className="block"
                                    >
                                        <StatusBadge
                                            status={m.membership_status}
                                        />
                                    </Link>
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                    <Link
                                        href={show(m.id)}
                                        prefetch
                                        className="block"
                                    >
                                        {TYPE_LABEL[m.membership_type] ??
                                            m.membership_type}
                                    </Link>
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                    <Link
                                        href={show(m.id)}
                                        prefetch
                                        className="block"
                                    >
                                        {m.phone ?? '\u2014'}
                                    </Link>
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                    <Link
                                        href={show(m.id)}
                                        prefetch
                                        className="block"
                                    >
                                        {[m.city, m.state]
                                            .filter(Boolean)
                                            .join(', ') || '\u2014'}
                                    </Link>
                                </TableCell>
                                <TableCell className="text-right text-sm text-muted-foreground tabular-nums">
                                    <Link
                                        href={show(m.id)}
                                        prefetch
                                        className="block"
                                    >
                                        {m.joined_at ?? '\u2014'}
                                    </Link>
                                </TableCell>
                                <TableCell className="pr-4 text-right">
                                    <MemberRowActions member={m} />
                                </TableCell>
                            </motion.tr>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    );
}
