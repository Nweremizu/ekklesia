import { Checkbox } from '@/components/ui/checkbox';

type RoleOption = {
    id: string;
    name: string;
};

type FieldOption = {
    key: string;
    label: string;
};

type PiiVisibility = {
    field: string;
    roles: string[];
};

type Props = {
    roleOptions: RoleOption[];
    fieldOptions: FieldOption[];
    value: PiiVisibility[];
    onToggle: (field: string, roleId: string, checked: boolean) => void;
};

export function PiiMatrix({
    roleOptions,
    fieldOptions,
    value,
    onToggle,
}: Props) {
    return (
        <div className="space-y-6">
            {fieldOptions.map((field, fieldIndex) => {
                const visibleRoleIds =
                    value.find((entry) => entry.field === field.key)?.roles ??
                    [];

                return (
                    <div
                        key={field.key}
                        className={
                            fieldIndex > 0
                                ? 'border-t border-border/50 pt-6'
                                : ''
                        }
                    >
                        <p className="mb-3 text-sm font-medium">
                            {field.label}
                        </p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {roleOptions.map((role) => {
                                const checked = visibleRoleIds.includes(
                                    role.id,
                                );

                                return (
                                    <label
                                        key={`${field.key}-${role.id}`}
                                        className="flex items-center gap-2 px-2 py-2 text-xs"
                                    >
                                        <Checkbox
                                            checked={checked}
                                            onCheckedChange={(isChecked) =>
                                                onToggle(
                                                    field.key,
                                                    role.id,
                                                    isChecked === true,
                                                )
                                            }
                                        />
                                        <span>{role.name}</span>
                                    </label>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
