import { Calendar01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { format, isValid, parseISO } from 'date-fns';
import { useState, type ComponentProps } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

type Props = {
    id?: string;
    value: string | null | undefined;
    onChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
    calendarClassName?: string;
    clearLabel?: string;
    calendarProps?: Omit<
        ComponentProps<typeof Calendar>,
        'mode' | 'selected' | 'onSelect'
    >;
};

function parseDate(value: string | null | undefined) {
    if (!value) {
        return undefined;
    }

    const parsedDate = parseISO(value);

    return isValid(parsedDate) ? parsedDate : undefined;
}

export function DatePicker({
    id,
    value,
    onChange,
    placeholder = 'Select date',
    disabled = false,
    className,
    calendarClassName,
    clearLabel = 'Clear date',
    calendarProps,
}: Props) {
    const [open, setOpen] = useState(false);
    const selectedDate = parseDate(value);
    const resolvedCalendarProps = {
        mode: 'single',
        selected: selectedDate,
        onSelect: (date) => {
            if (!date) {
                return;
            }

            onChange(format(date, 'yyyy-MM-dd'));
            setOpen(false);
        },
        ...calendarProps,
    } as ComponentProps<typeof Calendar>;

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
                id={id}
                disabled={disabled}
                className={cn(
                    'flex h-8 w-full items-center justify-between rounded-lg border border-input bg-transparent px-2.5 text-sm shadow-none transition-[color,box-shadow] outline-none hover:bg-accent/50 hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50',
                    !selectedDate && 'text-muted-foreground',
                    className,
                )}
            >
                <span>
                    {selectedDate ? format(selectedDate, 'PPP') : placeholder}
                </span>
                <HugeiconsIcon
                    icon={Calendar01Icon}
                    className="size-4 text-muted-foreground"
                    aria-hidden
                />
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-0">
                <Calendar className={calendarClassName} {...resolvedCalendarProps} />
                {selectedDate && (
                    <div className="border-t border-border/70 p-1">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="w-full justify-center"
                            onClick={() => {
                                onChange('');
                                setOpen(false);
                            }}
                        >
                            {clearLabel}
                        </Button>
                    </div>
                )}
            </PopoverContent>
        </Popover>
    );
}
