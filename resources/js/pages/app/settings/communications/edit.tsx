import { Head, Link } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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

const COMMUNICATIONS_SETTINGS_FORM_ID = 'communications-settings-form';

type CommunicationsSettings = {
    mail_from_name: string | null;
    mail_from_email: string | null;
    mail_reply_to: string | null;
    smtp_host: string | null;
    smtp_port: number | null;
    smtp_username: string | null;
    smtp_password_set: boolean;
    smtp_encryption: string | null;
    sender_domain_verified: boolean;
    sms_sender_id: string | null;
    sms_monthly_cap: number | null;
    push_notifications_enabled: boolean;
    announcement_default_channels: string[] | null;
};

type EmailTemplateSummary = {
    id: string;
    key: string;
    subject: string;
    is_active: boolean;
};

type PageProps = {
    communications: CommunicationsSettings;
    encryptionOptions: string[];
    templates: EmailTemplateSummary[];
};

type FormData = {
    mail_from_name: string;
    mail_from_email: string;
    mail_reply_to: string;
    smtp_host: string;
    smtp_port: number | '';
    smtp_username: string;
    smtp_password: string;
    smtp_encryption: string;
    sms_sender_id: string;
    sms_monthly_cap: number | '';
    push_notifications_enabled: boolean;
    announcement_default_channels: string[];
};

const ENCRYPTION_LABELS: Record<string, string> = {
    tls: 'TLS',
    ssl: 'SSL',
    none: 'None',
};

const CHANNEL_OPTIONS: Array<{
    value: string;
    label: string;
    description: string;
}> = [
    {
        value: 'email',
        label: 'Email',
        description: 'Use church email templates and SMTP settings.',
    },
    {
        value: 'sms',
        label: 'SMS',
        description: 'Send short reminders through your SMS provider.',
    },
    {
        value: 'push',
        label: 'Push',
        description: 'Deliver app notifications when available.',
    },
];

function toTitleCase(value: string): string {
    return value
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (match) => match.toUpperCase());
}

function toIntegerOrEmpty(value: string): number | '' {
    if (value === '') {
        return '';
    }

    const numericValue = Number(value);

    return Number.isFinite(numericValue) ? numericValue : '';
}

export default function CommunicationsSettingsEdit({
    communications,
    encryptionOptions,
    templates,
}: PageProps) {
    const form = useSettingsForm<FormData>({
        formId: COMMUNICATIONS_SETTINGS_FORM_ID,
        initialValues: {
            mail_from_name: communications.mail_from_name ?? '',
            mail_from_email: communications.mail_from_email ?? '',
            mail_reply_to: communications.mail_reply_to ?? '',
            smtp_host: communications.smtp_host ?? '',
            smtp_port: communications.smtp_port ?? '',
            smtp_username: communications.smtp_username ?? '',
            smtp_password: '',
            smtp_encryption: communications.smtp_encryption ?? '',
            sms_sender_id: communications.sms_sender_id ?? '',
            sms_monthly_cap: communications.sms_monthly_cap ?? '',
            push_notifications_enabled:
                communications.push_notifications_enabled ?? true,
            announcement_default_channels:
                communications.announcement_default_channels ?? ['email'],
        },
        footer: {
            submitLabel: 'Save communications settings',
            hint: 'Template body changes are saved in each template editor.',
        },
    });

    const { data, setData, errors, reset } = form;
    const nestedErrors = errors as Record<string, string | undefined>;

    const toggleChannel = (channel: string, checked: boolean) => {
        if (checked) {
            setData(
                'announcement_default_channels',
                Array.from(
                    new Set([...data.announcement_default_channels, channel]),
                ),
            );

            return;
        }

        setData(
            'announcement_default_channels',
            data.announcement_default_channels.filter(
                (existingChannel) => existingChannel !== channel,
            ),
        );
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();

        form.submitAndCommit('put', '/settings/communications', {
            commitData: (currentData) => ({
                ...currentData,
                smtp_password: '',
            }),
            onSuccess: () => {
                toast.success('Communications settings updated.');
                reset('smtp_password');
            },
            onError: () => toast.error('Please fix the highlighted fields.'),
        });
    };

    const channelErrorKey = Object.keys(nestedErrors).find((key) =>
        key.startsWith('announcement_default_channels.'),
    );

    return (
        <>
            <Head title="Communications Settings" />

            <form
                {...form.formProps}
                onSubmit={handleSubmit}
                className="space-y-6"
            >
                <SectionHeader
                    title="Communications"
                    description="Email sender profile, SMTP transport, SMS defaults, and message templates."
                    eyebrow="Communications"
                />

                <SettingsSection
                    title="Email sender profile"
                    description="Define the sender identity recipients see for outbound emails."
                >
                    <FieldGroup>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="mail_from_name">
                                    From name
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="mail_from_name"
                                        value={data.mail_from_name}
                                        onChange={(event) =>
                                            setData(
                                                'mail_from_name',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Grace Assembly"
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message: errors.mail_from_name,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="mail_from_email">
                                    From email
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="mail_from_email"
                                        type="email"
                                        value={data.mail_from_email}
                                        onChange={(event) =>
                                            setData(
                                                'mail_from_email',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="no-reply@church.org"
                                        inputMode="email"
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message: errors.mail_from_email,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>

                        <Field>
                            <FieldLabel htmlFor="mail_reply_to">
                                Reply-to email
                            </FieldLabel>
                            <FieldContent>
                                <Input
                                    id="mail_reply_to"
                                    type="email"
                                    value={data.mail_reply_to}
                                    onChange={(event) =>
                                        setData(
                                            'mail_reply_to',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="office@church.org"
                                    inputMode="email"
                                />
                                <FieldError
                                    errors={[
                                        {
                                            message: errors.mail_reply_to,
                                        },
                                    ]}
                                />
                            </FieldContent>
                        </Field>

                        <div className="border-t border-border/50 py-2 text-xs text-muted-foreground">
                            <span className="mr-2 inline-block">
                                Sender domain:
                            </span>
                            <Badge
                                variant={
                                    communications.sender_domain_verified
                                        ? 'default'
                                        : 'outline'
                                }
                            >
                                {communications.sender_domain_verified
                                    ? 'Verified'
                                    : 'Not verified'}
                            </Badge>
                        </div>
                    </FieldGroup>
                </SettingsSection>

                <SettingsSection
                    title="SMTP transport"
                    description="Connection settings used to deliver church emails."
                >
                    <FieldGroup>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="smtp_host">
                                    SMTP host
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="smtp_host"
                                        value={data.smtp_host}
                                        onChange={(event) =>
                                            setData(
                                                'smtp_host',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="smtp.mailprovider.com"
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message: errors.smtp_host,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="smtp_port">
                                    SMTP port
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="smtp_port"
                                        type="number"
                                        min={1}
                                        max={65535}
                                        value={data.smtp_port}
                                        onChange={(event) =>
                                            setData(
                                                'smtp_port',
                                                toIntegerOrEmpty(
                                                    event.target.value,
                                                ),
                                            )
                                        }
                                        inputMode="numeric"
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message: errors.smtp_port,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="smtp_username">
                                    SMTP username
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="smtp_username"
                                        value={data.smtp_username}
                                        onChange={(event) =>
                                            setData(
                                                'smtp_username',
                                                event.target.value,
                                            )
                                        }
                                        autoComplete="username"
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message: errors.smtp_username,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="smtp_encryption">
                                    Encryption
                                </FieldLabel>
                                <FieldContent>
                                    <SettingsSelect
                                        id="smtp_encryption"
                                        value={data.smtp_encryption}
                                        onValueChange={(value) =>
                                            setData('smtp_encryption', value)
                                        }
                                        placeholder="Select encryption"
                                        options={[
                                            {
                                                value: '',
                                                label: 'Select encryption',
                                            },
                                            ...encryptionOptions.map(
                                                (option) => ({
                                                    value: option,
                                                    label:
                                                        ENCRYPTION_LABELS[
                                                            option
                                                        ] ??
                                                        toTitleCase(option),
                                                }),
                                            ),
                                        ]}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message: errors.smtp_encryption,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>

                        <Field>
                            <FieldLabel htmlFor="smtp_password">
                                SMTP password
                            </FieldLabel>
                            <FieldContent>
                                <Input
                                    id="smtp_password"
                                    type="password"
                                    value={data.smtp_password}
                                    onChange={(event) =>
                                        setData(
                                            'smtp_password',
                                            event.target.value,
                                        )
                                    }
                                    autoComplete="new-password"
                                    placeholder={
                                        communications.smtp_password_set
                                            ? 'Leave blank to keep current password'
                                            : 'Enter SMTP password'
                                    }
                                />
                                <p className="text-xs text-muted-foreground">
                                    {communications.smtp_password_set
                                        ? 'A password is already stored. Leave this empty to keep it unchanged.'
                                        : 'This password is encrypted at rest and never returned in full to the UI.'}
                                </p>
                                <FieldError
                                    errors={[
                                        {
                                            message: errors.smtp_password,
                                        },
                                    ]}
                                />
                            </FieldContent>
                        </Field>
                    </FieldGroup>
                </SettingsSection>

                <SettingsSection
                    title="SMS & default channels"
                    description="Define SMS sender defaults and fallback channels for announcements."
                >
                    <FieldGroup>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="sms_sender_id">
                                    SMS sender ID
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="sms_sender_id"
                                        value={data.sms_sender_id}
                                        onChange={(event) =>
                                            setData(
                                                'sms_sender_id',
                                                event.target.value,
                                            )
                                        }
                                        maxLength={11}
                                        placeholder="GRACECHURCH"
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message: errors.sms_sender_id,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="sms_monthly_cap">
                                    SMS monthly cap
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="sms_monthly_cap"
                                        type="number"
                                        min={0}
                                        value={data.sms_monthly_cap}
                                        onChange={(event) =>
                                            setData(
                                                'sms_monthly_cap',
                                                toIntegerOrEmpty(
                                                    event.target.value,
                                                ),
                                            )
                                        }
                                        inputMode="numeric"
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message: errors.sms_monthly_cap,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>

                        <BooleanSettingField
                            id="push_notifications_enabled"
                            label="Push notifications"
                            description="Allow announcements and reminders to use push delivery."
                            checked={data.push_notifications_enabled}
                            onCheckedChange={(checked) =>
                                setData('push_notifications_enabled', checked)
                            }
                            onLabel="Push delivery enabled"
                            offLabel="Push delivery disabled"
                            error={errors.push_notifications_enabled}
                        />

                        <Field>
                            <FieldLabel>
                                Default announcement channels
                            </FieldLabel>
                            <FieldContent>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                    {CHANNEL_OPTIONS.map((channel) => {
                                        const checked =
                                            data.announcement_default_channels.includes(
                                                channel.value,
                                            );

                                        return (
                                            <label
                                                key={channel.value}
                                                className="flex items-start gap-2 px-0 py-2 transition-colors"
                                            >
                                                <Checkbox
                                                    checked={checked}
                                                    onCheckedChange={(
                                                        isChecked,
                                                    ) =>
                                                        toggleChannel(
                                                            channel.value,
                                                            isChecked === true,
                                                        )
                                                    }
                                                    className="mt-0.5"
                                                />
                                                <span className="min-w-0">
                                                    <span className="block text-sm font-medium">
                                                        {channel.label}
                                                    </span>
                                                    <span className="block text-xs text-muted-foreground">
                                                        {channel.description}
                                                    </span>
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>
                                <FieldError
                                    errors={[
                                        {
                                            message:
                                                errors.announcement_default_channels,
                                        },
                                        {
                                            message: channelErrorKey
                                                ? nestedErrors[channelErrorKey]
                                                : undefined,
                                        },
                                    ]}
                                />
                            </FieldContent>
                        </Field>
                    </FieldGroup>
                </SettingsSection>

                <SettingsSection
                    title="Message templates"
                    description="Manage built-in templates used for invitations, reminders, and receipts."
                >
                    {templates.length === 0 ? (
                        <div className="border-t border-border/50 py-3 text-sm text-muted-foreground">
                            No templates are available yet.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {templates.map((template, idx) => (
                                <div
                                    key={template.id}
                                    className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${idx > 0 ? 'border-t border-border/50 pt-4' : ''}`}
                                >
                                    <div className="min-w-0 space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge variant="outline">
                                                {toTitleCase(template.key)}
                                            </Badge>
                                            <Badge
                                                variant={
                                                    template.is_active
                                                        ? 'default'
                                                        : 'outline'
                                                }
                                            >
                                                {template.is_active
                                                    ? 'Active'
                                                    : 'Disabled'}
                                            </Badge>
                                        </div>
                                        <p className="truncate text-sm text-foreground">
                                            {template.subject}
                                        </p>
                                    </div>

                                    <Button size="sm" variant="outline">
                                        <Link
                                            href={`/settings/communications/templates/${template.id}/edit`}
                                        >
                                            Edit template
                                        </Link>
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </SettingsSection>
            </form>
        </>
    );
}

CommunicationsSettingsEdit.layout = {
    breadcrumbs: [
        { title: 'Settings', href: '/settings' },
        { title: 'Communications', href: '/settings/communications' },
    ],
};
