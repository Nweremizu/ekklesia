import { useEffect, useMemo, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import type { MemberRow } from '@/types';

interface Props {
    member: Pick<
        MemberRow,
        'first_name' | 'last_name' | 'display_name' | 'profile_photo_url'
    >;
    className?: string;
    size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<NonNullable<Props['size']>, string> = {
    sm: 'size-8',
    md: 'size-10',
    lg: 'size-14',
};

const FALLBACK_TEXT_CLASSES: Record<NonNullable<Props['size']>, string> = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
};

function initialsFromMember(
    member: Pick<MemberRow, 'first_name' | 'last_name' | 'display_name'>,
): string {
    const first = member.first_name?.trim()?.charAt(0) ?? '';
    const last = member.last_name?.trim()?.charAt(0) ?? '';
    const paired = `${first}${last}`.toUpperCase();

    if (paired) {
        return paired;
    }

    const words = member.display_name.trim().split(/\s+/).filter(Boolean);

    if (words.length === 0) {
        return '?';
    }

    if (words.length === 1) {
        return words[0].charAt(0).toUpperCase();
    }

    return `${words[0].charAt(0)}${words[1].charAt(0)}`.toUpperCase();
}

export function MemberAvatar({ member, className, size = 'md' }: Props) {
    const imageSrc = member.profile_photo_url?.trim() ?? '';
    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setImageFailed(false);
    }, [imageSrc]);

    const initials = useMemo(
        () => initialsFromMember(member),
        [member.first_name, member.last_name, member.display_name],
    );

    const fullName =
        `${member.first_name} ${member.last_name}`.trim() ||
        member.display_name ||
        'Member';

    return (
        <Avatar
            size="default"
            className={cn(
                'rounded-full bg-muted ring-1 ring-foreground/5',
                SIZE_CLASSES[size],
                className,
            )}
        >
            {!imageFailed && imageSrc ? (
                <AvatarImage
                    src={imageSrc}
                    alt={fullName}
                    loading="lazy"
                    onError={() => setImageFailed(true)}
                />
            ) : null}

            <AvatarFallback
                aria-hidden
                className={cn(
                    'font-medium text-muted-foreground',
                    FALLBACK_TEXT_CLASSES[size],
                )}
            >
                {initials}
            </AvatarFallback>
        </Avatar>
    );
}
