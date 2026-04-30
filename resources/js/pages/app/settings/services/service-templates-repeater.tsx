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
import { SettingsSelect } from '@/pages/app/settings/_shared/settings-select';
import type { ServiceTemplate } from '@/types/settings';

type Props = {
    value: ServiceTemplate[];
    onChange: (templates: ServiceTemplate[]) => void;
    errors: Record<string, string | undefined>;
};

const WEEKDAY_OPTIONS: { value: number; label: string }[] = [
    { value: 0, label: 'Sunday' },
    { value: 1, label: 'Monday' },
    { value: 2, label: 'Tuesday' },
    { value: 3, label: 'Wednesday' },
    { value: 4, label: 'Thursday' },
    { value: 5, label: 'Friday' },
    { value: 6, label: 'Saturday' },
];

const EMPTY_TEMPLATE: ServiceTemplate = {
    name: '',
    service_type: '',
    day: 0,
    time: '09:00',
    duration: 60,
};

export function ServiceTemplatesRepeater({ value, onChange, errors }: Props) {
    const updateTemplate = (index: number, patch: Partial<ServiceTemplate>) => {
        const next = value.map((template, templateIndex) => {
            if (templateIndex !== index) {
                return template;
            }

            return {
                ...template,
                ...patch,
            };
        });

        onChange(next);
    };

    const addTemplate = () => {
        onChange([...value, { ...EMPTY_TEMPLATE }]);
    };

    const removeTemplate = (index: number) => {
        onChange(value.filter((_, templateIndex) => templateIndex !== index));
    };

    return (
        <div className="flex flex-col gap-4">
            <FieldError errors={[{ message: errors.service_templates }]} />

            {value.length === 0 && (
                <div className="border-t border-border/50 py-3 text-sm text-muted-foreground">
                    No templates yet. Add one to start faster.
                </div>
            )}

            {value.map((template, index) => (
                <div
                    key={`template-${index}`}
                    className={
                        index > 0 ? 'border-t border-border/50 pt-4' : ''
                    }
                >
                    <div className="mb-3 flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-foreground">
                            Template {index + 1}
                        </p>

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeTemplate(index)}
                        >
                            <HugeiconsIcon
                                icon={Delete02Icon}
                                className="mr-2 size-4"
                                aria-hidden
                            />
                            Remove
                        </Button>
                    </div>

                    <FieldGroup className="gap-4">
                        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.1fr)_9rem_8.5rem_9rem]">
                            <Field>
                                <FieldLabel
                                    htmlFor={`service_templates_${index}_name`}
                                >
                                    Name
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id={`service_templates_${index}_name`}
                                        value={template.name}
                                        onChange={(event) =>
                                            updateTemplate(index, {
                                                name: event.target.value,
                                            })
                                        }
                                        placeholder="Sunday Worship"
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors[
                                                        `service_templates.${index}.name`
                                                    ],
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel
                                    htmlFor={`service_templates_${index}_service_type`}
                                >
                                    Service type
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id={`service_templates_${index}_service_type`}
                                        value={template.service_type}
                                        onChange={(event) =>
                                            updateTemplate(index, {
                                                service_type:
                                                    event.target.value,
                                            })
                                        }
                                        placeholder="Sunday Worship"
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors[
                                                        `service_templates.${index}.service_type`
                                                    ],
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel
                                    htmlFor={`service_templates_${index}_day`}
                                >
                                    Day
                                </FieldLabel>
                                <FieldContent>
                                    <SettingsSelect
                                        id={`service_templates_${index}_day`}
                                        value={template.day}
                                        onValueChange={(value) =>
                                            updateTemplate(index, {
                                                day: value,
                                            })
                                        }
                                        options={WEEKDAY_OPTIONS}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors[
                                                        `service_templates.${index}.day`
                                                    ],
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel
                                    htmlFor={`service_templates_${index}_time`}
                                >
                                    Time
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id={`service_templates_${index}_time`}
                                        type="time"
                                        value={template.time}
                                        onChange={(event) =>
                                            updateTemplate(index, {
                                                time: event.target.value,
                                            })
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors[
                                                        `service_templates.${index}.time`
                                                    ],
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel
                                    htmlFor={`service_templates_${index}_duration`}
                                >
                                    Duration
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id={`service_templates_${index}_duration`}
                                        type="number"
                                        min={1}
                                        max={720}
                                        value={template.duration}
                                        onChange={(event) =>
                                            updateTemplate(index, {
                                                duration: Number(
                                                    event.target.value,
                                                ),
                                            })
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors[
                                                        `service_templates.${index}.duration`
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
                <Button type="button" variant="secondary" onClick={addTemplate}>
                    <HugeiconsIcon
                        icon={PlusSignIcon}
                        className="mr-2 size-4"
                        aria-hidden
                    />
                    Add template
                </Button>
            </div>
        </div>
    );
}
