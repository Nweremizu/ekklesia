import { Mail01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import type { InertiaFormProps } from '@inertiajs/react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type {
    InviteFormData,
    MemberInviteOption,
    RoleOption,
} from '@/components/team/types';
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
import {
    NativeSelect,
    NativeSelectOption,
} from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';

type InviteTeamMemberDialogProps = {
    open: boolean;
    form: InertiaFormProps<InviteFormData>;
    roleOptions: RoleOption[];
    memberInviteOptions: MemberInviteOption[];
    onOpenChange: (open: boolean) => void;
    onSubmit: (event: FormEvent) => void;
};

export function InviteTeamMemberDialog({
    open,
    form,
    roleOptions,
    memberInviteOptions,
    onOpenChange,
    onSubmit,
}: InviteTeamMemberDialogProps) {
    const [selectedMemberId, setSelectedMemberId] = useState('');

    const memberById = useMemo(
        () =>
            new Map(
                memberInviteOptions.map(
                    (member) => [member.id, member] as const,
                ),
            ),
        [memberInviteOptions],
    );

    const handleOpenChange = (nextOpen: boolean) => {
        if (!nextOpen) {
            setSelectedMemberId('');
        }

        onOpenChange(nextOpen);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle className="flex items-end-safe">
                        <HugeiconsIcon
                            icon={Mail01Icon}
                            className="mr-2 size-6"
                            aria-hidden
                        />
                        Invite a team member
                    </DialogTitle>
                    <DialogDescription>
                        Send an invitation link to join your church workspace.
                    </DialogDescription>
                </DialogHeader>

                <motion.form
                    onSubmit={onSubmit}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                    noValidate
                >
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="team_invite_member">
                                Invite from members (optional)
                            </FieldLabel>
                            <FieldContent>
                                <NativeSelect
                                    id="team_invite_member"
                                    className="w-full"
                                    value={selectedMemberId}
                                    onChange={(event) => {
                                        const memberId = event.target.value;
                                        setSelectedMemberId(memberId);

                                        if (!memberId) {
                                            return;
                                        }

                                        const member = memberById.get(memberId);

                                        if (member) {
                                            form.setData('email', member.email);
                                        }
                                    }}
                                    disabled={form.processing}
                                >
                                    <NativeSelectOption value="">
                                        Select a member with an email
                                    </NativeSelectOption>
                                    {memberInviteOptions.map((member) => (
                                        <NativeSelectOption
                                            key={member.id}
                                            value={member.id}
                                        >
                                            {member.name} ({member.email})
                                        </NativeSelectOption>
                                    ))}
                                </NativeSelect>
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="team_invite_email">
                                Email address
                            </FieldLabel>
                            <FieldContent>
                                <Input
                                    id="team_invite_email"
                                    type="email"
                                    value={form.data.email}
                                    onChange={(event) => {
                                        const nextEmail = event.target.value;

                                        form.setData('email', nextEmail);

                                        const selectedMember =
                                            memberById.get(selectedMemberId);

                                        if (
                                            selectedMember &&
                                            selectedMember.email !== nextEmail
                                        ) {
                                            setSelectedMemberId('');
                                        }
                                    }}
                                    placeholder="staff@example.com"
                                    autoComplete="email"
                                    disabled={form.processing}
                                    required
                                />
                                <FieldError
                                    errors={[{ message: form.errors.email }]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="team_invite_role">
                                Role (optional)
                            </FieldLabel>
                            <FieldContent>
                                <NativeSelect
                                    id="team_invite_role"
                                    className="w-full"
                                    value={form.data.role_id}
                                    onChange={(event) =>
                                        form.setData(
                                            'role_id',
                                            event.target.value,
                                        )
                                    }
                                    disabled={form.processing}
                                >
                                    <NativeSelectOption value="">
                                        Use default invite role
                                    </NativeSelectOption>
                                    {roleOptions.map((role) => (
                                        <NativeSelectOption
                                            key={role.id}
                                            value={role.id}
                                        >
                                            {role.name}
                                        </NativeSelectOption>
                                    ))}
                                </NativeSelect>
                                <FieldError
                                    errors={[{ message: form.errors.role_id }]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="team_invite_note">
                                Note (optional)
                            </FieldLabel>
                            <FieldContent>
                                <Textarea
                                    id="team_invite_note"
                                    value={form.data.note}
                                    onChange={(event) =>
                                        form.setData('note', event.target.value)
                                    }
                                    maxLength={500}
                                    rows={4}
                                    placeholder="Add context for this invitation."
                                    disabled={form.processing}
                                />
                                <FieldError
                                    errors={[{ message: form.errors.note }]}
                                />
                            </FieldContent>
                        </Field>
                    </FieldGroup>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={form.processing}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={form.processing}
                            className="gap-2"
                        >
                            <HugeiconsIcon
                                icon={Mail01Icon}
                                className="size-5"
                                aria-hidden
                            />
                            Send invitation
                        </Button>
                    </DialogFooter>
                </motion.form>
            </DialogContent>
        </Dialog>
    );
}
