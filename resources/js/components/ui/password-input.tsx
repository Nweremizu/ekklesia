import * as React from 'react';

import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { HugeiconsIcon } from '@hugeicons/react';
import { Eye, EyeOff } from '@hugeicons/core-free-icons';

type PasswordInputProps = Omit<React.ComponentProps<'input'>, 'type'>;

function PasswordInput({ className, disabled, ...props }: PasswordInputProps) {
    const [isVisible, setIsVisible] = React.useState(false);

    return (
        <div className="relative">
        <Input
            type={isVisible ? 'text' : 'password'}
    className={cn('pr-10', className)}
    disabled={disabled}
    {...props}
    />

    <button
    type="button"
    className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
    onClick={() => setIsVisible((value) => !value)}
    aria-label={isVisible ? 'Hide password' : 'Show password'}
    disabled={disabled}
        >
        {isVisible ? <HugeiconsIcon icon={EyeOff} className="size-4" /> : <HugeiconsIcon icon={Eye} className="size-4" />}
        </button>
        </div>
);
}

export { PasswordInput };

