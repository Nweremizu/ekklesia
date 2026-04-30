import {
    Alert01Icon,
    Download04Icon,
    UserCheck01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Head, useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { update } from '@/actions/App/Http/Controllers/Settings/ComplianceSettingsController';
import {
    archive,
    changeSlug,
    deleteMethod,
    exportAllData,
    resetDemo,
    transferOwnership,
} from '@/actions/App/Http/Controllers/Settings/DangerZoneController';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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
import { Textarea } from '@/components/ui/textarea';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { SectionHeader } from '@/pages/app/settings/_shared/section-header';
import { SettingsSection } from '@/pages/app/settings/_shared/settings-section';
import { SettingsSelect } from '@/pages/app/settings/_shared/settings-select';
import { useSettingsForm } from '@/pages/app/settings/_shared/use-settings-form';
import { DangerAction } from './danger-action';
import { PiiMatrix } from './pii-matrix';

const COMPLIANCE_SETTINGS_FORM_ID = 'compliance-settings-form';

type PiiVisibility = {
    field: string;
    roles: string[];
};

type RoleOption = {
    id: string;
    name: string;
};

type OwnerCandidate = {
    id: string;
    name: string;
    email: string;
};

type PiiFieldOption = {
    key: string;
    label: string;
};

type ComplianceSettings = {
    inactive_member_purge_days: number | null;
    audit_log_retention_days: number | null;
    pii_visibility: PiiVisibility[] | null;
    cookie_banner_text: string | null;
    privacy_policy_url: string | null;
    terms_url: string | null;
};

type ChurchContext = {
    id: string;
    owner_id: string | null;
    slug: string;
    status: string;
    is_owner: boolean;
};

type PageProps = {
    compliance: ComplianceSettings;
    church: ChurchContext;
    roleOptions: RoleOption[];
    ownerCandidates: OwnerCandidate[];
    piiFieldOptions: PiiFieldOption[];
};

type ComplianceFormData = {
    inactive_member_purge_days: number | '';
    audit_log_retention_days: number;
    pii_visibility: PiiVisibility[];
    cookie_banner_text: string;
    privacy_policy_url: string;
    terms_url: string;
};

type TransferOwnershipFormData = {
    new_owner_id: string;
    confirm_slug: string;
};

type ChangeSlugFormData = {
    slug: string;
    confirm_current_slug: string;
};

type DeleteChurchFormData = {
    confirm_slug: string;
    acknowledge: boolean;
};

function toIntegerOrEmpty(value: string): number | '' {
    if (value === '') {
        return '';
    }

    const parsedValue = Number(value);

    return Number.isFinite(parsedValue) ? parsedValue : '';
}

export default function ComplianceSettingsEdit({
    compliance,
    church,
    roleOptions,
    ownerCandidates,
    piiFieldOptions,
}: PageProps) {
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    const complianceForm = useSettingsForm<ComplianceFormData>({
        formId: COMPLIANCE_SETTINGS_FORM_ID,
        initialValues: {
            inactive_member_purge_days:
                compliance.inactive_member_purge_days ?? '',
            audit_log_retention_days:
                compliance.audit_log_retention_days ?? 365,
            pii_visibility: compliance.pii_visibility ?? [],
            cookie_banner_text: compliance.cookie_banner_text ?? '',
            privacy_policy_url: compliance.privacy_policy_url ?? '',
            terms_url: compliance.terms_url ?? '',
        },
        footer: {
            submitLabel: 'Save compliance settings',
            hint: 'Retention and visibility changes affect future data access checks.',
        },
    });

    const transferForm = useForm<TransferOwnershipFormData>({
        new_owner_id: '',
        confirm_slug: '',
    });

    const slugForm = useForm<ChangeSlugFormData>({
        slug: '',
        confirm_current_slug: '',
    });

    const deleteForm = useForm<DeleteChurchFormData>({
        confirm_slug: '',
        acknowledge: false,
    });

    const archiveForm = useForm<Record<string, never>>({});
    const exportForm = useForm<Record<string, never>>({});
    const resetDemoForm = useForm<Record<string, never>>({});

    const ownerTransferCandidates = useMemo(
        () =>
            ownerCandidates.filter(
                (candidate) => candidate.id !== church.owner_id,
            ),
        [church.owner_id, ownerCandidates],
    );

    const nestedComplianceErrors = complianceForm.errors as Record<
        string,
        string | undefined
    >;

    const piiErrorKey = Object.keys(nestedComplianceErrors).find((key) =>
        key.startsWith('pii_visibility.'),
    );

    const togglePiiRole = (field: string, roleId: string, checked: boolean) => {
        const existingEntry =
            complianceForm.data.pii_visibility.find(
                (item) => item.field === field,
            ) ?? null;

        if (existingEntry === null && checked) {
            complianceForm.setData('pii_visibility', [
                ...complianceForm.data.pii_visibility,
                { field, roles: [roleId] },
            ]);

            return;
        }

        if (existingEntry === null) {
            return;
        }

        const nextRoles = checked
            ? Array.from(new Set([...existingEntry.roles, roleId]))
            : existingEntry.roles.filter(
                  (existingRoleId) => existingRoleId !== roleId,
              );

        const nextVisibility = complianceForm.data.pii_visibility
            .map((item) =>
                item.field === field ? { ...item, roles: nextRoles } : item,
            )
            .filter((item) => item.roles.length > 0);

        complianceForm.setData('pii_visibility', nextVisibility);
    };

    const submitComplianceSettings = (event: FormEvent) => {
        event.preventDefault();

        complianceForm.transform((data) => ({
            ...data,
            inactive_member_purge_days:
                data.inactive_member_purge_days === ''
                    ? null
                    : data.inactive_member_purge_days,
        }));

        complianceForm.submitAndCommit('put', update.url(), {
            onSuccess: () => {
                toast.success('Compliance settings updated.');
            },
            onError: () => toast.error('Please fix the highlighted fields.'),
        });
    };

    const submitTransferOwnership = (event: FormEvent) => {
        event.preventDefault();

        transferForm.post(transferOwnership.url(), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Ownership transferred.');
                transferForm.reset();
            },
            onError: () => toast.error('Could not transfer ownership.'),
        });
    };

    const submitSlugChange = (event: FormEvent) => {
        event.preventDefault();

        slugForm.post(changeSlug.url(), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Church slug updated.');
                slugForm.reset();
            },
            onError: () => toast.error('Please review the slug change fields.'),
        });
    };

    const submitDeleteChurch = () => {
        deleteForm.delete(deleteMethod.url(), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Church deletion scheduled.');
                setIsDeleteDialogOpen(false);
            },
            onError: () => {
                toast.error(
                    'Could not delete church. Check confirmation fields.',
                );
                setIsDeleteDialogOpen(false);
            },
        });
    };

    const submitArchive = () => {
        archiveForm.post(archive.url(), {
            preserveScroll: true,
            onSuccess: () => toast.success('Church archived.'),
            onError: () => toast.error('Could not archive church.'),
        });
    };

    const submitExport = () => {
        exportForm.post(exportAllData.url(), {
            preserveScroll: true,
            onSuccess: () => toast.success('Export queued.'),
            onError: () => toast.error('Could not queue export.'),
        });
    };

    const submitResetDemo = () => {
        resetDemoForm.post(resetDemo.url(), {
            preserveScroll: true,
            onSuccess: () => toast.success('Demo data reset.'),
            onError: (errors) => {
                toast.error(errors.church || 'Demo reset is unavailable.');
            },
        });
    };

    return (
        <>
            <Head title="Compliance Settings" />

            <form
                {...complianceForm.formProps}
                onSubmit={submitComplianceSettings}
                className="space-y-6"
            >
                <SectionHeader
                    title="Privacy, compliance & data"
                    description="Configure retention, legal policy links, and role-level PII visibility."
                    eyebrow="Compliance"
                />

                <SettingsSection
                    title="Retention policies"
                    description="Set how long sensitive and audit-related records should be retained."
                >
                    <FieldGroup>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="inactive_member_purge_days">
                                    Inactive member purge (days)
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="inactive_member_purge_days"
                                        type="number"
                                        min={30}
                                        max={3650}
                                        value={
                                            complianceForm.data
                                                .inactive_member_purge_days
                                        }
                                        onChange={(event) =>
                                            complianceForm.setData(
                                                'inactive_member_purge_days',
                                                toIntegerOrEmpty(
                                                    event.target.value,
                                                ),
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    complianceForm.errors
                                                        .inactive_member_purge_days,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="audit_log_retention_days">
                                    Audit log retention (days)
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="audit_log_retention_days"
                                        type="number"
                                        min={30}
                                        max={3650}
                                        value={
                                            complianceForm.data
                                                .audit_log_retention_days
                                        }
                                        onChange={(event) =>
                                            complianceForm.setData(
                                                'audit_log_retention_days',
                                                Number(event.target.value),
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    complianceForm.errors
                                                        .audit_log_retention_days,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>
                    </FieldGroup>
                </SettingsSection>

                <SettingsSection
                    title="PII visibility matrix"
                    description="Choose which roles can see each sensitive personal field."
                >
                    <PiiMatrix
                        fieldOptions={piiFieldOptions}
                        roleOptions={roleOptions}
                        value={complianceForm.data.pii_visibility}
                        onToggle={togglePiiRole}
                    />

                    <FieldError
                        errors={[
                            {
                                message: complianceForm.errors.pii_visibility,
                            },
                            {
                                message: piiErrorKey
                                    ? nestedComplianceErrors[piiErrorKey]
                                    : undefined,
                            },
                        ]}
                    />
                </SettingsSection>

                <SettingsSection
                    title="Legal policy links"
                    description="Publish your legal pages and cookie disclosure copy."
                >
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="cookie_banner_text">
                                Cookie banner text
                            </FieldLabel>
                            <FieldContent>
                                <Textarea
                                    id="cookie_banner_text"
                                    value={
                                        complianceForm.data.cookie_banner_text
                                    }
                                    onChange={(event) =>
                                        complianceForm.setData(
                                            'cookie_banner_text',
                                            event.target.value,
                                        )
                                    }
                                    rows={3}
                                    placeholder="We use cookies to improve your experience and analyze traffic."
                                />
                                <FieldError
                                    errors={[
                                        {
                                            message:
                                                complianceForm.errors
                                                    .cookie_banner_text,
                                        },
                                    ]}
                                />
                            </FieldContent>
                        </Field>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="privacy_policy_url">
                                    Privacy policy URL
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="privacy_policy_url"
                                        type="url"
                                        value={
                                            complianceForm.data
                                                .privacy_policy_url
                                        }
                                        onChange={(event) =>
                                            complianceForm.setData(
                                                'privacy_policy_url',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="https://example.org/privacy"
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    complianceForm.errors
                                                        .privacy_policy_url,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="terms_url">
                                    Terms URL
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="terms_url"
                                        type="url"
                                        value={complianceForm.data.terms_url}
                                        onChange={(event) =>
                                            complianceForm.setData(
                                                'terms_url',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="https://example.org/terms"
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    complianceForm.errors
                                                        .terms_url,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>
                    </FieldGroup>
                </SettingsSection>
            </form>

            <SettingsSection
                title="Danger zone"
                description="High-impact actions are intentionally guarded and may require password confirmation."
                className="mt-8"
            >
                <TooltipProvider>
                    <DangerAction
                        title="System identity"
                        description="Church UUID regeneration is intentionally disabled to preserve tenant links and external references."
                    >
                        <Tooltip>
                            <TooltipTrigger>
                                <span className="inline-flex">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled
                                    >
                                        Regenerate church UUID
                                    </Button>
                                </span>
                            </TooltipTrigger>
                            <TooltipContent>
                                UUID regeneration is not supported in this
                                release.
                            </TooltipContent>
                        </Tooltip>
                    </DangerAction>
                </TooltipProvider>

                <DangerAction
                    title="Transfer ownership"
                    description="Move church ownership to another existing user in this church."
                >
                    <form
                        onSubmit={submitTransferOwnership}
                        className="space-y-3"
                        noValidate
                    >
                        <FieldGroup>
                            <Field>
                                <FieldLabel htmlFor="new_owner_id">
                                    New owner
                                </FieldLabel>
                                <FieldContent>
                                    <SettingsSelect
                                        id="new_owner_id"
                                        value={transferForm.data.new_owner_id}
                                        onValueChange={(value) =>
                                            transferForm.setData(
                                                'new_owner_id',
                                                value,
                                            )
                                        }
                                        placeholder="Select a user"
                                        options={[
                                            {
                                                value: '',
                                                label: 'Select a user',
                                            },
                                            ...ownerTransferCandidates.map(
                                                (candidate) => ({
                                                    value: candidate.id,
                                                    label: `${candidate.name} (${candidate.email})`,
                                                }),
                                            ),
                                        ]}
                                        disabled={!church.is_owner}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    transferForm.errors
                                                        .new_owner_id,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="transfer_confirm_slug">
                                    Confirm current slug
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="transfer_confirm_slug"
                                        value={transferForm.data.confirm_slug}
                                        onChange={(event) =>
                                            transferForm.setData(
                                                'confirm_slug',
                                                event.target.value,
                                            )
                                        }
                                        placeholder={church.slug}
                                        disabled={!church.is_owner}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    transferForm.errors
                                                        .confirm_slug,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </FieldGroup>

                        <Button
                            type="submit"
                            variant="outline"
                            className="gap-2"
                            disabled={
                                !church.is_owner || transferForm.processing
                            }
                        >
                            <HugeiconsIcon
                                icon={UserCheck01Icon}
                                className="size-4"
                                aria-hidden
                            />
                            {transferForm.processing
                                ? 'Transferring...'
                                : 'Transfer ownership'}
                        </Button>
                    </form>
                </DangerAction>

                <DangerAction
                    title="Change church slug"
                    description="Update the canonical slug and preserve a redirect record for the previous slug."
                >
                    <form
                        onSubmit={submitSlugChange}
                        className="space-y-3"
                        noValidate
                    >
                        <FieldGroup>
                            <Field>
                                <FieldLabel htmlFor="slug">New slug</FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="slug"
                                        value={slugForm.data.slug}
                                        onChange={(event) =>
                                            slugForm.setData(
                                                'slug',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="new-church-slug"
                                        disabled={!church.is_owner}
                                    />
                                    <FieldError
                                        errors={[
                                            { message: slugForm.errors.slug },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="confirm_current_slug">
                                    Confirm current slug
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="confirm_current_slug"
                                        value={
                                            slugForm.data.confirm_current_slug
                                        }
                                        onChange={(event) =>
                                            slugForm.setData(
                                                'confirm_current_slug',
                                                event.target.value,
                                            )
                                        }
                                        placeholder={church.slug}
                                        disabled={!church.is_owner}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    slugForm.errors
                                                        .confirm_current_slug,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </FieldGroup>

                        <Button
                            type="submit"
                            variant="outline"
                            disabled={!church.is_owner || slugForm.processing}
                        >
                            {slugForm.processing
                                ? 'Updating...'
                                : 'Update slug'}
                        </Button>
                    </form>
                </DangerAction>

                <DangerAction
                    title="Archive church"
                    description="Set church status to suspended while preserving data and settings."
                    tone="destructive"
                >
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={submitArchive}
                        disabled={!church.is_owner || archiveForm.processing}
                    >
                        {archiveForm.processing
                            ? 'Archiving...'
                            : 'Archive church'}
                    </Button>
                </DangerAction>

                <DangerAction
                    title="Export all data"
                    description="Queue an export archive containing members, families, groups, services, and attendance."
                >
                    <Button
                        type="button"
                        variant="outline"
                        className="gap-2"
                        onClick={submitExport}
                        disabled={exportForm.processing}
                    >
                        <HugeiconsIcon
                            icon={Download04Icon}
                            className="size-4"
                            aria-hidden
                        />
                        {exportForm.processing
                            ? 'Queuing export...'
                            : 'Queue export'}
                    </Button>
                </DangerAction>

                <DangerAction
                    title="Reset demo data"
                    description="Trial churches can reset demo data to restore a clean sandbox state."
                >
                    <Button
                        type="button"
                        variant="outline"
                        onClick={submitResetDemo}
                        disabled={
                            church.status !== 'trial' ||
                            !church.is_owner ||
                            resetDemoForm.processing
                        }
                    >
                        {resetDemoForm.processing
                            ? 'Resetting...'
                            : 'Reset demo data'}
                    </Button>
                </DangerAction>

                <DangerAction
                    title="Delete church"
                    description="Soft-delete this church now. It will be permanently removed after 30 days."
                    tone="destructive"
                >
                    <form className="space-y-3" noValidate>
                        <FieldGroup>
                            <Field>
                                <FieldLabel htmlFor="delete_confirm_slug">
                                    Type current slug
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="delete_confirm_slug"
                                        value={deleteForm.data.confirm_slug}
                                        onChange={(event) =>
                                            deleteForm.setData(
                                                'confirm_slug',
                                                event.target.value,
                                            )
                                        }
                                        placeholder={church.slug}
                                        disabled={!church.is_owner}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    deleteForm.errors
                                                        .confirm_slug,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="acknowledge">
                                    Confirmation
                                </FieldLabel>
                                <FieldContent>
                                    <label className="flex items-center gap-2 px-0 py-2 text-sm">
                                        <Checkbox
                                            id="acknowledge"
                                            checked={
                                                deleteForm.data.acknowledge
                                            }
                                            onCheckedChange={(checked) =>
                                                deleteForm.setData(
                                                    'acknowledge',
                                                    checked === true,
                                                )
                                            }
                                            disabled={!church.is_owner}
                                        />
                                        <span>
                                            I understand this church will be
                                            hard deleted after 30 days.
                                        </span>
                                    </label>
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    deleteForm.errors
                                                        .acknowledge,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </FieldGroup>

                        <Button
                            type="button"
                            variant="destructive"
                            className="gap-2"
                            disabled={!church.is_owner || deleteForm.processing}
                            onClick={() => setIsDeleteDialogOpen(true)}
                        >
                            <HugeiconsIcon
                                icon={Alert01Icon}
                                className="size-4"
                                aria-hidden
                            />
                            Delete church
                        </Button>
                    </form>
                </DangerAction>
            </SettingsSection>

            <AlertDialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete church?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action signs you out immediately and schedules
                            permanent deletion in 30 days. Ensure slug
                            confirmation and acknowledgment are complete.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleteForm.processing}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            className="text-destructive-foreground bg-destructive hover:bg-destructive/90"
                            onClick={submitDeleteChurch}
                            disabled={deleteForm.processing}
                        >
                            {deleteForm.processing
                                ? 'Deleting...'
                                : 'Confirm delete'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}

ComplianceSettingsEdit.layout = {
    breadcrumbs: [
        { title: 'Settings', href: '/settings' },
        { title: 'Compliance', href: '/settings/compliance' },
    ],
};
