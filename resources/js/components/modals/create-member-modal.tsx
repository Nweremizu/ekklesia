import { Calendar01Icon, User02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useForm } from '@inertiajs/react';
import { motion } from 'motion/react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { toast } from 'sonner';
import { store } from '@/actions/App/Http/Controllers/MemberController';
import {
    GENDER_OPTIONS,
    STATUS_OPTIONS,
    TYPE_OPTIONS,
    formatIsoDate,
    toIsoDate,
} from '@/components/members/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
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
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type {
    FamilyOption,
    Gender,
    MembersSettings,
    MembershipStatus,
    MembershipType,
} from '@/types';

type CreateMemberFormData = {
    first_name: string;
    last_name: string;
    middle_name: string;
    email: string;
    phone: string;
    gender: Gender | '';
    address: string;
    date_of_birth: string;
    membership_status: MembershipStatus;
    membership_type: MembershipType;
    family_id: string;
    joined_at: string;
};

interface Props {
    open: boolean;
    families: FamilyOption[];
    settings: MembersSettings;
    onOpenChange: (open: boolean) => void;
}

const NONE = '__none__';

export function CreateMemberModal({
    open,
    families,
    settings,
    onOpenChange,
}: Props) {
    const requiredFields = new Set(
        settings.membership.required_member_fields ?? [],
    );
    const [dateOfBirthOpen, setDateOfBirthOpen] = useState(false);
    const [joinedAtOpen, setJoinedAtOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } =
        useForm<CreateMemberFormData>({
            first_name: '',
            last_name: '',
            middle_name: '',
            email: '',
            phone: '',
            gender: '',
            address: '',
            date_of_birth: '',
            membership_status: settings.membership.default_membership_status,
            membership_type: settings.membership.default_membership_type,
            family_id: '',
            joined_at: '',
        });

    const closeModal = () => {
        onOpenChange(false);
        setDateOfBirthOpen(false);
        setJoinedAtOpen(false);
        reset();
    };

    const handleOpenChange = (nextOpen: boolean) => {
        onOpenChange(nextOpen);

        if (!nextOpen) {
            setDateOfBirthOpen(false);
            setJoinedAtOpen(false);
            reset();
        }
    };

    const parseIsoDate = (value: string): Date | undefined => {
        if (!value) {
            return undefined;
        }

        const parsed = new Date(`${value}T00:00:00`);

        return Number.isNaN(parsed.getTime()) ? undefined : parsed;
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post(store.url(), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Member created successfully.');
                closeModal();
            },
            onError: (formErrors) => {
                const message =
                    Object.values(formErrors)[0] ?? 'Unable to create member.';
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
                            icon={User02Icon}
                            className="mr-2 size-6"
                        />
                        Add member
                    </DialogTitle>
                    <DialogDescription>
                        Create a basic member profile. You can fill in more
                        details later.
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
                        <Field>
                            <FieldLabel htmlFor="first_name">
                                First name
                            </FieldLabel>
                            <FieldContent>
                                <Input
                                    id="first_name"
                                    value={data.first_name}
                                    onChange={(event) =>
                                        setData(
                                            'first_name',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Adaeze"
                                    disabled={processing}
                                    required
                                />
                                <FieldError
                                    errors={[{ message: errors.first_name }]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="last_name">
                                Last name
                            </FieldLabel>
                            <FieldContent>
                                <Input
                                    id="last_name"
                                    value={data.last_name}
                                    onChange={(event) =>
                                        setData('last_name', event.target.value)
                                    }
                                    placeholder="Okafor"
                                    disabled={processing}
                                    required
                                />
                                <FieldError
                                    errors={[{ message: errors.last_name }]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="middle_name">
                                Middle name
                            </FieldLabel>
                            <FieldContent>
                                <Input
                                    id="middle_name"
                                    value={data.middle_name}
                                    onChange={(event) =>
                                        setData(
                                            'middle_name',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Optional"
                                    disabled={processing}
                                />
                                <FieldError
                                    errors={[{ message: errors.middle_name }]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="phone">Phone</FieldLabel>
                            <FieldContent>
                                <Input
                                    id="phone"
                                    value={data.phone}
                                    onChange={(event) =>
                                        setData('phone', event.target.value)
                                    }
                                    placeholder="+234..."
                                    disabled={processing}
                                    required={requiredFields.has('phone')}
                                />
                                <FieldError
                                    errors={[{ message: errors.phone }]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="email">Email</FieldLabel>
                            <FieldContent>
                                <Input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(event) =>
                                        setData('email', event.target.value)
                                    }
                                    placeholder="member@church.org"
                                    disabled={processing}
                                    required={requiredFields.has('email')}
                                />
                                <FieldError
                                    errors={[{ message: errors.email }]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel>Gender</FieldLabel>
                            <FieldContent>
                                <Select
                                    value={data.gender || NONE}
                                    onValueChange={(value) =>
                                        setData(
                                            'gender',
                                            value === NONE
                                                ? ''
                                                : (value as Gender),
                                        )
                                    }
                                    disabled={processing}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select gender" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {!requiredFields.has('gender') && (
                                            <SelectItem value={NONE}>
                                                Not specified
                                            </SelectItem>
                                        )}
                                        {GENDER_OPTIONS.map((option) => (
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
                                    errors={[{ message: errors.gender }]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="date_of_birth">
                                Date of birth
                            </FieldLabel>
                            <FieldContent>
                                <Popover
                                    open={dateOfBirthOpen}
                                    onOpenChange={setDateOfBirthOpen}
                                >
                                    <PopoverTrigger
                                        id="date_of_birth"
                                        disabled={processing}
                                        className={`flex h-9 w-full items-center justify-between rounded-[min(var(--radius-md),12px)] border border-input bg-transparent px-3 text-sm shadow-xs transition-[color,box-shadow] outline-none hover:bg-accent hover:text-accent-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 ${!data.date_of_birth ? 'text-muted-foreground' : ''}`}
                                    >
                                        <span>
                                            {data.date_of_birth
                                                ? formatIsoDate(
                                                      data.date_of_birth,
                                                  )
                                                : 'Select date of birth'}
                                        </span>
                                        <HugeiconsIcon
                                            icon={Calendar01Icon}
                                            className="size-4"
                                            aria-hidden
                                        />
                                    </PopoverTrigger>
                                    <PopoverContent
                                        align="start"
                                        className="w-auto p-0"
                                    >
                                        <Calendar
                                            mode="single"
                                            selected={parseIsoDate(
                                                data.date_of_birth,
                                            )}
                                            onSelect={(date) => {
                                                if (!date) {
                                                    return;
                                                }

                                                setData(
                                                    'date_of_birth',
                                                    toIsoDate(date),
                                                );
                                                setDateOfBirthOpen(false);
                                            }}
                                            disabled={{ after: new Date() }}
                                        />
                                        {!requiredFields.has('date_of_birth') &&
                                            data.date_of_birth && (
                                                <div className="border-t px-3 py-1">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="w-full"
                                                        onClick={() =>
                                                            setData(
                                                                'date_of_birth',
                                                                '',
                                                            )
                                                        }
                                                    >
                                                        Clear date
                                                    </Button>
                                                </div>
                                            )}
                                    </PopoverContent>
                                </Popover>
                                <FieldError
                                    errors={[{ message: errors.date_of_birth }]}
                                />
                            </FieldContent>
                        </Field>

                        <Field className="md:col-span-2">
                            <FieldLabel htmlFor="address">Address</FieldLabel>
                            <FieldContent>
                                <Input
                                    id="address"
                                    value={data.address}
                                    onChange={(event) =>
                                        setData('address', event.target.value)
                                    }
                                    placeholder="Optional"
                                    disabled={processing}
                                    required={requiredFields.has('address')}
                                />
                                <FieldError
                                    errors={[{ message: errors.address }]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel>Membership status</FieldLabel>
                            <FieldContent>
                                <Select
                                    value={data.membership_status}
                                    onValueChange={(value) =>
                                        setData(
                                            'membership_status',
                                            value as MembershipStatus,
                                        )
                                    }
                                    disabled={processing}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {STATUS_OPTIONS.map((option) => (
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
                                    errors={[
                                        { message: errors.membership_status },
                                    ]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel>Membership type</FieldLabel>
                            <FieldContent>
                                <Select
                                    value={data.membership_type}
                                    onValueChange={(value) =>
                                        setData(
                                            'membership_type',
                                            value as MembershipType,
                                        )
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
                                    errors={[
                                        { message: errors.membership_type },
                                    ]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel>Family</FieldLabel>
                            <FieldContent>
                                <Select
                                    value={data.family_id || NONE}
                                    onValueChange={(value) =>
                                        setData(
                                            'family_id',
                                            value === NONE
                                                ? ''
                                                : (value as string),
                                        )
                                    }
                                    disabled={processing}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select family" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {!requiredFields.has('family') && (
                                            <SelectItem value={NONE}>
                                                No family
                                            </SelectItem>
                                        )}
                                        {families.map((family) => (
                                            <SelectItem
                                                key={family.id}
                                                value={family.id}
                                            >
                                                {family.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError
                                    errors={[{ message: errors.family_id }]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="joined_at">
                                Joined at
                            </FieldLabel>
                            <FieldContent>
                                <Popover
                                    open={joinedAtOpen}
                                    onOpenChange={setJoinedAtOpen}
                                >
                                    <PopoverTrigger
                                        id="joined_at"
                                        disabled={processing}
                                        className={`flex h-9 w-full items-center justify-between rounded-[min(var(--radius-md),12px)] border border-input bg-transparent px-3 text-sm shadow-xs transition-[color,box-shadow] outline-none hover:bg-accent hover:text-accent-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 ${!data.joined_at ? 'text-muted-foreground' : ''}`}
                                    >
                                        <span>
                                            {data.joined_at
                                                ? formatIsoDate(data.joined_at)
                                                : 'Select join date'}
                                        </span>
                                        <HugeiconsIcon
                                            icon={Calendar01Icon}
                                            className="size-4"
                                            aria-hidden
                                        />
                                    </PopoverTrigger>
                                    <PopoverContent
                                        align="start"
                                        className="w-auto p-0"
                                    >
                                        <Calendar
                                            mode="single"
                                            selected={parseIsoDate(
                                                data.joined_at,
                                            )}
                                            onSelect={(date) => {
                                                if (!date) {
                                                    return;
                                                }

                                                setData(
                                                    'joined_at',
                                                    toIsoDate(date),
                                                );
                                                setJoinedAtOpen(false);
                                            }}
                                            disabled={{ after: new Date() }}
                                        />
                                        {data.joined_at && (
                                            <div className="border-t px-3 py-2">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="w-full"
                                                    onClick={() =>
                                                        setData('joined_at', '')
                                                    }
                                                >
                                                    Clear date
                                                </Button>
                                            </div>
                                        )}
                                    </PopoverContent>
                                </Popover>
                                <FieldError
                                    errors={[{ message: errors.joined_at }]}
                                />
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
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Creating...' : 'Create member'}
                        </Button>
                    </DialogFooter>
                </motion.form>
            </DialogContent>
        </Dialog>
    );
}
