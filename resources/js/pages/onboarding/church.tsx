import { Head, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';

import { storeChurch } from '@/actions/App/Http/Controllers/OnboardingController';
import { Button } from '@/components/ui/button';
import {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import AuthLayout from '@/layouts/auth-layout';

type ChurchOnboardingFormData = {
    name: string;
    email: string;
    phone: string;
    address: string;
    country: string;
    state: string;
    city: string;
};

export default function ChurchOnboarding() {
    const { data, setData, post, processing, errors } =
        useForm<ChurchOnboardingFormData>({
            name: '',
            email: '',
            phone: '',
            address: '',
            country: '',
            state: '',
            city: '',
        });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post(storeChurch.url());
    };

    const fieldError = (key: keyof ChurchOnboardingFormData) =>
        errors[key] ? [{ message: errors[key] }] : undefined;

    return (
        <>
            <Head title="Create church workspace" />

            <form
                onSubmit={submit}
                className="flex w-full max-w-2xl flex-col gap-8"
                aria-busy={processing}
            >
                {/*<div className="space-y-3">*/}
                {/*    <div className="space-y-1">*/}
                {/*        <h2 className="text-lg font-medium tracking-tight">*/}
                {/*            Church profile*/}
                {/*        </h2>*/}
                {/*        <p className="max-w-[42ch] text-sm leading-relaxed text-muted-foreground">*/}
                {/*            Start with the basics. You can update these details anytime in*/}
                {/*            settings.*/}
                {/*        </p>*/}
                {/*    </div>*/}

                {/*    <div className="flex flex-wrap gap-2">*/}
                {/*        {setupHighlights.map((item) => (*/}
                {/*            <span*/}
                {/*                key={item}*/}
                {/*                className="inline-flex items-center rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-[11px] font-medium text-muted-foreground"*/}
                {/*            >*/}
                {/*                {item}*/}
                {/*            </span>*/}
                {/*        ))}*/}
                {/*    </div>*/}
                {/*</div>*/}

                <FieldGroup className="gap-6">
                    <Field>
                        <FieldLabel htmlFor="name">
                            Church name (required)
                        </FieldLabel>
                        <FieldContent>
                            <Input
                                id="name"
                                type="text"
                                autoComplete="organization"
                                maxLength={255}
                                value={data.name}
                                onChange={(event) =>
                                    setData('name', event.target.value)
                                }
                                placeholder="Grace Assembly"
                                disabled={processing}
                                aria-invalid={!!errors.name}
                                required
                            />
                            <FieldDescription>
                                This name appears on your workspace and member
                                records.
                            </FieldDescription>
                            <FieldError errors={fieldError('name')} />
                        </FieldContent>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="email">Church email</FieldLabel>
                        <FieldContent>
                            <Input
                                id="email"
                                type="email"
                                autoComplete="email"
                                maxLength={255}
                                value={data.email}
                                onChange={(event) =>
                                    setData('email', event.target.value)
                                }
                                placeholder="hello@yourchurch.org"
                                disabled={processing}
                                aria-invalid={!!errors.email}
                            />
                            <FieldDescription>
                                Optional. Used for system notifications and
                                receipts.
                            </FieldDescription>
                            <FieldError errors={fieldError('email')} />
                        </FieldContent>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="phone">Phone</FieldLabel>
                        <FieldContent>
                            <Input
                                id="phone"
                                type="tel"
                                autoComplete="tel"
                                inputMode="tel"
                                maxLength={50}
                                value={data.phone}
                                onChange={(event) =>
                                    setData('phone', event.target.value)
                                }
                                placeholder="+234 800 000 0000"
                                disabled={processing}
                                aria-invalid={!!errors.phone}
                            />
                            <FieldDescription>
                                Optional. Include country code for WhatsApp and
                                SMS reminders.
                            </FieldDescription>
                            <FieldError errors={fieldError('phone')} />
                        </FieldContent>
                    </Field>

                    <div className="space-y-5 rounded-2xl border border-border/70 bg-background/40 p-5 ring-1 ring-white/5">
                        <div className="space-y-1">
                            <p className="text-sm font-medium tracking-tight">
                                Location details
                            </p>
                            <p className="text-xs leading-relaxed text-muted-foreground">
                                Optional. Helpful for regional reporting,
                                communication, and support.
                            </p>
                        </div>

                        <Field>
                            <FieldLabel htmlFor="address">Address</FieldLabel>
                            <FieldContent>
                                <Input
                                    id="address"
                                    type="text"
                                    autoComplete="street-address"
                                    maxLength={255}
                                    value={data.address}
                                    onChange={(event) =>
                                        setData('address', event.target.value)
                                    }
                                    placeholder="12 Church Street"
                                    disabled={processing}
                                    aria-invalid={!!errors.address}
                                />
                                <FieldError errors={fieldError('address')} />
                            </FieldContent>
                        </Field>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <Field>
                                <FieldLabel htmlFor="country">
                                    Country
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="country"
                                        type="text"
                                        autoComplete="country-name"
                                        maxLength={100}
                                        value={data.country}
                                        onChange={(event) =>
                                            setData(
                                                'country',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Nigeria"
                                        disabled={processing}
                                        aria-invalid={!!errors.country}
                                    />
                                    <FieldError
                                        errors={fieldError('country')}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="state">
                                    State/Region
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="state"
                                        type="text"
                                        autoComplete="address-level1"
                                        maxLength={100}
                                        value={data.state}
                                        onChange={(event) =>
                                            setData('state', event.target.value)
                                        }
                                        placeholder="Lagos"
                                        disabled={processing}
                                        aria-invalid={!!errors.state}
                                    />
                                    <FieldError errors={fieldError('state')} />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="city">City</FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="city"
                                        type="text"
                                        autoComplete="address-level2"
                                        maxLength={100}
                                        value={data.city}
                                        onChange={(event) =>
                                            setData('city', event.target.value)
                                        }
                                        placeholder="Ikeja"
                                        disabled={processing}
                                        aria-invalid={!!errors.city}
                                    />
                                    <FieldError errors={fieldError('city')} />
                                </FieldContent>
                            </Field>
                        </div>
                    </div>
                </FieldGroup>

                {/*<p className="rounded-2xl border border-border/70 bg-muted/40 px-4 py-3 text-sm leading-relaxed text-muted-foreground">*/}
                {/*    This is your default onboarding path when no invite is*/}
                {/*    available. You can add your team and members after setup.*/}
                {/*</p>*/}

                <p className="sr-only" role="status" aria-live="polite">
                    {processing
                        ? 'Creating church workspace. Please wait.'
                        : ''}
                </p>

                <div className="flex flex-col gap-3">
                    <Button
                        type="submit"
                        className="w-full"
                        disabled={processing}
                    >
                        {processing
                            ? 'Creating workspace...'
                            : 'Create church workspace'}
                    </Button>

                    <p className="text-center text-xs text-muted-foreground">
                        No payment details required to continue.
                    </p>
                </div>
            </form>
        </>
    );
}

ChurchOnboarding.layout = (page: ReactNode) => (
    <AuthLayout
        title="Create your church"
        description="Set up your church workspace to continue to your dashboard."
    >
        {page}
    </AuthLayout>
);
