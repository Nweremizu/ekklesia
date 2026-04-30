import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

const ADMIN_ROLE_NAME = 'Admin';

type Role = {
    id: string;
    name: string;
    description: string | null;
    is_system: boolean;
    permissions: string[];
};

type PermissionOption = {
    value: string;
    label: string;
};

type PermissionGroup = {
    key: string;
    label: string;
    permissions: PermissionOption[];
};

type Props = {
    roles: Role[];
    permissionGroups: PermissionGroup[];
    values: Array<{ id: string; permissions: string[] }>;
    onToggle: (roleId: string, permission: string, checked: boolean) => void;
};

function rolePermissionsFor(
    role: Role,
    values: Array<{ id: string; permissions: string[] }>,
): string[] {
    const state = values.find((item) => item.id === role.id);

    return state?.permissions ?? role.permissions ?? [];
}

function isAdminRole(role: Role): boolean {
    return role.name === ADMIN_ROLE_NAME;
}

function hasAllPermissions(permissions: string[]): boolean {
    return permissions.includes('*');
}

export function PermissionMatrix({
    roles,
    permissionGroups,
    values,
    onToggle,
}: Props) {
    if (roles.length === 0) {
        return (
            <div className="border-t border-border/50 py-4 text-sm text-muted-foreground">
                No roles found for this church.
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {permissionGroups.map((group, groupIndex) => (
                <div
                    key={group.key}
                    className={
                        groupIndex > 0 ? 'border-t border-border/50 pt-6' : ''
                    }
                >
                    <div className="mb-4">
                        <h3 className="text-sm font-semibold tracking-tight">
                            {group.label}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                            Toggle access per role for this permission group.
                        </p>
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="min-w-44">Role</TableHead>
                                {group.permissions.map((permission) => (
                                    <TableHead
                                        key={permission.value}
                                        className="text-center"
                                    >
                                        {permission.label}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {roles.map((role) => {
                                const permissions = rolePermissionsFor(
                                    role,
                                    values,
                                );

                                const grantsAllPermissions =
                                    hasAllPermissions(permissions);

                                const roleIsLocked = isAdminRole(role);

                                return (
                                    <TableRow key={`${group.key}-${role.id}`}>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <div>
                                                    <p className="leading-tight font-medium">
                                                        {role.name}
                                                    </p>
                                                    {role.description && (
                                                        <p className="text-xs text-muted-foreground">
                                                            {role.description}
                                                        </p>
                                                    )}
                                                </div>

                                                {role.is_system && (
                                                    <Badge variant="outline">
                                                        System
                                                    </Badge>
                                                )}

                                                {grantsAllPermissions && (
                                                    <Badge variant="secondary">
                                                        All access
                                                    </Badge>
                                                )}
                                            </div>
                                        </TableCell>

                                        {group.permissions.map((permission) => {
                                            const checked =
                                                grantsAllPermissions ||
                                                permissions.includes(
                                                    permission.value,
                                                );

                                            return (
                                                <TableCell
                                                    key={`${role.id}-${permission.value}`}
                                                    className="text-center"
                                                >
                                                    <Checkbox
                                                        checked={checked}
                                                        disabled={roleIsLocked}
                                                        onCheckedChange={(
                                                            isChecked,
                                                        ) =>
                                                            onToggle(
                                                                role.id,
                                                                permission.value,
                                                                isChecked ===
                                                                    true,
                                                            )
                                                        }
                                                    />
                                                </TableCell>
                                            );
                                        })}
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </div>
            ))}
        </div>
    );
}
