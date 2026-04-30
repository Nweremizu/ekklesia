import { Head, Link } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Field,
    FieldContent,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { BooleanSettingField } from '@/pages/app/settings/_shared/boolean-setting-field';
import { SectionHeader } from '@/pages/app/settings/_shared/section-header';
import { SettingsSection } from '@/pages/app/settings/_shared/settings-section';
import { useSettingsForm } from '@/pages/app/settings/_shared/use-settings-form';

const COMMUNICATIONS_TEMPLATE_FORM_ID = 'communications-template-form';

type EmailTemplate = {
    id: string;
    key: string;
    subject: string;
    body_html: string;
    is_active: boolean;
};

type PageProps = {
    template: EmailTemplate;
};

type FormData = {
    subject: string;
    body_html: string;
    is_active: boolean;
};

const VARIABLE_HINTS: Record<string, string[]> = {
    welcome: ['{{ church.name }}', '{{ member.first_name }}'],
    invite: [
        '{{ invitee.first_name }}',
        '{{ inviter.name }}',
        '{{ invite.url }}',
    ],
    service_reminder: [
        '{{ member.first_name }}',
        '{{ service.name }}',
        '{{ service.date }}',
        '{{ service.time }}',
    ],
    birthday: ['{{ member.first_name }}', '{{ church.name }}'],
    giving_receipt: [
        '{{ member.first_name }}',
        '{{ church.name }}',
        '{{ gift.amount }}',
        '{{ gift.date }}',
    ],
};

function toTitleCase(value: string): string {
    return value
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (match) => match.toUpperCase());
}

export default function EmailTemplateEdit({ template }: PageProps) {
    const form = useSettingsForm<FormData>({
        formId: COMMUNICATIONS_TEMPLATE_FORM_ID,
        initialValues: {
            subject: template.subject,
            body_html: template.body_html,
            is_active: template.is_active,
        },
        footer: {
            submitLabel: 'Save template',
            hint: 'Template changes apply to future messages only.',
        },
    });

    const { data, setData, errors } = form;

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();

        form.submitAndCommit(
            'put',
            `/settings/communications/templates/${template.id}`,
            {
                onSuccess: () => {
                    toast.success('Template updated.');
                },
                onError: () =>
                    toast.error('Please fix the highlighted fields.'),
            },
        );
    };

    const hints = VARIABLE_HINTS[template.key] ?? ['{{ church.name }}'];

    return (
        <>
            <Head title={`Edit ${toTitleCase(template.key)} Template`} />

            <form
                {...form.formProps}
                onSubmit={handleSubmit}
                className="space-y-6"
            >
                <SectionHeader
                    title={`${toTitleCase(template.key)} template`}
                    description="Edit the subject and HTML body used for this communication template."
                    eyebrow="Communications"
                />

                <div>
                    <Button variant="ghost" size="sm">
                        <Link href="/settings/communications">
                            Back to communications settings
                        </Link>
                    </Button>
                </div>

                <SettingsSection
                    title="Template details"
                    description="Template key is fixed and used by system automation."
                >
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="template-key">
                                Template key
                            </FieldLabel>
                            <FieldContent>
                                <Input
                                    id="template-key"
                                    value={template.key}
                                    readOnly
                                    disabled
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="subject">
                                Email subject
                            </FieldLabel>
                            <FieldContent>
                                <Input
                                    id="subject"
                                    value={data.subject}
                                    onChange={(event) =>
                                        setData('subject', event.target.value)
                                    }
                                    required
                                />
                                <FieldError
                                    errors={[{ message: errors.subject }]}
                                />
                            </FieldContent>
                        </Field>

                        <BooleanSettingField
                            id="is_active"
                            label="Template status"
                            description="Inactive templates are skipped by automated sends."
                            checked={data.is_active}
                            onCheckedChange={(checked) =>
                                setData('is_active', checked)
                            }
                            onLabel="Template active"
                            offLabel="Template inactive"
                            error={errors.is_active}
                        />
                    </FieldGroup>
                </SettingsSection>

                <SettingsSection
                    title="Message body"
                    description="Use HTML markup and supported variables to personalize messages."
                >
                    <Field>
                        <FieldLabel htmlFor="body_html">HTML body</FieldLabel>
                        <FieldContent>
                            <Textarea
                                id="body_html"
                                value={data.body_html}
                                onChange={(event) =>
                                    setData('body_html', event.target.value)
                                }
                                rows={14}
                                required
                            />
                            <FieldError
                                errors={[{ message: errors.body_html }]}
                            />
                        </FieldContent>
                    </Field>

                    <div className="border-t border-border/50 py-3">
                        <p className="text-xs font-medium text-foreground">
                            Supported variables
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            These placeholders are replaced at send time.
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            {hints.map((hint) => (
                                <span
                                    key={hint}
                                    className="border border-border/70 bg-background px-2 py-1 font-mono text-xs"
                                >
                                    {hint}
                                </span>
                            ))}
                        </div>
                    </div>
                </SettingsSection>
            </form>
        </>
    );
}

EmailTemplateEdit.layout = {
    breadcrumbs: [
        { title: 'Settings', href: '/settings' },
        { title: 'Communications', href: '/settings/communications' },
        { title: 'Template', href: '#' },
    ],
};
