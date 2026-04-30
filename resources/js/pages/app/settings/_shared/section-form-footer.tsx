import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Props = {
    form?: string;
    processing?: boolean;
    disabled?: boolean;
    onCancel?: () => void;
    submitLabel?: string;
    hint?: string;
    className?: string;
};

export function SectionFormFooter({
    form,
    processing = false,
    disabled = false,
    onCancel,
    submitLabel = 'Save changes',
    hint = 'Review your changes before saving.',
    className,
}: Props) {
    return (
        <div
            className={cn(
                'flex flex-col gap-3 rounded-[1.4rem] border border-border/80 bg-background/92 px-4 py-3 shadow-[0_20px_60px_-28px_color-mix(in_oklab,var(--color-foreground)_18%,transparent)] backdrop-blur supports-backdrop-filter:bg-background/86 sm:flex-row sm:items-center sm:justify-between sm:px-5',
                className,
            )}
        >
            <p className="max-w-xl text-sm text-muted-foreground">{hint}</p>

            <div className="flex w-full flex-col-reverse gap-2 sm:ml-auto sm:w-auto sm:flex-row">
                {onCancel && (
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={onCancel}
                        disabled={processing}
                        className="w-full sm:w-auto"
                    >
                        Cancel
                    </Button>
                )}
                <Button
                    type="submit"
                    form={form}
                    disabled={processing || disabled}
                    className="w-full shadow-sm sm:w-auto"
                >
                    {processing ? 'Saving...' : submitLabel}
                </Button>
            </div>
        </div>
    );
}
