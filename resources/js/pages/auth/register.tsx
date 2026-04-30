import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';

import { store } from '@/actions/App/Http/Controllers/Auth/RegisteredUserController';
import { Button } from '@/components/ui/button';
import {
    Field,
    FieldContent,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import AuthLayout from '@/layouts/auth-layout';
import { login } from '@/routes';

type RegisterFormData = {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    invitation_token: string;
    church_id: string;
    inviter_id: string;
};

export default function Register() {
    const query =
        typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search)
            : new URLSearchParams();

    const invitationToken = query.get('invitation_token') ?? '';
    const invitationEmail = query.get('email') ?? '';
    const churchId = query.get('church_id') ?? '';
    const inviterId = query.get('inviter_id') ?? '';

    const { data, setData, post, processing, errors, reset } =
        useForm<RegisterFormData>({
            name: '',
            email: invitationEmail,
            password: '',
            password_confirmation: '',
            invitation_token: invitationToken,
            church_id: churchId,
            inviter_id: inviterId,
        });

    const isInvitationFlow = data.invitation_token.length > 0;
    const lockInvitationEmail = isInvitationFlow && invitationEmail.length > 0;

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post(store.url(), {
            onFinish: () => {
                reset('password', 'password_confirmation');
            },
        });
    };

    return (
        <>
            <Head title="Create account" />

            <form onSubmit={submit} className="flex flex-col gap-6">
                <FieldGroup className="gap-4">
                    <Field>
                        <FieldLabel htmlFor="name">Full name</FieldLabel>
                        <FieldContent>
                            <Input
                                id="name"
                                type="text"
                                autoComplete="name"
                                value={data.name}
                                onChange={(event) =>
                                    setData('name', event.target.value)
                                }
                                placeholder="Pastor Adaeze Okafor"
                                disabled={processing}
                                aria-invalid={!!errors.name}
                                required
                            />
                            <FieldError errors={[{ message: errors.name }]} />
                        </FieldContent>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="email">Email address</FieldLabel>
                        <FieldContent>
                            <Input
                                id="email"
                                type="email"
                                autoComplete="email"
                                value={data.email}
                                onChange={(event) =>
                                    setData('email', event.target.value)
                                }
                                placeholder="you@yourchurch.org"
                                disabled={processing || lockInvitationEmail}
                                aria-invalid={!!errors.email}
                                required
                            />
                            <FieldError errors={[{ message: errors.email }]} />
                        </FieldContent>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="password">Password</FieldLabel>
                        <FieldContent>
                            <PasswordInput
                                id="password"
                                autoComplete="new-password"
                                value={data.password}
                                onChange={(event) =>
                                    setData('password', event.target.value)
                                }
                                disabled={processing}
                                aria-invalid={!!errors.password}
                                required
                            />
                            <FieldError
                                errors={[{ message: errors.password }]}
                            />
                        </FieldContent>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="password_confirmation">
                            Confirm password
                        </FieldLabel>
                        <FieldContent>
                            <PasswordInput
                                id="password_confirmation"
                                autoComplete="new-password"
                                value={data.password_confirmation}
                                onChange={(event) =>
                                    setData(
                                        'password_confirmation',
                                        event.target.value,
                                    )
                                }
                                disabled={processing}
                                aria-invalid={!!errors.password_confirmation}
                                required
                            />
                            <FieldError
                                errors={[
                                    { message: errors.password_confirmation },
                                ]}
                            />
                        </FieldContent>
                    </Field>
                </FieldGroup>

                {errors.invitation_token ? (
                    <p className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                        {errors.invitation_token}
                    </p>
                ) : null}

                {isInvitationFlow ? (
                    <p className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
                        Invite detected. We will prioritize joining you to your
                        church immediately after registration.
                    </p>
                ) : (
                    <p className="rounded-2xl border border-border bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
                        No invite detected. After registration, we will guide
                        you to create your church workspace.
                    </p>
                )}

                <Button type="submit" className="w-full" disabled={processing}>
                    {processing ? 'Creating account...' : 'Create account'}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                    Already have an account?{' '}
                    <Link href={login()} className="font-medium text-primary">
                        Sign in
                    </Link>
                </p>
            </form>
        </>
    );
}

Register.layout = (page: ReactNode) => (
    <AuthLayout
        title="Create your account"
        description="Register freely and continue through onboarding."
    >
        {page}
    </AuthLayout>
);
