import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { initializeTheme } from '@/hooks/use-appearance';
import AppSettingsLayout from '@/layouts/app/settings-layout';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';
const names = ['welcome', 'contact'];
const authLayouts: Record<string, { title: string; description: string }> = {
    'auth/login': {
        title: 'Welcome back',
        description: 'Sign in to continue to your church workspace.',
    },
    'auth/register': {
        title: 'Create your account',
        description: 'Register freely and continue through onboarding.',
    },
    'auth/forgot-password': {
        title: 'Forgot your password?',
        description: 'No problem. We will email you a reset link.',
    },
    'auth/reset-password': {
        title: 'Set a new password',
        description: 'Choose a secure password to regain access.',
    },
    'auth/verify-email': {
        title: 'Verify your email',
        description: 'Confirm your email address to keep moving.',
    },
    'auth/confirm-password': {
        title: 'Security check',
        description: 'Please verify your password before continuing.',
    },
};

createInertiaApp({
    resolve: (name) =>
        // @ts-expect-error - The type definitions for resolvePageComponent are not accurate, but it works correctly at runtime.
        resolvePageComponent(
            `./pages/${name}.tsx`,
            import.meta.glob('./pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const app = <App {...props} />;

        if (import.meta.env.SSR) {
            return app;
        }

        if (el.hasChildNodes()) {
            hydrateRoot(el, app);
            return;
        }

        createRoot(el).render(app);
    },
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case names.includes(name):
                return null;

            case name.startsWith('auth/'):
                // @ts-expect-error - The type definitions for resolvePageComponent are not accurate, but it works correctly at runtime.
                return (page) => (
                    <AuthLayout
                        title={authLayouts[name]?.title ?? ''}
                        description={authLayouts[name]?.description ?? ''}
                    >
                        {page}
                    </AuthLayout>
                );
            case name.startsWith('onboarding/'):
                return AuthLayout;
            case name.startsWith('app/settings/'):
                return [AppLayout, AppSettingsLayout];
            default:
                return AppLayout;
        }
    },
    progress: {
        color: '#4B5563',
    },
});

initializeTheme();
