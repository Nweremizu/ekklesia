import { STATUS_OPTIONS, STATUS_STYLES } from '@/components/members/utils';
import { cn } from '@/lib/utils';
import type { MembershipStatus } from '@/types';

const LABEL_BY_VALUE = Object.fromEntries(
    STATUS_OPTIONS.map((o) => [o.value, o.label]),
) as Record<MembershipStatus, string>;

interface Props {
    status: MembershipStatus;
    className?: string;
    withDotOnly?: boolean;
}

export function StatusBadge({ status, className, withDotOnly = false }: Props) {
    const styles = STATUS_STYLES[status];

    if (withDotOnly) {
        return (
            <span
                aria-label={LABEL_BY_VALUE[status]}
                className={cn(
                    'inline-block size-2 rounded-full',
                    styles.dot,
                    className,
                )}
            />
        );
    }

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
                styles.bg,
                styles.text,
                styles.ring,
                className,
            )}
        >
            <span
                className={cn('size-1.5 rounded-full', styles.dot)}
                aria-hidden
            />
            {LABEL_BY_VALUE[status]}
        </span>
    );
}
