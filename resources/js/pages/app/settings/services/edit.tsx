import { Head } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { update } from '@/actions/App/Http/Controllers/Settings/ServiceSettingsController';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Field,
    FieldContent,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { BooleanSettingField } from '@/pages/app/settings/_shared/boolean-setting-field';
import { SectionHeader } from '@/pages/app/settings/_shared/section-header';
import { SettingsSection } from '@/pages/app/settings/_shared/settings-section';
import { SettingsSelect } from '@/pages/app/settings/_shared/settings-select';
import { useSettingsForm } from '@/pages/app/settings/_shared/use-settings-form';
import type { ServiceTemplate } from '@/types/settings';
import { ServiceTemplatesRepeater } from './service-templates-repeater';

const SERVICES_SETTINGS_FORM_ID = 'services-settings-form';

type ServicesSettings = {
    default_service_days: number[] | null;
    default_service_time: string | null;
    service_templates: ServiceTemplate[] | null;
    auto_create_recurring_services: boolean;
    attendance_capture_mode: string;
    default_no_show_status: string | null;
    checkin_window_before_minutes: number;
    checkin_window_after_minutes: number;
    late_threshold_minutes: number;
    require_guest_capture: boolean;
};

type PageProps = {
    services: ServicesSettings;
    captureModes: string[];
    attendanceStatuses: string[];
};

type FormData = {
    default_service_days: number[];
    default_service_time: string;
    service_templates: ServiceTemplate[];
    auto_create_recurring_services: boolean;
    attendance_capture_mode: string;
    default_no_show_status: string;
    checkin_window_before_minutes: number;
    checkin_window_after_minutes: number;
    late_threshold_minutes: number;
    require_guest_capture: boolean;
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

const CAPTURE_MODE_LABELS: Record<string, string> = {
    self_checkin: 'Self check-in',
    qr: 'QR code',
    roster: 'Roster',
};

const ATTENDANCE_STATUS_LABELS: Record<string, string> = {
    present: 'Present',
    absent: 'Absent',
    late: 'Late',
    excused: 'Excused',
};

function toTitleCase(value: string): string {
    return value
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (match) => match.toUpperCase());
}

function normalizeTemplate(template: ServiceTemplate): ServiceTemplate {
    return {
        name: template.name ?? '',
        service_type: template.service_type ?? template.name ?? '',
        day: Number.isFinite(template.day) ? template.day : 0,
        time: template.time ?? '09:00',
        duration: Number.isFinite(template.duration) ? template.duration : 60,
    };
}

export default function ServiceSettingsEdit({
    services,
    captureModes,
    attendanceStatuses,
}: PageProps) {
    const initialTemplates = (services.service_templates ?? []).map(
        (template) => normalizeTemplate(template),
    );

    const form = useSettingsForm<FormData>({
        formId: SERVICES_SETTINGS_FORM_ID,
        initialValues: {
            default_service_days: services.default_service_days ?? [],
            default_service_time: services.default_service_time ?? '09:00',
            service_templates: initialTemplates,
            auto_create_recurring_services:
                services.auto_create_recurring_services ?? false,
            attendance_capture_mode:
                services.attendance_capture_mode ?? 'roster',
            default_no_show_status: services.default_no_show_status ?? 'absent',
            checkin_window_before_minutes:
                services.checkin_window_before_minutes ?? 30,
            checkin_window_after_minutes:
                services.checkin_window_after_minutes ?? 30,
            late_threshold_minutes: services.late_threshold_minutes ?? 10,
            require_guest_capture: services.require_guest_capture ?? false,
        },
        footer: {
            submitLabel: 'Save service settings',
            hint: 'Template and attendance defaults will be used for newly created services.',
        },
    });

    const { data, setData, errors } = form;
    const nestedErrors = errors as Record<string, string | undefined>;

    const toggleServiceDay = (day: number, checked: boolean) => {
        if (checked) {
            setData(
                'default_service_days',
                Array.from(new Set([...data.default_service_days, day])).sort(
                    (a, b) => a - b,
                ),
            );

            return;
        }

        setData(
            'default_service_days',
            data.default_service_days.filter(
                (existingDay) => existingDay !== day,
            ),
        );
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();

        form.submitAndCommit('put', update.url(), {
            onSuccess: () => {
                toast.success('Service defaults updated.');
            },
            onError: () => toast.error('Please fix the highlighted fields.'),
        });
    };

    const dayErrorKey = Object.keys(nestedErrors).find((key) =>
        key.startsWith('default_service_days.'),
    );

    return (
        <>
            <Head title="Services Settings" />

            <form
                {...form.formProps}
                onSubmit={handleSubmit}
                className="space-y-6"
            >
                <SectionHeader
                    title="Service & attendance defaults"
                    description="Set the baseline schedule, attendance flow, and templates used when new services are created."
                    eyebrow="Services"
                    // descriptionVariant="subtle"
                />

                <SettingsSection
                    title="Default schedule"
                    description="Baseline timing for new services."
                    // density="compact"
                >
                    <FieldGroup>
                        <Field>
                            <FieldLabel>Default service days</FieldLabel>
                            <FieldContent>
                                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                    {WEEKDAY_OPTIONS.map((day) => {
                                        const checked =
                                            data.default_service_days.includes(
                                                day.value,
                                            );

                                        return (
                                            <label
                                                key={day.value}
                                                className="flex items-center gap-2 px-0 py-2 text-sm transition-colors"
                                            >
                                                <Checkbox
                                                    checked={checked}
                                                    onCheckedChange={(
                                                        isChecked,
                                                    ) =>
                                                        toggleServiceDay(
                                                            day.value,
                                                            isChecked === true,
                                                        )
                                                    }
                                                />
                                                <span>{day.label}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                                <FieldError
                                    errors={[
                                        {
                                            message:
                                                errors.default_service_days,
                                        },
                                        {
                                            message: dayErrorKey
                                                ? nestedErrors[dayErrorKey]
                                                : undefined,
                                        },
                                    ]}
                                />
                            </FieldContent>
                        </Field>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="default_service_time">
                                    Default service time
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="default_service_time"
                                        type="time"
                                        value={data.default_service_time}
                                        onChange={(event) =>
                                            setData(
                                                'default_service_time',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors.default_service_time,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <BooleanSettingField
                                id="auto_create_recurring_services"
                                label="Auto-create recurring services"
                                checked={data.auto_create_recurring_services}
                                onCheckedChange={(checked) =>
                                    setData(
                                        'auto_create_recurring_services',
                                        checked,
                                    )
                                }
                                onLabel="Recurring creation enabled"
                                offLabel="Manual service creation"
                                error={errors.auto_create_recurring_services}
                                density="compact"
                            />
                        </div>
                    </FieldGroup>
                </SettingsSection>

                <SettingsSection
                    title="Attendance behavior"
                    description="How check-in and attendance defaults behave."
                    density="compact"
                >
                    <FieldGroup>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="attendance_capture_mode">
                                    Capture mode
                                </FieldLabel>
                                <FieldContent>
                                    <SettingsSelect
                                        id="attendance_capture_mode"
                                        value={data.attendance_capture_mode}
                                        onValueChange={(value) =>
                                            setData(
                                                'attendance_capture_mode',
                                                value,
                                            )
                                        }
                                        options={captureModes.map((mode) => ({
                                            value: mode,
                                            label:
                                                CAPTURE_MODE_LABELS[mode] ??
                                                toTitleCase(mode),
                                        }))}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors.attendance_capture_mode,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="default_no_show_status">
                                    Default no-show status
                                </FieldLabel>
                                <FieldContent>
                                    <SettingsSelect
                                        id="default_no_show_status"
                                        value={data.default_no_show_status}
                                        onValueChange={(value) =>
                                            setData(
                                                'default_no_show_status',
                                                value,
                                            )
                                        }
                                        options={attendanceStatuses.map(
                                            (status) => ({
                                                value: status,
                                                label:
                                                    ATTENDANCE_STATUS_LABELS[
                                                        status
                                                    ] ?? toTitleCase(status),
                                            }),
                                        )}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors.default_no_show_status,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                            <Field>
                                <FieldLabel htmlFor="checkin_window_before_minutes">
                                    Check-in opens (minutes)
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="checkin_window_before_minutes"
                                        type="number"
                                        min={0}
                                        max={720}
                                        value={
                                            data.checkin_window_before_minutes
                                        }
                                        onChange={(event) =>
                                            setData(
                                                'checkin_window_before_minutes',
                                                Number(event.target.value),
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors.checkin_window_before_minutes,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="checkin_window_after_minutes">
                                    Check-in closes (minutes)
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="checkin_window_after_minutes"
                                        type="number"
                                        min={0}
                                        max={720}
                                        value={
                                            data.checkin_window_after_minutes
                                        }
                                        onChange={(event) =>
                                            setData(
                                                'checkin_window_after_minutes',
                                                Number(event.target.value),
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors.checkin_window_after_minutes,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="late_threshold_minutes">
                                    Late threshold (minutes)
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="late_threshold_minutes"
                                        type="number"
                                        min={0}
                                        max={720}
                                        value={data.late_threshold_minutes}
                                        onChange={(event) =>
                                            setData(
                                                'late_threshold_minutes',
                                                Number(event.target.value),
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors.late_threshold_minutes,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>

                        <BooleanSettingField
                            id="require_guest_capture"
                            label="Require guest capture"
                            checked={data.require_guest_capture}
                            onCheckedChange={(checked) =>
                                setData('require_guest_capture', checked)
                            }
                            onLabel="Guest capture required"
                            offLabel="Guest capture optional"
                            error={errors.require_guest_capture}
                            density="compact"
                        />
                    </FieldGroup>
                </SettingsSection>

                <SettingsSection
                    title="Service templates"
                    description="Reusable rows for common weekly services."
                    density="compact"
                >
                    <ServiceTemplatesRepeater
                        value={data.service_templates}
                        onChange={(service_templates) =>
                            setData('service_templates', service_templates)
                        }
                        errors={nestedErrors}
                    />
                </SettingsSection>
            </form>
        </>
    );
}

ServiceSettingsEdit.layout = {
    breadcrumbs: [
        { title: 'Settings', href: '/settings' },
        { title: 'Services', href: '#' },
    ],
};
