import { TYPE_STYLES } from '@/components/groups/constants';
import { cn } from '@/lib/utils';
import type { GroupType } from '@/types';

interface Props {
    name: string;
    type: GroupType;
    className?: string;
    size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<NonNullable<Props['size']>, string> = {
    sm: 'size-8 text-xs',
    md: 'size-10 text-sm',
    lg: 'size-14 text-base',
};

export function GroupAvatar({ name, type, className, size = 'md' }: Props) {
    const parts = name.trim().split(/\s+/);
    const initials = (parts[0]?.charAt(0) ?? '') + (parts[1]?.charAt(0) ?? '');
    const styles = TYPE_STYLES[type];

    return (
        <span
            className={cn(
                'relative flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold ring-1 ring-inset',
                styles.bg,
                styles.text,
                styles.ring,
                SIZE_CLASSES[size],
                className,
            )}
        >
            <span aria-hidden>{initials.toUpperCase() || '•'}</span>
        </span>
    );
}
