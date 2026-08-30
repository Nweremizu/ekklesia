import { useForm } from '@inertiajs/react';
import { storeContact } from '@/actions/App/Http/Controllers/VisitorPipelineController';
import { Button } from '@/components/ui/button';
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

const REFERRAL_OPTIONS = [
    { value: 'friend', label: 'A friend told them' },
    { value: 'family_member', label: 'A family member' },
    { value: 'outreach_event', label: 'Outreach event' },
    { value: 'social_media', label: 'Social media' },
    { value: 'walk_in', label: 'Walked in / area resident' },
    { value: 'broadcast', label: 'Radio or TV' },
    { value: 'advertisement', label: 'Advertisement' },
    { value: 'website', label: 'Church website' },
    { value: 'other', label: 'Other' },
] as const;

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function AddContactSheet({ open, onOpenChange }: Props) {
    const form = useForm({
        first_name: '',
        last_name: '',
        phone: '',
        referral_source: '',
    });

    const close = () => {
        form.reset();
        onOpenChange(false);
    };

    const handleOpenChange = (nextOpen: boolean) => {
        if (!nextOpen) {
            close();
            return;
        }
        onOpenChange(true);
    };

    const submit = () => {
        form.post(storeContact.url(), {
            preserveScroll: true,
            onSuccess: close,
        });
    };

    return (
        <Sheet open={open} onOpenChange={handleOpenChange}>
            <SheetContent side="right" className="w-full sm:max-w-md">
                <SheetHeader>
                    <SheetTitle>Add Outreach Contact</SheetTitle>
                    <SheetDescription>
                        Record someone you've recently met and want to follow up
                        with.
                    </SheetDescription>
                </SheetHeader>

                <div className="flex flex-col gap-5 px-4 pb-4">
                    <div className="grid grid-cols-2 gap-4">
                        <Field>
                            <FieldLabel htmlFor="contact_first_name">
                                First name
                            </FieldLabel>
                            <FieldContent>
                                <Input
                                    id="contact_first_name"
                                    placeholder="e.g. Chidi"
                                    value={form.data.first_name}
                                    onChange={(e) =>
                                        form.setData('first_name', e.target.value)
                                    }
                                    autoComplete="off"
                                />
                                <FieldError
                                    errors={[
                                        { message: form.errors.first_name },
                                    ]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="contact_last_name">
                                Last name
                            </FieldLabel>
                            <FieldContent>
                                <Input
                                    id="contact_last_name"
                                    placeholder="e.g. Okafor"
                                    value={form.data.last_name}
                                    onChange={(e) =>
                                        form.setData('last_name', e.target.value)
                                    }
                                    autoComplete="off"
                                />
                                <FieldError
                                    errors={[
                                        { message: form.errors.last_name },
                                    ]}
                                />
                            </FieldContent>
                        </Field>
                    </div>

                    <Field>
                        <FieldLabel htmlFor="contact_phone">
                            Phone number{' '}
                            <span className="text-muted-foreground font-normal">
                                (optional)
                            </span>
                        </FieldLabel>
                        <FieldContent>
                            <Input
                                id="contact_phone"
                                type="tel"
                                placeholder="e.g. 08012345678"
                                value={form.data.phone}
                                onChange={(e) =>
                                    form.setData('phone', e.target.value)
                                }
                            />
                            <FieldError
                                errors={[{ message: form.errors.phone }]}
                            />
                        </FieldContent>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="contact_referral_source">
                            How did we meet them?{' '}
                            <span className="text-muted-foreground font-normal">
                                (optional)
                            </span>
                        </FieldLabel>
                        <FieldContent>
                            <Select
                                value={form.data.referral_source}
                                onValueChange={(value) =>
                                    form.setData('referral_source', value ?? '')
                                }
                            >
                                <SelectTrigger id="contact_referral_source">
                                    <SelectValue placeholder="Select one…" />
                                </SelectTrigger>
                                <SelectContent>
                                    {REFERRAL_OPTIONS.map((option) => (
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
                                    { message: form.errors.referral_source },
                                ]}
                            />
                        </FieldContent>
                    </Field>
                </div>

                <SheetFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={close}
                        disabled={form.processing}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        onClick={submit}
                        disabled={
                            form.processing ||
                            form.data.first_name === '' ||
                            form.data.last_name === ''
                        }
                    >
                        {form.processing ? 'Adding…' : 'Add Contact'}
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
