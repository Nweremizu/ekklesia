import { Field, FieldContent, FieldError } from '@/components/ui/field';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { SettingsFieldLabel } from '@/pages/app/settings/_shared/settings-field-label';

type Props = {
    id: string;
    label: string;
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    description?: string;
    onLabel?: string;
    offLabel?: string;
    error?: string;
    className?: string;
    density?: 'default' | 'compact';
};

export function BooleanSettingField({
    id,
    label,
    checked,
    onCheckedChange,
    description,
    onLabel = 'Enabled',
    offLabel = 'Disabled',
    error,
    className,
    density = 'default',
}: Props) {
    return (
        <Field className={className}>
            <SettingsFieldLabel
                htmlFor={id}
                help={description}
                helpLabel={`More information about ${label}`}
            >
                {label}
            </SettingsFieldLabel>
            <FieldContent>
                <label
                    htmlFor={id}
                    className={cn(
                        density === 'compact'
                            ? 'grid min-h-10 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border/60 px-3 py-2.5 transition-colors'
                            : 'grid min-h-10 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2 transition-colors',
                    )}
                >
                    <span className="min-w-0 text-xs text-muted-foreground">
                        <span
                            className={cn(
                                'block text-foreground',
                                density === 'compact'
                                    ? 'text-sm font-medium'
                                    : 'text-sm',
                            )}
                        >
                            {checked ? onLabel : offLabel}
                        </span>
                    </span>

                    <Switch
                        id={id}
                        checked={checked}
                        onCheckedChange={onCheckedChange}
                        className="shrink-0"
                    />
                </label>
                <FieldError errors={[{ message: error }]} />
            </FieldContent>
        </Field>
    );
}
