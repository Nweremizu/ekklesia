import { Head } from '@inertiajs/react';
import type {FormEvent} from 'react';
import { toast } from 'sonner';
import { update } from '@/actions/App/Http/Controllers/Settings/MembershipSettingsController';
import { Checkbox } from '@/components/ui/checkbox';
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
import { SettingsFieldLabel } from '@/pages/app/settings/_shared/settings-field-label';
import { SettingsSection } from '@/pages/app/settings/_shared/settings-section';
import { SettingsSelect } from '@/pages/app/settings/_shared/settings-select';
import { useSettingsForm } from '@/pages/app/settings/_shared/use-settings-form';
import type { CustomMemberField } from '@/types/settings';
import { CustomFieldsRepeater } from './custom-fields-repeater';

const MEMBERSHIP_SETTINGS_FORM_ID = 'membership-settings-form';

type MembershipSettings = {
    default_membership_status: string;
    default_membership_type: string;
    required_member_fields: string[] | null;
    custom_member_fields: CustomMemberField[] | null;
    gdpr_consent_text: string | null;
    family_auto_link: boolean;
    minor_age_cutoff: number;
    photo_on_file_required: boolean;
    duplicate_merge_strategy: string;
};

type PageProps = {
    membership: MembershipSettings;
    statuses: string[];
    types: string[];
    mergeStrategies: string[];
};

type FormData = {
    default_membership_status: string;
    default_membership_type: string;
    required_member_fields: string[];
    custom_member_fields: CustomMemberField[];
    gdpr_consent_text: string;
    family_auto_link: boolean;
    minor_age_cutoff: number;
    photo_on_file_required: boolean;
    duplicate_merge_strategy: string;
};

const REQUIRED_MEMBER_FIELD_OPTIONS: { key: string; label: string }[] = [
    { key: 'first_name', label: 'First name' },
    { key: 'last_name', label: 'Last name' },
    { key: 'email', label: 'Email address' },
    { key: 'phone', label: 'Phone number' },
    { key: 'date_of_birth', label: 'Date of birth' },
    { key: 'gender', label: 'Gender' },
    { key: 'address', label: 'Address' },
    { key: 'family', label: 'Family relationship' },
];

const MERGE_STRATEGY_LABELS: Record<string, string> = {
    strict_email: 'Strict email matching',
    fuzzy_name_dob: 'Fuzzy match on name and date of birth',
};

function toTitleCase(value: string): string {
    return value
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (match) => match.toUpperCase());
}

function normalizeCustomField(field: CustomMemberField): CustomMemberField {
    return {
        key: field.key ?? '',
        label: field.label ?? '',
        type: field.type ?? 'text',
        required: field.required ?? false,
        options: field.options ?? undefined,
    };
}

export default function MembershipSettingsEdit({
    membership,
    statuses,
    types,
    mergeStrategies,
}: PageProps) {
    const initialCustomFields = (membership.custom_member_fields ?? []).map(
        (field) => normalizeCustomField(field),
    );

    const form = useSettingsForm<FormData>({
        formId: MEMBERSHIP_SETTINGS_FORM_ID,
        initialValues: {
            default_membership_status:
                membership.default_membership_status ?? 'visitor',
            default_membership_type:
                membership.default_membership_type ?? 'guest',
            required_member_fields: membership.required_member_fields ?? [],
            custom_member_fields: initialCustomFields,
            gdpr_consent_text: membership.gdpr_consent_text ?? '',
            family_auto_link: membership.family_auto_link ?? false,
            minor_age_cutoff: membership.minor_age_cutoff ?? 18,
            photo_on_file_required: membership.photo_on_file_required ?? false,
            duplicate_merge_strategy:
                membership.duplicate_merge_strategy ?? 'strict_email',
        },
        footer: {
            submitLabel: 'Save membership settings',
            hint: 'Required and custom fields are applied when new member profiles are created.',
        },
    });

    const { data, setData, errors } = form;
    const nestedErrors = errors as Record<string, string | undefined>;

    const toggleRequiredField = (fieldKey: string, checked: boolean) => {
        if (checked) {
            setData('required_member_fields', [
                ...data.required_member_fields,
                fieldKey,
            ]);

            return;
        }

        setData(
            'required_member_fields',
            data.required_member_fields.filter(
                (existingField) => existingField !== fieldKey,
            ),
        );
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();

        form.submitAndCommit('put', update.url(), {
            onSuccess: () => {
                toast.success('Membership defaults updated.');
            },
            onError: () => toast.error('Please fix the highlighted fields.'),
        });
    };

    const requiredFieldErrorKey = Object.keys(nestedErrors).find((key) =>
        key.startsWith('required_member_fields.'),
    );

    return (
        <>
            <Head title="Membership Settings" />

            <form
                {...form.formProps}
                onSubmit={handleSubmit}
                className="space-y-6"
            >
                <SectionHeader
                    title="Membership & people"
                    description="Defaults for new members, required fields, custom fields, and duplicate handling."
                    eyebrow="Membership"
                />

                <SettingsSection
                    title="Membership defaults"
                    description="Baseline values applied when creating a member profile."
                >
                    <FieldGroup>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="default_membership_status">
                                    Default status
                                </FieldLabel>
                                <FieldContent>
                                    <SettingsSelect
                                        id="default_membership_status"
                                        value={data.default_membership_status}
                                        onValueChange={(value) =>
                                            setData(
                                                'default_membership_status',
                                                value,
                                            )
                                        }
                                        options={statuses.map((status) => ({
                                            value: status,
                                            label: toTitleCase(status),
                                        }))}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors.default_membership_status,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="default_membership_type">
                                    Default type
                                </FieldLabel>
                                <FieldContent>
                                    <SettingsSelect
                                        id="default_membership_type"
                                        value={data.default_membership_type}
                                        onValueChange={(value) =>
                                            setData(
                                                'default_membership_type',
                                                value,
                                            )
                                        }
                                        options={types.map((type) => ({
                                            value: type,
                                            label: toTitleCase(type),
                                        }))}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors.default_membership_type,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>

                        <Field>
                            <FieldLabel htmlFor="duplicate_merge_strategy">
                                Duplicate merge strategy
                            </FieldLabel>
                            <FieldContent>
                                <SettingsSelect
                                    id="duplicate_merge_strategy"
                                    value={data.duplicate_merge_strategy}
                                    onValueChange={(value) =>
                                        setData(
                                            'duplicate_merge_strategy',
                                            value,
                                        )
                                    }
                                    options={mergeStrategies.map(
                                        (strategy) => ({
                                            value: strategy,
                                            label:
                                                MERGE_STRATEGY_LABELS[
                                                    strategy
                                                ] ?? toTitleCase(strategy),
                                        }),
                                    )}
                                />
                                <FieldError
                                    errors={[
                                        {
                                            message:
                                                errors.duplicate_merge_strategy,
                                        },
                                    ]}
                                />
                            </FieldContent>
                        </Field>
                    </FieldGroup>
                </SettingsSection>

                <SettingsSection
                    title="Data collection"
                    description="Choose required baseline fields and define additional custom fields."
                >
                    <FieldGroup>
                        <Field>
                            <SettingsFieldLabel
                                help="Choose which default member profile fields must be completed before a record can be saved."
                                helpLabel="More information about required member fields"
                            >
                                Required member fields
                            </SettingsFieldLabel>
                            <FieldContent>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                                    {REQUIRED_MEMBER_FIELD_OPTIONS.map(
                                        (option) => {
                                            const checked =
                                                data.required_member_fields.includes(
                                                    option.key,
                                                );

                                            return (
                                                <label
                                                    key={option.key}
                                                    className="flex items-center gap-2 px-0 py-2 text-sm transition-colors"
                                                >
                                                    <Checkbox
                                                        checked={checked}
                                                        onCheckedChange={(
                                                            isChecked,
                                                        ) =>
                                                            toggleRequiredField(
                                                                option.key,
                                                                isChecked ===
                                                                    true,
                                                            )
                                                        }
                                                    />
                                                    <span>{option.label}</span>
                                                </label>
                                            );
                                        },
                                    )}
                                </div>
                                <FieldError
                                    errors={[
                                        {
                                            message:
                                                errors.required_member_fields,
                                        },
                                        {
                                            message: requiredFieldErrorKey
                                                ? nestedErrors[
                                                      requiredFieldErrorKey
                                                  ]
                                                : undefined,
                                        },
                                    ]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <SettingsFieldLabel
                                help="Add church-specific fields like baptism date, department, or membership class completion."
                                helpLabel="More information about custom member fields"
                            >
                                Custom member fields
                            </SettingsFieldLabel>
                            <FieldContent>
                                <CustomFieldsRepeater
                                    value={data.custom_member_fields}
                                    onChange={(custom_member_fields) =>
                                        setData(
                                            'custom_member_fields',
                                            custom_member_fields,
                                        )
                                    }
                                    errors={nestedErrors}
                                />
                            </FieldContent>
                        </Field>
                    </FieldGroup>
                </SettingsSection>

                <SettingsSection
                    title="Family & compliance defaults"
                    description="Control profile and consent behavior for new member records."
                >
                    <FieldGroup>
                        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[12rem_minmax(0,1fr)_minmax(0,1fr)]">
                            <Field>
                                <SettingsFieldLabel
                                    htmlFor="minor_age_cutoff"
                                    help="Members below this age are treated as minors for consent and household workflows."
                                    helpLabel="More information about minor age cutoff"
                                >
                                    Minor age cutoff
                                </SettingsFieldLabel>
                                <FieldContent>
                                    <Input
                                        id="minor_age_cutoff"
                                        type="number"
                                        min={0}
                                        max={120}
                                        value={data.minor_age_cutoff}
                                        onChange={(event) =>
                                            setData(
                                                'minor_age_cutoff',
                                                Number(event.target.value),
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors.minor_age_cutoff,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <BooleanSettingField
                                id="family_auto_link"
                                label="Auto-link family members"
                                description="Attempt matching family relationships from incoming data and onboarding forms."
                                checked={data.family_auto_link}
                                onCheckedChange={(checked) =>
                                    setData('family_auto_link', checked)
                                }
                                onLabel="Auto-link enabled"
                                offLabel="Manual linking"
                                error={errors.family_auto_link}
                                density="compact"
                            />

                            <BooleanSettingField
                                id="photo_on_file_required"
                                label="Require photo on file"
                                description="Prompt administrators to upload profile photos while creating member records."
                                checked={data.photo_on_file_required}
                                onCheckedChange={(checked) =>
                                    setData('photo_on_file_required', checked)
                                }
                                onLabel="Photo required"
                                offLabel="Photo optional"
                                error={errors.photo_on_file_required}
                                density="compact"
                            />
                        </div>

                        <Field>
                            <SettingsFieldLabel
                                htmlFor="gdpr_consent_text"
                                help="This copy appears anywhere you request explicit consent for storing or processing member data."
                                helpLabel="More information about consent text"
                            >
                                Consent text
                            </SettingsFieldLabel>
                            <FieldContent>
                                <Textarea
                                    id="gdpr_consent_text"
                                    value={data.gdpr_consent_text}
                                    onChange={(event) =>
                                        setData(
                                            'gdpr_consent_text',
                                            event.target.value,
                                        )
                                    }
                                    rows={4}
                                    placeholder="By providing this information, I consent to data processing for ministry and administrative communication."
                                />
                                <FieldError
                                    errors={[
                                        {
                                            message: errors.gdpr_consent_text,
                                        },
                                    ]}
                                />
                            </FieldContent>
                        </Field>
                    </FieldGroup>
                </SettingsSection>
            </form>
        </>
    );
}

MembershipSettingsEdit.layout = {
    breadcrumbs: [
        { title: 'Settings', href: '/settings' },
        { title: 'Membership', href: '#' },
    ],
};
