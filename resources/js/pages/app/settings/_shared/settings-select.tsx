import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

type OptionValue = string | number;

export type SettingsSelectOption<T extends OptionValue> = {
    value: T;
    label: string;
    disabled?: boolean;
};

type Props<T extends OptionValue> = {
    id?: string;
    value: T | null | undefined;
    onValueChange: (value: T) => void;
    options: Array<SettingsSelectOption<T>>;
    placeholder?: string;
    disabled?: boolean;
    triggerClassName?: string;
    contentClassName?: string;
};

export function SettingsSelect<T extends OptionValue>({
    id,
    value,
    onValueChange,
    options,
    placeholder,
    disabled = false,
    triggerClassName,
    contentClassName,
}: Props<T>) {
    return (
        <Select
            value={value === null || value === undefined ? null : String(value)}
            onValueChange={(nextValue) => {
                const selectedOption = options.find(
                    (option) => String(option.value) === nextValue,
                );

                if (selectedOption) {
                    onValueChange(selectedOption.value);
                }
            }}
            disabled={disabled}
        >
            <SelectTrigger
                id={id}
                className={cn('h-8 w-full shadow-none', triggerClassName)}
            >
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent className={contentClassName}>
                {options.map((option) => (
                    <SelectItem
                        key={String(option.value)}
                        value={String(option.value)}
                        disabled={option.disabled}
                    >
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
