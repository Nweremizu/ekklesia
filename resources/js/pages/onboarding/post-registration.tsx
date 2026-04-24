import { Head, router } from '@inertiajs/react';
import { useEffect } from 'react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import AuthLayout from '@/layouts/auth-layout';

type PostRegistrationProps = {
    hasChurch: boolean;
    nextUrl: string;
};

export default function PostRegistration({
    hasChurch,
    nextUrl,
}: PostRegistrationProps) {
    useEffect(() => {
        const timeout = setTimeout(() => {
            router.visit(nextUrl, { replace: true });
        }, 900);

        return () => {
            clearTimeout(timeout);
        };
    }, [nextUrl]);

    return (
        <>
            <Head title="Finishing setup" />

            <div className="space-y-4">
                <p className="text-center text-sm text-muted-foreground">
                    {hasChurch
                        ? 'Invite flow detected. Connecting your account to your church now.'
                        : 'No invite found. We will now guide you to create your church workspace.'}
                </p>

                <Button
                    type="button"
                    className="w-full"
                    onClick={() => router.visit(nextUrl, { replace: true })}
                >
                    Continue
                </Button>
            </div>
        </>
    );
}

PostRegistration.layout = (page: ReactNode) => (
    <AuthLayout
        title="Setting up your account"
        description="We are choosing the right onboarding path for you."
    >
        {page}
    </AuthLayout>
);
