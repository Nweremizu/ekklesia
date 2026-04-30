import { ArrowLeft01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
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
import type { FamilyFormData, FamilyOption } from '@/types/families';

const NONE = '__none__';

export function FamilyForm({
    title,
    description,
    backHref,
    headOptions,
    data,
    errors,
    processing,
    submitId,
    submitLabel,
    onChange,
    onSubmit,
}: {
    title: string;
    description: string;
    backHref: string;
    headOptions: FamilyOption[];
    data: FamilyFormData;
    errors: Record<string, string | undefined>;
    processing: boolean;
    submitId: string;
    submitLabel: string;
    onChange: (field: keyof FamilyFormData, value: string) => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
    return (
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
            <Link
                href={backHref}
                prefetch
                className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
                <HugeiconsIcon
                    icon={ArrowLeft01Icon}
                    className="size-4"
                    aria-hidden
                />
                Back
            </Link>

            <header className="max-w-3xl">
                <p className="text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                    Family workspace
                </p>
                <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                    {title}
                </h1>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {description}
                </p>
            </header>

            <form
                onSubmit={onSubmit}
                className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]"
            >
                <div className="space-y-8">
                    <FormSection
                        title="Family identity"
                        helper="The household name and contact details staff will see across the directory."
                    >
                        <FieldGroup className="grid gap-4 md:grid-cols-2">
                            <Field className="md:col-span-2">
                                <FieldLabel htmlFor="name">
                                    Family name
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(event) =>
                                            onChange('name', event.target.value)
                                        }
                                        disabled={processing}
                                        required
                                    />
                                    <FieldError
                                        errors={[{ message: errors.name }]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="preferred_salutation">
                                    Preferred salutation
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="preferred_salutation"
                                        value={data.preferred_salutation}
                                        onChange={(event) =>
                                            onChange(
                                                'preferred_salutation',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="e.g. The Adebayo Family"
                                        disabled={processing}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors.preferred_salutation,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel>Head of household</FieldLabel>
                                <FieldContent>
                                    <Select
                                        value={data.head_id || NONE}
                                        onValueChange={(value) =>
                                            onChange(
                                                'head_id',
                                                !value || value === NONE
                                                    ? ''
                                                    : value,
                                            )
                                        }
                                        disabled={
                                            processing ||
                                            headOptions.length === 0
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select head" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value={NONE}>
                                                No head assigned
                                            </SelectItem>
                                            {headOptions.map((option) => (
                                                <SelectItem
                                                    key={option.id}
                                                    value={option.id}
                                                >
                                                    {option.display_name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FieldError
                                        errors={[{ message: errors.head_id }]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="primary_phone">
                                    Primary phone
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="primary_phone"
                                        value={data.primary_phone}
                                        onChange={(event) =>
                                            onChange(
                                                'primary_phone',
                                                event.target.value,
                                            )
                                        }
                                        disabled={processing}
                                    />
                                    <FieldError
                                        errors={[
                                            { message: errors.primary_phone },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="primary_email">
                                    Primary email
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="primary_email"
                                        type="email"
                                        value={data.primary_email}
                                        onChange={(event) =>
                                            onChange(
                                                'primary_email',
                                                event.target.value,
                                            )
                                        }
                                        disabled={processing}
                                    />
                                    <FieldError
                                        errors={[
                                            { message: errors.primary_email },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </FieldGroup>
                    </FormSection>

                    <FormSection
                        title="Address"
                        helper="Family-level address details that can later inform member records."
                    >
                        <FieldGroup className="grid gap-4 md:grid-cols-2">
                            <Field className="md:col-span-2">
                                <FieldLabel htmlFor="address_line_one">
                                    Address line 1
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="address_line_one"
                                        value={data.address_line_one}
                                        onChange={(event) =>
                                            onChange(
                                                'address_line_one',
                                                event.target.value,
                                            )
                                        }
                                        disabled={processing}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors.address_line_one,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field className="md:col-span-2">
                                <FieldLabel htmlFor="address_line_two">
                                    Address line 2
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="address_line_two"
                                        value={data.address_line_two}
                                        onChange={(event) =>
                                            onChange(
                                                'address_line_two',
                                                event.target.value,
                                            )
                                        }
                                        disabled={processing}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    errors.address_line_two,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="city">City</FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="city"
                                        value={data.city}
                                        onChange={(event) =>
                                            onChange('city', event.target.value)
                                        }
                                        disabled={processing}
                                    />
                                    <FieldError
                                        errors={[{ message: errors.city }]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="state">State</FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="state"
                                        value={data.state}
                                        onChange={(event) =>
                                            onChange(
                                                'state',
                                                event.target.value,
                                            )
                                        }
                                        disabled={processing}
                                    />
                                    <FieldError
                                        errors={[{ message: errors.state }]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="country">
                                    Country
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="country"
                                        value={data.country}
                                        onChange={(event) =>
                                            onChange(
                                                'country',
                                                event.target.value,
                                            )
                                        }
                                        disabled={processing}
                                    />
                                    <FieldError
                                        errors={[{ message: errors.country }]}
                                    />
                                </FieldContent>
                            </Field>
                        </FieldGroup>
                    </FormSection>

                    <FormSection
                        title="Notes & tags"
                        helper="Private operational context for staff managing the family."
                    >
                        <FieldGroup className="grid gap-4">
                            <Field>
                                <FieldLabel htmlFor="tags">Tags</FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="tags"
                                        value={data.tags}
                                        onChange={(event) =>
                                            onChange('tags', event.target.value)
                                        }
                                        placeholder="e.g. new family, follow-up, choir"
                                        disabled={processing}
                                    />
                                    <FieldError
                                        errors={[{ message: errors.tags }]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="notes">Notes</FieldLabel>
                                <FieldContent>
                                    <Textarea
                                        id="notes"
                                        value={data.notes}
                                        onChange={(event) =>
                                            onChange(
                                                'notes',
                                                event.target.value,
                                            )
                                        }
                                        rows={6}
                                        disabled={processing}
                                    />
                                    <FieldError
                                        errors={[{ message: errors.notes }]}
                                    />
                                </FieldContent>
                            </Field>
                        </FieldGroup>
                    </FormSection>
                </div>

                <aside className="self-start rounded-2xl border border-border/70 bg-muted/20 p-5">
                    <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
                        Household summary
                    </h2>
                    <dl className="mt-4 grid gap-3 text-sm">
                        <SummaryLine label="Family">
                            {data.name || 'Untitled'}
                        </SummaryLine>
                        <SummaryLine label="Head">
                            {headOptions.find(
                                (option) => option.id === data.head_id,
                            )?.display_name ?? 'Not assigned'}
                        </SummaryLine>
                        <SummaryLine label="Primary contact">
                            {data.primary_phone ||
                                data.primary_email ||
                                'Missing'}
                        </SummaryLine>
                        <SummaryLine label="Address">
                            {[data.address_line_one, data.city, data.state]
                                .filter(Boolean)
                                .join(', ') || 'Not set'}
                        </SummaryLine>
                    </dl>

                    <button
                        id={submitId}
                        type="submit"
                        disabled={processing}
                        className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
                    >
                        {processing ? 'Saving…' : submitLabel}
                    </button>
                </aside>
            </form>
        </div>
    );
}

function FormSection({
    title,
    helper,
    children,
}: {
    title: string;
    helper: string;
    children: ReactNode;
}) {
    return (
        <section className="rounded-2xl border border-border/70 bg-background p-5">
            <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground">
                {title}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{helper}</p>
            <div className="mt-5">{children}</div>
        </section>
    );
}

function SummaryLine({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <div className="border-b border-border/60 pb-3 last:border-b-0 last:pb-0">
            <dt className="text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                {label}
            </dt>
            <dd className="mt-1 text-foreground">{children}</dd>
        </div>
    );
}
