import { Delete02Icon, PlusSignIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Button } from '@/components/ui/button';
import {
    Field,
    FieldContent,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { SettingsSelect } from '@/pages/app/settings/_shared/settings-select';
import type { CustomMemberField } from '@/types/settings';

type Props = {
    value: CustomMemberField[];
    onChange: (fields: CustomMemberField[]) => void;
    errors: Record<string, string | undefined>;
};

const FIELD_TYPE_OPTIONS: {
    value: CustomMemberField['type'];
    label: string;
}[] = [
    { value: 'text', label: 'Text' },
    { value: 'number', label: 'Number' },
    { value: 'date', label: 'Date' },
    { value: 'select', label: 'Select' },
    { value: 'boolean', label: 'Yes / No' },
];

const EMPTY_FIELD: CustomMemberField = {
    key: '',
    label: '',
    type: 'text',
    required: false,
};

export function CustomFieldsRepeater({ value, onChange, errors }: Props) {
    const updateField = (index: number, patch: Partial<CustomMemberField>) => {
        const next = value.map((field, fieldIndex) => {
            if (fieldIndex !== index) {
                return field;
            }

            return {
                ...field,
                ...patch,
            };
        });

        onChange(next);
    };

    const addField = () => {
        onChange([...value, { ...EMPTY_FIELD }]);
    };

    const removeField = (index: number) => {
        onChange(value.filter((_, fieldIndex) => fieldIndex !== index));
    };

    return (
        <div className="flex flex-col gap-4">
            <FieldError errors={[{ message: errors.custom_member_fields }]} />

            {value.length === 0 && (
                <div className="border-t border-border/50 py-3 text-sm text-muted-foreground">
                    No custom fields yet. Add fields that your church tracks
                    beyond the default profile.
                </div>
            )}

            {value.map((field, index) => (
                <div
                    key={`custom-field-${index}`}
                    className={
                        index > 0 ? 'border-t border-border/50 pt-4' : ''
                    }
                >
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <div>
                            <p className="text-sm font-medium">
                                Field {index + 1}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Define a stable key and a human-friendly label.
                            </p>
                        </div>

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeField(index)}
                        >
                            <HugeiconsIcon
                                icon={Delete02Icon}
                                className="mr-2 size-4"
                                aria-hidden
                            />
                            Remove
                        </Button>
                    </div>

                    <FieldGroup>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel
                                    htmlFor={`custom_member_fields_${index}_key`}
                                >
                                    Key
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id={`custom_member_fields_${index}_key`}
                                        value={field.key}
                                        onChange={(event) =>
                                            updateField(index, {
                                                key: event.target.value,
                                            })
                                        }
                                        placeholder="baptism_date"
                                        className="font-mono"
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors[
                                                        `custom_member_fields.${index}.key`
                                                    ],
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel
                                    htmlFor={`custom_member_fields_${index}_label`}
                                >
                                    Label
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id={`custom_member_fields_${index}_label`}
                                        value={field.label}
                                        onChange={(event) =>
                                            updateField(index, {
                                                label: event.target.value,
                                            })
                                        }
                                        placeholder="Baptism Date"
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors[
                                                        `custom_member_fields.${index}.label`
                                                    ],
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel
                                    htmlFor={`custom_member_fields_${index}_type`}
                                >
                                    Type
                                </FieldLabel>
                                <FieldContent>
                                    <SettingsSelect
                                        id={`custom_member_fields_${index}_type`}
                                        value={field.type}
                                        onValueChange={(value) =>
                                            updateField(index, {
                                                type: value,
                                            })
                                        }
                                        options={FIELD_TYPE_OPTIONS}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors[
                                                        `custom_member_fields.${index}.type`
                                                    ],
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel
                                    htmlFor={`custom_member_fields_${index}_required`}
                                >
                                    Required
                                </FieldLabel>
                                <FieldContent>
                                    <label
                                        htmlFor={`custom_member_fields_${index}_required`}
                                        className="flex items-center justify-between px-0 py-2 transition-colors"
                                    >
                                        <span className="text-sm text-muted-foreground">
                                            {field.required ? 'Yes' : 'No'}
                                        </span>
                                        <Switch
                                            id={`custom_member_fields_${index}_required`}
                                            checked={field.required}
                                            onCheckedChange={(checked) =>
                                                updateField(index, {
                                                    required: checked,
                                                })
                                            }
                                        />
                                    </label>
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors[
                                                        `custom_member_fields.${index}.required`
                                                    ],
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>
                    </FieldGroup>
                </div>
            ))}

            <div>
                <Button type="button" variant="secondary" onClick={addField}>
                    <HugeiconsIcon
                        icon={PlusSignIcon}
                        className="mr-2 size-4"
                        aria-hidden
                    />
                    Add custom field
                </Button>
            </div>
        </div>
    );
}
