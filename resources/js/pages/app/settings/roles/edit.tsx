import {
    Delete02Icon,
    PlusSignIcon,
    Shield01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Head, router, useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { update as updateInvitations } from '@/actions/App/Http/Controllers/Settings/InvitationSettingsController';
import {
    destroy as destroyRole,
    store as storeRole,
    update as updateRoles,
} from '@/actions/App/Http/Controllers/Settings/RoleMatrixController';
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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
import { PermissionMatrix } from './permission-matrix';

const ROLES_MATRIX_FORM_ID = 'roles-matrix-settings-form';
const ROLES_INVITATION_FORM_ID = 'roles-invitation-settings-form';

type Role = {
    id: string;
    name: string;
    description: string | null;
    is_system: boolean;
    permissions: string[];
};

type PermissionGroup = {
    key: string;
    label: string;
    permissions: Array<{
        value: string;
        label: string;
    }>;
};

type InvitationSettings = {
    invitation_expiry_days: number | null;
    default_invite_role_id: string | null;
    two_person_rule_enabled: boolean | null;
};

type RoleOption = {
    id: string;
    name: string;
};

type PageProps = {
    roles: Role[];
    permissionGroups: PermissionGroup[];
    roleOptions: RoleOption[];
    invitation: InvitationSettings;
};

type MatrixFormData = {
    roles: Array<{
        id: string;
        permissions: string[];
    }>;
};

type InvitationFormData = {
    default_invite_role_id: string;
};

type CustomRoleFormData = {
    name: string;
};

function isProtectedRole(role: Role): boolean {
    return role.is_system || role.name === 'Admin' || role.name === 'Staff';
}

export default function RolesSettingsEdit({
    roles,
    permissionGroups,
    roleOptions,
    invitation,
}: PageProps) {
    const [isCreateRoleOpen, setIsCreateRoleOpen] = useState(false);
    const [rolePendingDelete, setRolePendingDelete] = useState<Role | null>(
        null,
    );

    const normalizedRoles = useMemo(
        () =>
            roles.map((role) => ({
                ...role,
                permissions: role.permissions ?? [],
            })),
        [roles],
    );

    const matrixForm = useSettingsForm<MatrixFormData>({
        formId: ROLES_MATRIX_FORM_ID,
        initialValues: {
            roles: normalizedRoles.map((role) => ({
                id: role.id,
                permissions: role.permissions,
            })),
        },
        footer: {
            submitLabel: 'Save role matrix',
            hint: 'The Admin role is server-enforced as full access and cannot be downgraded.',
            priority: 0,
        },
    });

    const invitationForm = useSettingsForm<InvitationFormData>({
        formId: ROLES_INVITATION_FORM_ID,
        initialValues: {
            default_invite_role_id: invitation.default_invite_role_id ?? '',
        },
        footer: {
            submitLabel: 'Save invitation settings',
            hint: 'This default is used when an invitation does not specify a role.',
            priority: 1,
        },
    });

    const customRoleForm = useForm<CustomRoleFormData>({
        name: '',
    });

    const toggleRolePermission = (
        roleId: string,
        permission: string,
        checked: boolean,
    ) => {
        const targetRole = normalizedRoles.find((role) => role.id === roleId);

        if (!targetRole || targetRole.name === 'Admin') {
            return;
        }

        matrixForm.setData(
            'roles',
            matrixForm.data.roles.map((role) => {
                if (role.id !== roleId) {
                    return role;
                }

                const permissions = checked
                    ? Array.from(new Set([...role.permissions, permission]))
                    : role.permissions.filter(
                          (existingPermission) =>
                              existingPermission !== permission,
                      );

                return {
                    ...role,
                    permissions,
                };
            }),
        );
    };

    const submitMatrix = (event: FormEvent) => {
        event.preventDefault();

        matrixForm.submitAndCommit('put', updateRoles.url(), {
            onSuccess: () => {
                toast.success('Role permissions updated.');
            },
            onError: () =>
                toast.error('Please review the role matrix before saving.'),
        });
    };

    const submitInvitationSettings = (event: FormEvent) => {
        event.preventDefault();

        invitationForm.transform((data) => ({
            ...data,
            default_invite_role_id: data.default_invite_role_id || null,
        }));

        invitationForm.submitAndCommit('put', updateInvitations.url(), {
            onSuccess: () => {
                toast.success('Invitation settings updated.');
            },
            onError: () =>
                toast.error(
                    'Please fix the invite default field and try again.',
                ),
        });
    };

    const submitCustomRole = (event: FormEvent) => {
        event.preventDefault();

        customRoleForm.post(storeRole.url(), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Custom role created.');
                setIsCreateRoleOpen(false);
                customRoleForm.reset();
            },
            onError: () =>
                toast.error('Could not create role. Review the form fields.'),
        });
    };

    const confirmDeleteRole = () => {
        if (!rolePendingDelete) {
            return;
        }

        router.delete(destroyRole.url(rolePendingDelete.id), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Role deleted.');
                setRolePendingDelete(null);
            },
            onError: (errors) => {
                toast.error(
                    errors.role ||
                        'Unable to delete this role right now. Try again.',
                );
                setRolePendingDelete(null);
            },
        });
    };

    return (
        <>
            <Head title="Roles & Access Settings" />

            <SectionHeader
                title="Roles, permissions & invitations"
                description="Manage role access and default invitation policies for your church team."
                eyebrow="Roles & access"
            />

            <form
                {...matrixForm.formProps}
                onSubmit={submitMatrix}
                className="space-y-6"
            >
                <SettingsSection
                    title="Permission matrix"
                    description="Grant or revoke permission groups for each role. The Admin role always retains full access."
                >
                    <div className="space-y-4 border-b border-border/50 pb-4">
                        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                            <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                                Review role capabilities across members, groups,
                                attendance, communications, and settings in one
                                full-width matrix.
                            </p>

                            <Button
                                type="button"
                                variant="outline"
                                className="gap-2 self-start"
                                onClick={() => setIsCreateRoleOpen(true)}
                            >
                                <HugeiconsIcon
                                    icon={PlusSignIcon}
                                    className="size-4"
                                    aria-hidden
                                />{' '}
                                {/* IGNORE */}
                                Add custom role
                            </Button>
                        </div>

                        <p className="text-xs leading-5 text-muted-foreground">
                            Adjust role capabilities across members, groups,
                            attendance, communications, and settings without
                            splitting the section into side panels.
                        </p>
                    </div>

                    <PermissionMatrix
                        roles={normalizedRoles}
                        permissionGroups={permissionGroups}
                        values={matrixForm.data.roles}
                        onToggle={toggleRolePermission}
                    />

                    <FieldError
                        errors={[
                            {
                                message: matrixForm.errors.roles,
                            },
                        ]}
                    />

                    <div className="border-t border-border/50 pt-4">
                        <div className="mb-3 flex items-center gap-2">
                            <HugeiconsIcon
                                icon={Shield01Icon}
                                className="size-4 text-muted-foreground"
                                aria-hidden
                            />{' '}
                            {/* IGNORE */}
                            <h3 className="text-sm font-semibold tracking-tight">
                                Role lifecycle
                            </h3>
                        </div>

                        <div className="space-y-4">
                            {normalizedRoles.map((role, roleIdx) => (
                                <div
                                    key={role.id}
                                    className={`flex flex-wrap items-center justify-between gap-3 px-0 py-2 ${roleIdx > 0 ? 'border-t border-border/50 pt-4' : ''}`}
                                >
                                    <div>
                                        <p className="text-sm font-medium">
                                            {role.name}
                                        </p>
                                        {role.description && (
                                            <p className="text-xs text-muted-foreground">
                                                {role.description}
                                            </p>
                                        )}
                                    </div>

                                    {isProtectedRole(role) ? (
                                        <Badge variant="outline">
                                            Protected role
                                        </Badge>
                                    ) : (
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            className="gap-1"
                                            onClick={() =>
                                                setRolePendingDelete(role)
                                            }
                                        >
                                            <HugeiconsIcon
                                                icon={Delete02Icon}
                                                className="size-3.5"
                                                aria-hidden
                                            />{' '}
                                            Delete role
                                        </Button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </SettingsSection>
            </form>

            <form
                {...invitationForm.formProps}
                onSubmit={submitInvitationSettings}
                className="space-y-6"
            >
                <SettingsSection
                    title="Team invite default"
                    description="Choose the default role assigned when invitations are accepted without an explicit role."
                >
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="default_invite_role_id">
                                Default invited role
                            </FieldLabel>
                            <FieldContent>
                                <SettingsSelect
                                    id="default_invite_role_id"
                                    value={
                                        invitationForm.data
                                            .default_invite_role_id
                                    }
                                    onValueChange={(value) =>
                                        invitationForm.setData(
                                            'default_invite_role_id',
                                            value,
                                        )
                                    }
                                    placeholder="No default role"
                                    options={[
                                        {
                                            value: '',
                                            label: 'No default role',
                                        },
                                        ...roleOptions.map((role) => ({
                                            value: role.id,
                                            label: role.name,
                                        })),
                                    ]}
                                />
                                <FieldError
                                    errors={[
                                        {
                                            message:
                                                invitationForm.errors
                                                    .default_invite_role_id,
                                        },
                                    ]}
                                />
                            </FieldContent>
                        </Field>
                    </FieldGroup>
                </SettingsSection>
            </form>

            <Dialog
                open={isCreateRoleOpen}
                onOpenChange={(open) => {
                    setIsCreateRoleOpen(open);

                    if (!open) {
                        customRoleForm.clearErrors();
                        customRoleForm.reset();
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Create custom role</DialogTitle>
                        <DialogDescription>
                            Start with a role name. New roles inherit Staff
                            access by default and can be refined after creation.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={submitCustomRole}
                        className="space-y-4"
                        noValidate
                    >
                        <FieldGroup>
                            <Field>
                                <FieldLabel htmlFor="role_name">
                                    Role name
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="role_name"
                                        value={customRoleForm.data.name}
                                        onChange={(event) =>
                                            customRoleForm.setData(
                                                'name',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="e.g., Small Group Coordinator"
                                        maxLength={80}
                                    />

                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    customRoleForm.errors.name,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </FieldGroup>

                        <DialogFooter showCloseButton>
                            <Button
                                type="submit"
                                disabled={customRoleForm.processing}
                            >
                                {customRoleForm.processing
                                    ? 'Creating...'
                                    : 'Create role'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <AlertDialog
                open={rolePendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setRolePendingDelete(null);
                    }
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete role</AlertDialogTitle>
                        <AlertDialogDescription>
                            {rolePendingDelete
                                ? `Delete ${rolePendingDelete.name}? Users assigned to this role must be reassigned first.`
                                : 'Delete this role?'}
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            variant="destructive"
                            onClick={confirmDeleteRole}
                        >
                            Delete role
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}

RolesSettingsEdit.layout = {
    breadcrumbs: [
        { title: 'Settings', href: '/settings' },
        { title: 'Roles & Access', href: '#' },
    ],
};
