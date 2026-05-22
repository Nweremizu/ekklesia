/* eslint-disable react-hooks/set-state-in-effect */
import { Calendar01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useForm } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import { storeService } from '@/actions/App/Http/Controllers/AttendanceController';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { toChurchDateTimeLocalValue } from '@/lib/church-localization';
import type { AttendancePageProps } from './types';
import { CUSTOM_TEMPLATE_VALUE } from './types';

interface CreateServiceModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    settings: AttendancePageProps['settings'];
}

export function CreateServiceModal({
    open,
    onOpenChange,
    settings,
}: CreateServiceModalProps) {
    const serviceTemplates = useMemo(
        () => settings.services.service_templates ?? [],
        [settings.services.service_templates],
    );
    const [serviceDateOpen, setServiceDateOpen] = useState(false);
    const defaultServiceDate = useMemo(() => {
        const nowValue = toChurchDateTimeLocalValue(settings.localization);

        if (!settings.services.default_service_time) {
            return nowValue;
        }

        const [date] = nowValue.split('T');

        return `${date}T${settings.services.default_service_time}`;
    }, [settings.localization, settings.services.default_service_time]);

    const [templateSelection, setTemplateSelection] = useState(
        serviceTemplates.length > 0 ? '0' : CUSTOM_TEMPLATE_VALUE,
    );
    const { data, setData, post, processing, errors, reset } = useForm({
        name: serviceTemplates[0]?.name ?? '',
        service_type: serviceTemplates[0]?.service_type ?? '',
        service_date: defaultServiceDate,
    });
    const [serviceDatePart, serviceTimePart] = splitDateTimeValue(
        data.service_date,
        defaultServiceDate,
    );

    useEffect(() => {
        if (!open) {
            return;
        }

        const initialSelection =
            serviceTemplates.length > 0 ? '0' : CUSTOM_TEMPLATE_VALUE;
        const initialTemplate = serviceTemplates[0] ?? null;

        setTemplateSelection(initialSelection);
        setData('name', initialTemplate?.name ?? '');
        setData('service_type', initialTemplate?.service_type ?? '');
        setData('service_date', defaultServiceDate);
    }, [defaultServiceDate, open, serviceTemplates, setData]);

    const handleTemplateChange = (value: string) => {
        setTemplateSelection(value);

        if (value === CUSTOM_TEMPLATE_VALUE) {
            setData('service_type', '');

            return;
        }

        const selectedTemplate = serviceTemplates[Number(value)] ?? null;

        if (!selectedTemplate) {
            return;
        }

        setData('name', selectedTemplate.name);
        setData('service_type', selectedTemplate.service_type);
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post(storeService.url(), {
            onSuccess: () => {
                onOpenChange(false);
                reset();
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-115">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>New service</DialogTitle>
                        <DialogDescription>
                            Create a new service entry with the right service
                            type so attendance analytics stay segmented.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="service_template">
                                Service type
                            </Label>
                            <Select
                                value={templateSelection}
                                onValueChange={(value) =>
                                    handleTemplateChange(value ?? '')
                                }
                                disabled={processing}
                            >
                                <SelectTrigger
                                    id="service_template"
                                    aria-invalid={Boolean(errors.service_type)}
                                >
                                    <SelectValue placeholder="Select service type" />
                                </SelectTrigger>
                                <SelectContent>
                                    {serviceTemplates.map((template, index) => (
                                        <SelectItem
                                            key={`${template.service_type}-${index}`}
                                            value={String(index)}
                                        >
                                            {template.service_type} ·{' '}
                                            {template.name}
                                        </SelectItem>
                                    ))}
                                    <SelectItem value={CUSTOM_TEMPLATE_VALUE}>
                                        Custom service type
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <p className="text-xs text-muted-foreground">
                                {serviceTemplates.length > 0
                                    ? 'Choose a saved template or switch to a custom service type.'
                                    : 'No saved templates yet. Enter a custom service type below.'}
                            </p>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="service_type">
                                Service type value
                            </Label>
                            <Input
                                id="service_type"
                                name="service_type"
                                value={data.service_type}
                                onChange={(event) =>
                                    setData('service_type', event.target.value)
                                }
                                placeholder="Sunday Worship"
                                readOnly={
                                    templateSelection !== CUSTOM_TEMPLATE_VALUE
                                }
                                required
                                aria-invalid={Boolean(errors.service_type)}
                            />
                            {errors.service_type && (
                                <p className="text-sm text-destructive">
                                    {errors.service_type}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="name">Service name</Label>
                            <Input
                                id="name"
                                name="name"
                                value={data.name}
                                onChange={(event) =>
                                    setData('name', event.target.value)
                                }
                                placeholder="Sunday Morning Service"
                                autoFocus
                                autoComplete="off"
                                required
                                aria-invalid={Boolean(errors.name)}
                            />
                            <p className="text-xs text-muted-foreground">
                                Service type drives analytics. Name stays
                                editable so you can differentiate special
                                events.
                            </p>
                            {errors.name && (
                                <p className="text-sm text-destructive">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="service_date">Date & Time</Label>
                            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_8.5rem]">
                                <Popover
                                    open={serviceDateOpen}
                                    onOpenChange={setServiceDateOpen}
                                >
                                    <PopoverTrigger
                                        id="service_date"
                                        disabled={processing}
                                        className={`flex h-9 w-full items-center justify-between rounded-[min(var(--radius-md),12px)] border border-input bg-transparent px-3 text-sm shadow-xs transition-[color,box-shadow] outline-none hover:bg-accent hover:text-accent-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 ${!serviceDatePart ? 'text-muted-foreground' : ''}`}
                                    >
                                        <span>
                                            {serviceDatePart
                                                ? formatIsoDate(serviceDatePart)
                                                : 'Select service date'}
                                        </span>
                                        <HugeiconsIcon
                                            icon={Calendar01Icon}
                                            className="size-4"
                                            aria-hidden
                                        />
                                    </PopoverTrigger>
                                    <PopoverContent
                                        align="start"
                                        className="w-auto p-0"
                                    >
                                        <Calendar
                                            mode="single"
                                            selected={parseIsoDate(
                                                serviceDatePart,
                                            )}
                                            onSelect={(date) => {
                                                if (!date) {
                                                    return;
                                                }

                                                setData(
                                                    'service_date',
                                                    combineDateAndTime(
                                                        toIsoDate(date),
                                                        serviceTimePart,
                                                    ),
                                                );
                                                setServiceDateOpen(false);
                                            }}
                                        />
                                    </PopoverContent>
                                </Popover>

                                <Input
                                    name="service_time"
                                    type="time"
                                    value={serviceTimePart}
                                    onChange={(event) =>
                                        setData(
                                            'service_date',
                                            combineDateAndTime(
                                                serviceDatePart,
                                                event.target.value,
                                            ),
                                        )
                                    }
                                    required
                                    aria-invalid={Boolean(errors.service_date)}
                                    disabled={processing}
                                />
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Localized to {settings.localization.timezone}.
                                Default time{' '}
                                {settings.services.default_service_time
                                    ? formatConfiguredTime(
                                          settings.services
                                              .default_service_time,
                                          settings.localization.time_format,
                                      )
                                    : 'follows current time'}
                                . Attendance becomes read-only 10 hours after
                                the service starts.
                            </p>
                            {errors.service_date && (
                                <p className="text-sm text-destructive">
                                    {errors.service_date}
                                </p>
                            )}
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            id="create-service-submit"
                            type="submit"
                            disabled={processing}
                        >
                            {processing
                                ? 'Creating service...'
                                : 'Create service'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function formatConfiguredTime(
    value: string,
    timeFormat: '12h' | '24h',
): string {
    if (timeFormat === '24h') {
        return value;
    }

    const [hourPart, minutePart = '00'] = value.split(':');
    const hour = Number(hourPart);

    if (!Number.isFinite(hour)) {
        return value;
    }

    const meridiem = hour >= 12 ? 'PM' : 'AM';
    const twelveHour = hour % 12 === 0 ? 12 : hour % 12;

    return `${twelveHour}:${minutePart} ${meridiem}`;
}

function splitDateTimeValue(value: string, fallback: string): [string, string] {
    const source = value || fallback;
    const [datePart = '', timePart = ''] = source.split('T');

    return [datePart, timePart.slice(0, 5)];
}

function combineDateAndTime(datePart: string, timePart: string): string {
    if (!datePart) {
        return '';
    }

    return `${datePart}T${timePart || '00:00'}`;
}

function parseIsoDate(value: string): Date | undefined {
    if (!value) {
        return undefined;
    }

    const [year, month, day] = value.split('-').map(Number);

    if (
        !Number.isFinite(year) ||
        !Number.isFinite(month) ||
        !Number.isFinite(day)
    ) {
        return undefined;
    }

    return new Date(year, month - 1, day);
}

function toIsoDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function formatIsoDate(value: string): string {
    const parsed = parseIsoDate(value);

    if (!parsed) {
        return value;
    }

    return new Intl.DateTimeFormat(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(parsed);
}
