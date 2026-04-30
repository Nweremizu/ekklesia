import { router } from '@inertiajs/react';
import { useEffect } from 'react';
import { useOptionalSettingsFormFooterRegistryContext } from '@/pages/app/settings/_shared/settings-form-footer-registry';

type UnsavedChangesGuardOptions = {
    isDirty: boolean;
    isSubmitting?: boolean;
    message?: string;
};

const DEFAULT_MESSAGE =
    'You have unsaved changes. Are you sure you want to leave this page?';

export function useUnsavedChangesGuard({
    isDirty,
    isSubmitting = false,
    message = DEFAULT_MESSAGE,
}: UnsavedChangesGuardOptions) {
    const registryContext = useOptionalSettingsFormFooterRegistryContext();
    const shouldBlockNavigation = isDirty && !isSubmitting;

    useEffect(() => {
        if (registryContext !== null) {
            return;
        }

        if (!shouldBlockNavigation) {
            return;
        }

        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = '';
        };

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [registryContext, shouldBlockNavigation]);

    useEffect(() => {
        if (registryContext !== null) {
            return;
        }

        if (!shouldBlockNavigation) {
            return;
        }

        return router.on('before', (event) => {
            const { visit } = event.detail;

            if (visit.method.toLowerCase() !== 'get') {
                return true;
            }

            const currentUrl = new URL(window.location.href);
            const nextUrl = visit.url;

            const isSameDestination =
                nextUrl.pathname === currentUrl.pathname &&
                nextUrl.search === currentUrl.search &&
                nextUrl.hash === currentUrl.hash;

            if (isSameDestination) {
                return true;
            }

            return window.confirm(message);
        });
    }, [message, registryContext, shouldBlockNavigation]);
}
