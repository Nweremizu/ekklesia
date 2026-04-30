import {
    Tick01Icon as Check,
    Search01Icon as Search,
    UserAdd01Icon as UserPlus,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { attachMembers } from '@/actions/App/Http/Controllers/GroupController';
import { ROLE_OPTIONS } from '@/components/groups/constants';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { GroupRole } from '@/types';

export interface AddableMember {
    id: string;
    display_name: string;
}

interface Props {
    open: boolean;
    groupId: string;
    members: AddableMember[];
    maxMembers: number | null;
    currentMembers: number;
    onOpenChange: (open: boolean) => void;
}

type FormData = {
    member_ids: string[];
    role: GroupRole;
};

const ASSIGNABLE_ROLE_OPTIONS = ROLE_OPTIONS.filter(
    (option) => option.value !== 'leader',
);

export function AddMembersDialog({
    open,
    groupId,
    members,
    maxMembers,
    currentMembers,
    onOpenChange,
}: Props) {
    const [query, setQuery] = useState('');
    const { data, setData, post, processing, errors, reset } =
        useForm<FormData>({
            member_ids: [],
            role: 'member',
        });

    const remainingSlots =
        maxMembers === null ? null : Math.max(0, maxMembers - currentMembers);

    const filtered = useMemo(() => {
        const term = query.trim().toLowerCase();

        if (!term) {
            return members;
        }

        return members.filter((m) =>
            m.display_name.toLowerCase().includes(term),
        );
    }, [members, query]);

    const toggleMember = (id: string) => {
        if (
            remainingSlots !== null &&
            !data.member_ids.includes(id) &&
            data.member_ids.length >= remainingSlots
        ) {
            toast.error(
                `This group can only add ${remainingSlots} more member${remainingSlots === 1 ? '' : 's'}.`,
            );

            return;
        }

        setData(
            'member_ids',
            data.member_ids.includes(id)
                ? data.member_ids.filter((x) => x !== id)
                : [...data.member_ids, id],
        );
    };

    const handleOpenChange = (nextOpen: boolean) => {
        onOpenChange(nextOpen);

        if (!nextOpen) {
            reset();
            setQuery('');
        }
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (data.member_ids.length === 0) {
            toast.error('Select at least one member.');

            return;
        }

        if (
            remainingSlots !== null &&
            data.member_ids.length > remainingSlots
        ) {
            toast.error(
                `You can only add ${remainingSlots} more member${remainingSlots === 1 ? '' : 's'}.`,
            );

            return;
        }

        post(attachMembers.url(groupId), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    `${data.member_ids.length} member${data.member_ids.length === 1 ? '' : 's'} added.`,
                );
                reset();
                setQuery('');
                onOpenChange(false);
            },
            onError: (formErrors) => {
                const message =
                    Object.values(formErrors)[0] ?? 'Unable to add members.';
                toast.error(message);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="w-full max-w-xl!">
                <DialogHeader>
                    <DialogTitle className="flex items-end-safe">
                        <HugeiconsIcon
                            icon={UserPlus}
                            className="mr-2 size-6"
                            aria-hidden
                        />
                        Add members
                    </DialogTitle>
                    <DialogDescription>
                        Pick one or more members and optionally assign their
                        role in the group.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    {remainingSlots !== null && (
                        <p className="text-xs text-muted-foreground">
                            Capacity: {currentMembers}/{maxMembers} members
                            {remainingSlots === 0
                                ? ' (group is full)'
                                : ` · ${remainingSlots} slot${remainingSlots === 1 ? '' : 's'} available`}
                        </p>
                    )}

                    <div className="relative">
                        <HugeiconsIcon
                            icon={Search}
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            aria-hidden
                        />
                        <Input
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search members..."
                            className="h-10 pl-9"
                            disabled={processing}
                        />
                    </div>

                    <div className="max-h-64 overflow-y-auto rounded-xl ring-1 ring-foreground/10 ring-inset">
                        {filtered.length === 0 ? (
                            <p className="px-4 py-6 text-center text-sm text-muted-foreground">
                                {members.length === 0
                                    ? 'All members are already in this group.'
                                    : 'No members match your search.'}
                            </p>
                        ) : (
                            <ul className="divide-y divide-foreground/5">
                                {filtered.map((member) => {
                                    const checked = data.member_ids.includes(
                                        member.id,
                                    );

                                    return (
                                        <li key={member.id}>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toggleMember(member.id)
                                                }
                                                className="flex w-full items-center justify-between gap-3 px-4 py-2 text-left text-sm hover:bg-muted/60"
                                                disabled={processing}
                                            >
                                                <span>
                                                    {member.display_name}
                                                </span>
                                                <span
                                                    className={
                                                        checked
                                                            ? 'flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground'
                                                            : 'size-5 rounded-full ring-1 ring-foreground/20 ring-inset'
                                                    }
                                                    aria-hidden
                                                >
                                                    {checked && (
                                                        <HugeiconsIcon
                                                            icon={Check}
                                                            className="size-3"
                                                            aria-hidden
                                                        />
                                                    )}
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>

                    {errors.member_ids && (
                        <p className="text-xs text-destructive">
                            {errors.member_ids}
                        </p>
                    )}

                    <div className="flex items-center gap-3">
                        <label className="text-sm font-medium">Role</label>
                        <Select
                            value={data.role}
                            onValueChange={(value) =>
                                setData('role', value as GroupRole)
                            }
                            disabled={processing}
                        >
                            <SelectTrigger className="w-48">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {ASSIGNABLE_ROLE_OPTIONS.map((option) => (
                                    <SelectItem
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <span className="ml-auto text-xs text-muted-foreground">
                            {data.member_ids.length} selected
                        </span>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleOpenChange(false)}
                            disabled={processing}
                        >
                            Cancel
                        </Button>
                        <Button
                            id="add-group-members-submit"
                            type="submit"
                            disabled={
                                processing ||
                                data.member_ids.length === 0 ||
                                (remainingSlots !== null &&
                                    remainingSlots === 0)
                            }
                        >
                            {processing ? 'Adding...' : 'Add members'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
