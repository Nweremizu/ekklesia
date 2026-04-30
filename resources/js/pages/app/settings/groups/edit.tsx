import { Head } from '@inertiajs/react';
import type {FormEvent} from 'react';
import { toast } from 'sonner';
import { update } from '@/actions/App/Http/Controllers/Settings/GroupSettingsController';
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

const GROUPS_SETTINGS_FORM_ID = 'groups-settings-form';

type GroupsSettings = {
    default_group_type: string;
    group_directory_public: boolean;
    group_join_approval_required: boolean;
    group_max_members: number | null;
    group_leader_required: boolean;
    group_default_meeting_frequency: string;
};

type PageProps = {
    groups: GroupsSettings;
    groupTypes: string[];
    meetingFrequencies: string[];
};

type FormData = {
    default_group_type: string;
    group_directory_public: boolean;
    group_join_approval_required: boolean;
    group_max_members: number | null;
    group_leader_required: boolean;
    group_default_meeting_frequency: string;
};

const GROUP_TYPE_LABELS: Record<string, string> = {
    small_group: 'Small group',
};

const MEETING_FREQUENCY_LABELS: Record<string, string> = {
    weekly: 'Weekly',
    biweekly: 'Every other week',
    monthly: 'Monthly',
    none: 'No set frequency',
};

function toTitleCase(value: string): string {
    return value
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (match) => match.toUpperCase());
}

export default function GroupsSettingsEdit({
    groups,
    groupTypes,
    meetingFrequencies,
}: PageProps) {
    const form = useSettingsForm<FormData>({
        formId: GROUPS_SETTINGS_FORM_ID,
        initialValues: {
            default_group_type: groups.default_group_type ?? 'small_group',
            group_directory_public: groups.group_directory_public ?? false,
            group_join_approval_required:
                groups.group_join_approval_required ?? true,
            group_max_members: groups.group_max_members,
            group_leader_required: groups.group_leader_required ?? true,
            group_default_meeting_frequency:
                groups.group_default_meeting_frequency ?? 'weekly',
        },
        footer: {
            submitLabel: 'Save group settings',
            hint: 'Group defaults apply to newly created groups only.',
        },
    });

    const { data, setData, errors } = form;

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();

        form.submitAndCommit('put', update.url(), {
            onSuccess: () => {
                toast.success('Group defaults updated.');
            },
            onError: () => toast.error('Please fix the highlighted fields.'),
        });
    };

    return (
        <>
            <Head title="Groups Settings" />

            <form
                {...form.formProps}
                onSubmit={handleSubmit}
                className="space-y-6"
            >
                <SectionHeader
                    title="Groups"
                    description="Set the defaults and access rules used when groups are created and discovered."
                    eyebrow="Groups"
                    descriptionVariant="subtle"
                />

                <SettingsSection
                    title="Group defaults"
                    description="Starting values for new groups."
                    density="compact"
                >
                    <FieldGroup>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="default_group_type">
                                    Default group type
                                </FieldLabel>
                                <FieldContent>
                                    <SettingsSelect
                                        id="default_group_type"
                                        value={data.default_group_type}
                                        onValueChange={(value) =>
                                            setData('default_group_type', value)
                                        }
                                        options={groupTypes.map(
                                            (groupType) => ({
                                                value: groupType,
                                                label:
                                                    GROUP_TYPE_LABELS[
                                                        groupType
                                                    ] ?? toTitleCase(groupType),
                                            }),
                                        )}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors.default_group_type,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="group_default_meeting_frequency">
                                    Meeting frequency
                                </FieldLabel>
                                <FieldContent>
                                    <SettingsSelect
                                        id="group_default_meeting_frequency"
                                        value={
                                            data.group_default_meeting_frequency
                                        }
                                        onValueChange={(value) =>
                                            setData(
                                                'group_default_meeting_frequency',
                                                value,
                                            )
                                        }
                                        options={meetingFrequencies.map(
                                            (frequency) => ({
                                                value: frequency,
                                                label:
                                                    MEETING_FREQUENCY_LABELS[
                                                        frequency
                                                    ] ?? toTitleCase(frequency),
                                            }),
                                        )}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors.group_default_meeting_frequency,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>

                        <Field>
                            <FieldLabel htmlFor="group_max_members">
                                Maximum members per group
                            </FieldLabel>
                            <FieldContent>
                                <Input
                                    id="group_max_members"
                                    type="number"
                                    min={1}
                                    max={10000}
                                    value={data.group_max_members ?? ''}
                                    onChange={(event) =>
                                        setData(
                                            'group_max_members',
                                            event.target.value === ''
                                                ? null
                                                : Number(event.target.value),
                                        )
                                    }
                                    placeholder="Leave blank for no limit"
                                />
                                <FieldError
                                    errors={[
                                        {
                                            message: errors.group_max_members,
                                        },
                                    ]}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Leave this blank if groups do not have a
                                    hard cap.
                                </p>
                            </FieldContent>
                        </Field>
                    </FieldGroup>
                </SettingsSection>

                <SettingsSection
                    title="Directory & access rules"
                    description="Who can find groups and how members join."
                    density="compact"
                >
                    <FieldGroup>
                        <BooleanSettingField
                            id="group_directory_public"
                            label="Public group directory"
                            checked={data.group_directory_public}
                            onCheckedChange={(checked) =>
                                setData('group_directory_public', checked)
                            }
                            onLabel="Visible to members"
                            offLabel="Hidden by default"
                            error={errors.group_directory_public}
                            density="compact"
                        />

                        <BooleanSettingField
                            id="group_join_approval_required"
                            label="Require join approval"
                            checked={data.group_join_approval_required}
                            onCheckedChange={(checked) =>
                                setData('group_join_approval_required', checked)
                            }
                            onLabel="Approval required"
                            offLabel="Open join"
                            error={errors.group_join_approval_required}
                            density="compact"
                        />

                        <BooleanSettingField
                            id="group_leader_required"
                            label="Require assigned leader"
                            checked={data.group_leader_required}
                            onCheckedChange={(checked) =>
                                setData('group_leader_required', checked)
                            }
                            onLabel="Leader required"
                            offLabel="Leader optional"
                            error={errors.group_leader_required}
                            density="compact"
                        />
                    </FieldGroup>
                </SettingsSection>
            </form>
        </>
    );
}

GroupsSettingsEdit.layout = {
    breadcrumbs: [
        { title: 'Settings', href: '/settings' },
        { title: 'Groups', href: '#' },
    ],
};
