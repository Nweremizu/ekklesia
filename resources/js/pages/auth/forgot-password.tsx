import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';

import { send } from '@/actions/App/Http/Controllers/Auth/ForgotPasswordController';
import { Button } from '@/components/ui/button';
import {
    Field,
    FieldContent,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import AuthLayout from '@/layouts/auth-layout';
import { login } from '@/routes';

type ForgotPasswordProps = {
    flash?: {
        status?: string | null;
    };
};

type ForgotPasswordFormData = {
    email: string;
};

export default function ForgotPassword() {
    const { flash } = usePage<ForgotPasswordProps>().props;
    const status = flash?.status ?? null;

    const { data, setData, post, processing, errors } =
        useForm<ForgotPasswordFormData>({
            email: '',
        });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post(send.url());
    };

    return (
        <>
            <Head title="Forgot password" />

            <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
                <p className="text-sm text-pretty text-muted-foreground">
                    Enter your email address and we will send you a password
                    reset link.
                </p>

                {status ? (
                    <p className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
                        {status}
                    </p>
                ) : null}

                <FieldGroup className="gap-4">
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
                                disabled={processing}
                                aria-invalid={!!errors.email}
                                required
                            />
                            <FieldError errors={[{ message: errors.email }]} />
                        </FieldContent>
                    </Field>
                </FieldGroup>

                <Button type="submit" className="w-full" disabled={processing}>
                    {processing
                        ? 'Sending link...'
                        : 'Email password reset link'}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                    Remembered your password?{' '}
                    <Link href={login()} className="font-medium text-primary">
                        Sign in
                    </Link>
                </p>
            </form>
        </>
    );
}

ForgotPassword.layout = (page: ReactNode) => (
    <AuthLayout
        title="Forgot your password?"
        description="No problem. We will email you a reset link."
    >
        {page}
    </AuthLayout>
);
