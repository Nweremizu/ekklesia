import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { useEffect } from 'react';

import { send } from '@/actions/App/Http/Controllers/Auth/EmailVerificationController';
import { destroy } from '@/actions/App/Http/Controllers/Auth/LoginController';
import { Button } from '@/components/ui/button';
import AuthLayout from '@/layouts/auth-layout';
import { toast } from 'sonner';

type SharedProps = {
    status?: string;
};

export default function VerifyEmail() {
    const { status } = usePage<SharedProps>().props;
    const { post, processing } = useForm({});

    useEffect(() => {
        if (status === 'verification-link-failed') {
            toast.error('Failed to send verification email', {
                description:
                    'Please try again. If the issue persists, contact support.',
            });
        }
    }, [status]);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post(send.url());
    };

    return (
        <>
            <Head title="Verify your email" />

            <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                    Please verify your email address before accessing the
                    dashboard. You can continue onboarding now, then verify
                    before entering the app.
                </p>

                {status === 'verification-link-sent' ? (
                    <p className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
                        A new verification link has been sent to your email
                        address.
                    </p>
                ) : null}

                <form onSubmit={submit} className="space-y-3">
                    <Button
                        type="submit"
                        className="w-full"
                        disabled={processing}
                    >
                        {processing
                            ? 'Sending link...'
                            : 'Resend verification email'}
                    </Button>
                </form>

                <p className="text-center text-sm text-muted-foreground">
                    Need to switch accounts?{' '}
                    <Link
                        href={destroy.url()}
                        method="post"
                        as="button"
                        className="font-medium text-primary"
                    >
                        Sign out
                    </Link>
                </p>
            </div>
        </>
    );
}

VerifyEmail.layout = (page: ReactNode) => (
    <AuthLayout
        title="Verify your email"
        description="Check your inbox and click the verification link to continue."
    >
        {page}
    </AuthLayout>
);
