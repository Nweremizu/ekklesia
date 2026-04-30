import {
    Calendar01Icon,
    Location01Icon,
    UserGroupFreeIcons,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useForm } from '@inertiajs/react';
import { motion } from 'motion/react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { store } from '@/actions/App/Http/Controllers/GroupController';
import {
    MEETING_DAY_OPTIONS,
    TYPE_OPTIONS,
} from '@/components/groups/constants';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type {
    GroupLeaderOption,
    GroupParentOption,
    GroupsSettings,
    GroupType,
} from '@/types';

type CreateGroupFormData = {
    name: string;
    type: GroupType;
    description: string;
    leader_id: string;
    parent_group_id: string;
    is_active: boolean;
    meeting_day: string;
    meeting_time: string;
    meeting_location: string;
};

interface Props {
    open: boolean;
    parents: GroupParentOption[];
    leaders: GroupLeaderOption[];
    settings: GroupsSettings;
    onOpenChange: (open: boolean) => void;
}

const NONE = '__none__';

export function CreateGroupModal({
    open,
    parents,
    leaders,
    settings,
    onOpenChange,
}: Props) {
    const { data, setData, post, processing, errors, reset } =
        useForm<CreateGroupFormData>({
            name: '',
            type: settings.default_group_type,
            description: '',
            leader_id: '',
            parent_group_id: '',
            is_active: true,
            meeting_day: '',
            meeting_time: '',
            meeting_location: '',
        });

    const closeModal = () => {
        onOpenChange(false);
        reset();
    };

    const handleOpenChange = (nextOpen: boolean) => {
        onOpenChange(nextOpen);

        if (!nextOpen) {
            reset();
        }
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (settings.group_leader_required && data.leader_id === '') {
            toast.error(
                'A leader is required for this group by current settings.',
            );

            return;
        }

        post(store.url(), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Group created successfully.');
                closeModal();
            },
            onError: (formErrors) => {
                const message =
                    Object.values(formErrors)[0] ?? 'Unable to create group.';
                toast.error(message);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex items-end-safe">
                        <HugeiconsIcon
                            icon={UserGroupFreeIcons}
                            className="mr-2 size-6"
                        />
                        Create group
                    </DialogTitle>
                    <DialogDescription>
                        Set up a new ministry, team, or small group. You can add
                        members afterwards.
                    </DialogDescription>
                </DialogHeader>

                <motion.form
                    onSubmit={submit}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                >
                    <FieldGroup className="grid gap-4 md:grid-cols-2">
                        <Field className="md:col-span-2">
                            <FieldLabel htmlFor="name">Name</FieldLabel>
                            <FieldContent>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(event) =>
                                        setData('name', event.target.value)
                                    }
                                    placeholder="Worship Team"
                                    disabled={processing}
                                    required
                                />
                                <FieldError
                                    errors={[{ message: errors.name }]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel>Type</FieldLabel>
                            <FieldContent>
                                <Select
                                    value={data.type}
                                    onValueChange={(value) =>
                                        setData('type', value as GroupType)
                                    }
                                    disabled={processing}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {TYPE_OPTIONS.map((option) => (
                                            <SelectItem
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError
                                    errors={[{ message: errors.type }]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel>
                                Leader
                                {settings.group_leader_required
                                    ? ' (required)'
                                    : ''}
                            </FieldLabel>
                            <FieldContent>
                                <Select
                                    value={
                                        settings.group_leader_required
                                            ? data.leader_id
                                            : data.leader_id || NONE
                                    }
                                    onValueChange={(value) =>
                                        setData(
                                            'leader_id',
                                            !settings.group_leader_required &&
                                                (value ?? '') === NONE
                                                ? ''
                                                : (value ?? ''),
                                        )
                                    }
                                    disabled={processing}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select leader" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {!settings.group_leader_required && (
                                            <SelectItem value={NONE}>
                                                No leader
                                            </SelectItem>
                                        )}
                                        {leaders.map((leader) => (
                                            <SelectItem
                                                key={leader.id}
                                                value={leader.id}
                                            >
                                                {leader.display_name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {settings.group_leader_required &&
                                    leaders.length === 0 && (
                                        <p className="text-xs text-destructive">
                                            No active members are available to
                                            assign as leader.
                                        </p>
                                    )}
                                <FieldError
                                    errors={[{ message: errors.leader_id }]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel>Parent group</FieldLabel>
                            <FieldContent>
                                <Select
                                    value={data.parent_group_id || NONE}
                                    onValueChange={(value) =>
                                        setData(
                                            'parent_group_id',
                                            (value ?? '') === NONE
                                                ? ''
                                                : (value ?? ''),
                                        )
                                    }
                                    disabled={processing}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select parent" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={NONE}>
                                            No parent
                                        </SelectItem>
                                        {parents.map((parent) => (
                                            <SelectItem
                                                key={parent.id}
                                                value={parent.id}
                                            >
                                                {parent.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError
                                    errors={[
                                        { message: errors.parent_group_id },
                                    ]}
                                />
                            </FieldContent>
                        </Field>

                        <div className="space-y-3 rounded-xl border border-border/70 bg-muted/25 p-3 md:col-span-2">
                            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                <HugeiconsIcon
                                    icon={Calendar01Icon}
                                    className="size-3.5"
                                    aria-hidden
                                />
                                Meeting schedule
                            </p>

                            <div className="grid gap-4 md:grid-cols-2">
                                <Field>
                                    <FieldLabel>Meeting day</FieldLabel>
                                    <FieldContent>
                                        <Select
                                            value={data.meeting_day || NONE}
                                            onValueChange={(value) =>
                                                setData(
                                                    'meeting_day',
                                                    (value ?? '') === NONE
                                                        ? ''
                                                        : (value ?? ''),
                                                )
                                            }
                                            disabled={processing}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Not set" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value={NONE}>
                                                    Not set
                                                </SelectItem>
                                                {MEETING_DAY_OPTIONS.map(
                                                    (option) => (
                                                        <SelectItem
                                                            key={option.value}
                                                            value={option.value}
                                                        >
                                                            {option.label}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                        <FieldError
                                            errors={[
                                                { message: errors.meeting_day },
                                            ]}
                                        />
                                    </FieldContent>
                                </Field>

                                <Field>
                                    <FieldLabel htmlFor="meeting_time">
                                        Meeting time
                                    </FieldLabel>
                                    <FieldContent>
                                        <Input
                                            id="meeting_time"
                                            type="time"
                                            value={data.meeting_time}
                                            onChange={(event) =>
                                                setData(
                                                    'meeting_time',
                                                    event.target.value,
                                                )
                                            }
                                            disabled={processing}
                                        />
                                        <FieldError
                                            errors={[
                                                {
                                                    message:
                                                        errors.meeting_time,
                                                },
                                            ]}
                                        />
                                    </FieldContent>
                                </Field>
                            </div>

                            <Field>
                                <FieldLabel htmlFor="meeting_location">
                                    <span className="inline-flex items-center gap-1.5">
                                        <HugeiconsIcon
                                            icon={Location01Icon}
                                            className="size-3.5"
                                            aria-hidden
                                        />
                                        Meeting location
                                    </span>
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="meeting_location"
                                        value={data.meeting_location}
                                        onChange={(event) =>
                                            setData(
                                                'meeting_location',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Sanctuary, Room 101, Zoom..."
                                        disabled={processing}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors.meeting_location,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>

                        <Field className="md:col-span-2">
                            <FieldLabel htmlFor="description">
                                Description
                            </FieldLabel>
                            <FieldContent>
                                <Textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(event) =>
                                        setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Optional — what is this group about?"
                                    disabled={processing}
                                    rows={3}
                                />
                                <FieldError
                                    errors={[{ message: errors.description }]}
                                />
                            </FieldContent>
                        </Field>

                        <Field className="md:col-span-2">
                            <FieldContent>
                                <label className="inline-flex items-center gap-2 text-sm">
                                    <Checkbox
                                        checked={data.is_active}
                                        onCheckedChange={(value) =>
                                            setData('is_active', value === true)
                                        }
                                        disabled={processing}
                                        aria-label="Toggle group active status"
                                    />
                                    Group is active
                                </label>
                            </FieldContent>
                        </Field>
                    </FieldGroup>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={closeModal}
                            disabled={processing}
                        >
                            Cancel
                        </Button>
                        <Button
                            id="create-group-submit"
                            type="submit"
                            disabled={processing}
                        >
                            {processing ? 'Creating...' : 'Create group'}
                        </Button>
                    </DialogFooter>
                </motion.form>
            </DialogContent>
        </Dialog>
    );
}
