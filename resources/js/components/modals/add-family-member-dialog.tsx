import { useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import {
    attachMember,
    storeMember,
} from '@/actions/App/Http/Controllers/FamilyController';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Field,
    FieldContent,
    FieldError,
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
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type {
    AddableFamilyMemberRow,
    FamilyFormContext,
} from '@/types/families';

export function AddFamilyMemberDialog({
    open,
    onOpenChange,
    familyId,
    availableMembers,
    defaults,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    familyId: string;
    availableMembers: AddableFamilyMemberRow[];
    defaults: FamilyFormContext['membership'];
}) {
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'existing' | 'new'>('existing');
    const filteredMembers = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (query.length === 0) {
            return availableMembers;
        }

        return availableMembers.filter((member) =>
            [member.display_name, member.email, member.phone]
                .filter(Boolean)
                .some((value) => String(value).toLowerCase().includes(query)),
        );
    }, [availableMembers, search]);

    const existingForm = useForm({
        member_id: '',
        replace_existing_family: false,
        make_head: false,
    });
    const newForm = useForm({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        membership_status: defaults.default_membership_status,
        membership_type: defaults.default_membership_type,
        joined_at: '',
        make_head: false,
    });

    const selectedExistingMember = filteredMembers.find(
        (member) => member.id === existingForm.data.member_id,
    );

    const close = () => {
        setSearch('');
        setActiveTab('existing');
        existingForm.reset();
        newForm.reset();
        newForm.setData(
            'membership_status',
            defaults.default_membership_status,
        );
        newForm.setData('membership_type', defaults.default_membership_type);
        onOpenChange(false);
    };

    const handleOpenChange = (nextOpen: boolean) => {
        if (!nextOpen) {
            close();

            return;
        }

        onOpenChange(true);
    };

    const submitExisting = () => {
        existingForm.post(attachMember.url(familyId), {
            preserveScroll: true,
            onSuccess: close,
        });
    };

    const submitNew = () => {
        newForm.post(storeMember.url(familyId), {
            preserveScroll: true,
            onSuccess: close,
        });
    };

    return (
        <Sheet open={open} onOpenChange={handleOpenChange}>
            <SheetContent side="right" className="w-full sm:max-w-xl">
                <SheetHeader>
                    <SheetTitle>Add family member</SheetTitle>
                    <SheetDescription>
                        Link an existing member or create a new member inside
                        this household.
                    </SheetDescription>
                </SheetHeader>

                <Tabs
                    value={activeTab}
                    onValueChange={(value) =>
                        setActiveTab(value === 'new' ? 'new' : 'existing')
                    }
                    className="flex-1 px-4 pb-4"
                >
                    <TabsList variant="line" className="w-full justify-start">
                        <TabsTrigger
                            id="family-add-existing-tab"
                            value="existing"
                        >
                            Existing member
                        </TabsTrigger>
                        <TabsTrigger id="family-add-new-tab" value="new">
                            New member
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="existing" className="space-y-4 pt-4">
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search name, email, phone…"
                        />

                        <div className="max-h-72 space-y-2 overflow-y-auto rounded-2xl border border-border/70 p-2">
                            {filteredMembers.map((member) => (
                                <button
                                    key={member.id}
                                    type="button"
                                    onClick={() =>
                                        existingForm.setData(
                                            'member_id',
                                            member.id,
                                        )
                                    }
                                    className={`w-full rounded-xl border px-3 py-3 text-left transition ${existingForm.data.member_id === member.id ? 'border-primary bg-primary/5' : 'border-border/60 hover:border-foreground/15 hover:bg-muted/40'}`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="font-medium text-foreground">
                                                {member.display_name}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {member.phone ??
                                                    member.email ??
                                                    'No contact details'}
                                            </p>
                                        </div>
                                        {member.current_family && (
                                            <Badge
                                                variant="outline"
                                                className="rounded-full"
                                            >
                                                {member.current_family.name}
                                            </Badge>
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>

                        {selectedExistingMember?.current_family && (
                            <label className="flex items-start gap-3 rounded-xl border border-border/70 p-3">
                                <Checkbox
                                    checked={
                                        existingForm.data
                                            .replace_existing_family
                                    }
                                    onCheckedChange={(checked) =>
                                        existingForm.setData(
                                            'replace_existing_family',
                                            checked === true,
                                        )
                                    }
                                />
                                <span className="text-sm text-muted-foreground">
                                    Move this member from{' '}
                                    {selectedExistingMember.current_family.name}{' '}
                                    into the current family.
                                </span>
                            </label>
                        )}

                        <label className="flex items-start gap-3 rounded-xl border border-border/70 p-3">
                            <Checkbox
                                checked={existingForm.data.make_head}
                                onCheckedChange={(checked) =>
                                    existingForm.setData(
                                        'make_head',
                                        checked === true,
                                    )
                                }
                            />
                            <span className="text-sm text-muted-foreground">
                                Set this member as head of household.
                            </span>
                        </label>

                        <FieldError
                            errors={[
                                {
                                    message: existingForm.errors.member_id,
                                },
                            ]}
                        />
                    </TabsContent>

                    <TabsContent value="new" className="space-y-4 pt-4">
                        <div className="grid gap-4 md:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="family_member_first_name">
                                    First name
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="family_member_first_name"
                                        value={newForm.data.first_name}
                                        onChange={(event) =>
                                            newForm.setData(
                                                'first_name',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    newForm.errors.first_name,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="family_member_last_name">
                                    Last name
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="family_member_last_name"
                                        value={newForm.data.last_name}
                                        onChange={(event) =>
                                            newForm.setData(
                                                'last_name',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    newForm.errors.last_name,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel>Email</FieldLabel>
                                <FieldContent>
                                    <Input
                                        type="email"
                                        value={newForm.data.email}
                                        onChange={(event) =>
                                            newForm.setData(
                                                'email',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message: newForm.errors.email,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel>Phone</FieldLabel>
                                <FieldContent>
                                    <Input
                                        value={newForm.data.phone}
                                        onChange={(event) =>
                                            newForm.setData(
                                                'phone',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message: newForm.errors.phone,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel>Membership status</FieldLabel>
                                <FieldContent>
                                    <Select
                                        value={newForm.data.membership_status}
                                        onValueChange={(value) =>
                                            newForm.setData(
                                                'membership_status',
                                                value ?? '',
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {defaults.status_options.map(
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
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel>Membership type</FieldLabel>
                                <FieldContent>
                                    <Select
                                        value={newForm.data.membership_type}
                                        onValueChange={(value) =>
                                            newForm.setData(
                                                'membership_type',
                                                value ?? '',
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {defaults.type_options.map(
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
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel>Joined at</FieldLabel>
                                <FieldContent>
                                    <Input
                                        type="date"
                                        value={newForm.data.joined_at}
                                        onChange={(event) =>
                                            newForm.setData(
                                                'joined_at',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    newForm.errors.joined_at,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>

                        <FieldError
                            errors={[
                                {
                                    message: newForm.errors.membership_status,
                                },
                                {
                                    message: newForm.errors.membership_type,
                                },
                            ]}
                        />

                        <label className="flex items-start gap-3 rounded-xl border border-border/70 p-3">
                            <Checkbox
                                checked={newForm.data.make_head}
                                onCheckedChange={(checked) =>
                                    newForm.setData(
                                        'make_head',
                                        checked === true,
                                    )
                                }
                            />
                            <span className="text-sm text-muted-foreground">
                                Set the new member as head of household.
                            </span>
                        </label>
                    </TabsContent>
                </Tabs>

                <SheetFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={close}
                        disabled={existingForm.processing || newForm.processing}
                    >
                        Cancel
                    </Button>
                    {activeTab === 'existing' ? (
                        <Button
                            id="family-existing-member-submit"
                            type="button"
                            onClick={submitExisting}
                            disabled={
                                existingForm.processing ||
                                existingForm.data.member_id === ''
                            }
                        >
                            Link existing member
                        </Button>
                    ) : (
                        <Button
                            id="family-new-member-submit"
                            type="button"
                            onClick={submitNew}
                            disabled={
                                newForm.processing ||
                                newForm.data.first_name === '' ||
                                newForm.data.last_name === ''
                            }
                        >
                            Create and add member
                        </Button>
                    )}
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
