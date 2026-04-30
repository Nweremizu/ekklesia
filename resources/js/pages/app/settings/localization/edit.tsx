import { Head } from '@inertiajs/react';
import type {FormEvent} from 'react';
import { toast } from 'sonner';
import { update } from '@/actions/App/Http/Controllers/Settings/LocalizationSettingsController';
import {
    Field,
    FieldContent,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { SectionHeader } from '@/pages/app/settings/_shared/section-header';
import { SettingsSection } from '@/pages/app/settings/_shared/settings-section';
import { SettingsSelect } from '@/pages/app/settings/_shared/settings-select';
import { useSettingsForm } from '@/pages/app/settings/_shared/use-settings-form';

const LOCALIZATION_SETTINGS_FORM_ID = 'localization-settings-form';

type Localization = {
    country: string | null;
    state: string | null;
    city: string | null;
    address: string | null;
    postal_code: string | null;
    latitude: string | number | null;
    longitude: string | number | null;
    timezone: string;
    currency: string;
    date_format: string;
    time_format: string;
    first_day_of_week: number;
    locale: string;
};

type PageProps = {
    localization: Localization;
    timezones: string[];
    timeFormats: string[];
};

type FormData = {
    timezone: string;
    currency: string;
    date_format: string;
    time_format: string;
    first_day_of_week: number;
    locale: string;
};

const DATE_FORMAT_OPTIONS: { value: string; label: string }[] = [
    { value: 'Y-m-d', label: 'ISO (2026-04-17)' },
    { value: 'd/m/Y', label: 'DD/MM/YYYY (17/04/2026)' },
    { value: 'm/d/Y', label: 'MM/DD/YYYY (04/17/2026)' },
    { value: 'd M Y', label: '17 Apr 2026' },
    { value: 'M d, Y', label: 'Apr 17, 2026' },
];

const LOCALE_OPTIONS: { value: string; label: string }[] = [
    { value: 'en', label: 'English' },
    { value: 'fr', label: 'Français' },
    { value: 'es', label: 'Español' },
    { value: 'pt', label: 'Português' },
];

const WEEKDAY_OPTIONS: { value: number; label: string }[] = [
    { value: 0, label: 'Sunday' },
    { value: 1, label: 'Monday' },
    { value: 2, label: 'Tuesday' },
    { value: 3, label: 'Wednesday' },
    { value: 4, label: 'Thursday' },
    { value: 5, label: 'Friday' },
    { value: 6, label: 'Saturday' },
];

export default function LocalizationSettingsEdit({
    localization,
    timezones,
    timeFormats,
}: PageProps) {
    const form = useSettingsForm<FormData>({
        formId: LOCALIZATION_SETTINGS_FORM_ID,
        initialValues: {
            timezone: localization.timezone ?? 'UTC',
            currency: localization.currency ?? 'USD',
            date_format: localization.date_format ?? 'Y-m-d',
            time_format: localization.time_format ?? '24h',
            first_day_of_week: localization.first_day_of_week ?? 0,
            locale: localization.locale ?? 'en',
        },
        footer: {
            hint: 'Localization changes apply immediately to new interface renders.',
        },
    });

    const { data, setData, errors } = form;

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();

        form.submitAndCommit('put', update.url(), {
            onSuccess: () => {
                toast.success('Localization updated.');
            },
            onError: () => toast.error('Please fix the highlighted fields.'),
        });
    };

    return (
        <>
            <Head title="Localization Settings" />

            <form
                {...form.formProps}
                onSubmit={handleSubmit}
                className="space-y-6"
            >
                <SectionHeader
                    title="Location & localization"
                    description="Timezone, currency, date/time format, and language defaults."
                    eyebrow="Localization"
                />

                <SettingsSection
                    title="Region"
                    description="Timezone and currency used across the app."
                >
                    <FieldGroup>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="timezone">
                                    Timezone
                                </FieldLabel>
                                <FieldContent>
                                    <SettingsSelect
                                        id="timezone"
                                        value={data.timezone}
                                        onValueChange={(value) =>
                                            setData('timezone', value)
                                        }
                                        options={timezones.map((tz) => ({
                                            value: tz,
                                            label: tz,
                                        }))}
                                    />
                                    <FieldError
                                        errors={[{ message: errors.timezone }]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="currency">
                                    Currency
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="currency"
                                        value={data.currency}
                                        onChange={(e) =>
                                            setData(
                                                'currency',
                                                e.target.value.toUpperCase(),
                                            )
                                        }
                                        maxLength={3}
                                        placeholder="USD"
                                        className="font-mono tracking-wider uppercase"
                                    />
                                    <FieldError
                                        errors={[{ message: errors.currency }]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>
                    </FieldGroup>
                </SettingsSection>

                <SettingsSection
                    title="Formatting"
                    description="How dates, times, and weeks appear throughout the app."
                >
                    <FieldGroup>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="date_format">
                                    Date format
                                </FieldLabel>
                                <FieldContent>
                                    <SettingsSelect
                                        id="date_format"
                                        value={data.date_format}
                                        onValueChange={(value) =>
                                            setData('date_format', value)
                                        }
                                        options={DATE_FORMAT_OPTIONS}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message: errors.date_format,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="time_format">
                                    Time format
                                </FieldLabel>
                                <FieldContent>
                                    <SettingsSelect
                                        id="time_format"
                                        value={data.time_format}
                                        onValueChange={(value) =>
                                            setData('time_format', value)
                                        }
                                        options={timeFormats.map((tf) => ({
                                            value: tf,
                                            label:
                                                tf === '12h'
                                                    ? '12-hour (1:30 PM)'
                                                    : '24-hour (13:30)',
                                        }))}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message: errors.time_format,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="first_day_of_week">
                                    First day of week
                                </FieldLabel>
                                <FieldContent>
                                    <SettingsSelect
                                        id="first_day_of_week"
                                        value={data.first_day_of_week}
                                        onValueChange={(value) =>
                                            setData('first_day_of_week', value)
                                        }
                                        options={WEEKDAY_OPTIONS}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors.first_day_of_week,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="locale">
                                    Language
                                </FieldLabel>
                                <FieldContent>
                                    <SettingsSelect
                                        id="locale"
                                        value={data.locale}
                                        onValueChange={(value) =>
                                            setData('locale', value)
                                        }
                                        options={LOCALE_OPTIONS}
                                    />
                                    <FieldError
                                        errors={[{ message: errors.locale }]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>
                    </FieldGroup>
                </SettingsSection>

                {localization.address && (
                    <SettingsSection
                        title="Address"
                        description="Captured during onboarding. Edits to the physical address are coming in a later release."
                    >
                        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                            <AddressLine
                                label="Country"
                                value={localization.country}
                            />
                            <AddressLine
                                label="State / region"
                                value={localization.state}
                            />
                            <AddressLine
                                label="City"
                                value={localization.city}
                            />
                            <AddressLine
                                label="Postal code"
                                value={localization.postal_code}
                            />
                            <div className="sm:col-span-2">
                                <AddressLine
                                    label="Street address"
                                    value={localization.address}
                                />
                            </div>
                        </dl>
                    </SettingsSection>
                )}
            </form>
        </>
    );
}

LocalizationSettingsEdit.layout = {
    breadcrumbs: [
        { title: 'Settings', href: '/settings' },
        { title: 'Localization', href: '#' },
    ],
};

function AddressLine({
    label,
    value,
}: {
    label: string;
    value: string | null;
}) {
    return (
        <div className="flex flex-col gap-0.5">
            <dt className="text-xs font-medium text-muted-foreground">
                {label}
            </dt>
            <dd className="text-sm text-foreground">
                {value ?? (
                    <span className="text-muted-foreground italic">
                        Not set
                    </span>
                )}
            </dd>
        </div>
    );
}
