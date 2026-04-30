import { router } from '@inertiajs/react';
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState
    
} from 'react';
import type {ReactNode} from 'react';

type SettingsFormFooterEntry = {
    formId: string;
    isDirty: boolean;
    isSubmitting: boolean;
    submitLabel: string;
    hint: string;
    priority: number;
    order: number;
    lastInteractedAt: number | null;
};

type RegisterableSettingsFormFooterEntry = {
    formId: string;
    isDirty: boolean;
    isSubmitting?: boolean;
    submitLabel?: string;
    hint?: string;
    priority?: number;
};

type SettingsFormFooterRegistryContextValue = {
    register: (entry: RegisterableSettingsFormFooterEntry) => void;
    unregister: (formId: string) => void;
    markActive: (formId: string) => void;
    activeEntry: SettingsFormFooterEntry | null;
    dirtyCount: number;
    hasBlockingChanges: boolean;
};

const DEFAULT_SUBMIT_LABEL = 'Save changes';
const DEFAULT_HINT = 'Review your changes before saving.';
const DEFAULT_MESSAGE =
    'You have unsaved changes. Are you sure you want to leave this page?';

const SettingsFormFooterRegistryContext =
    createContext<SettingsFormFooterRegistryContextValue | null>(null);

function sortEntries(
    left: SettingsFormFooterEntry,
    right: SettingsFormFooterEntry,
) {
    const leftLastInteractedAt = left.lastInteractedAt ?? -1;
    const rightLastInteractedAt = right.lastInteractedAt ?? -1;

    if (leftLastInteractedAt !== rightLastInteractedAt) {
        return rightLastInteractedAt - leftLastInteractedAt;
    }

    if (left.priority !== right.priority) {
        return left.priority - right.priority;
    }

    return left.order - right.order;
}

export function SettingsFormFooterRegistryProvider({
    children,
}: {
    children: ReactNode;
}) {
    const orderRef = useRef(0);
    const [entries, setEntries] = useState<
        Record<string, SettingsFormFooterEntry>
    >({});

    const register = useCallback(
        ({
            formId,
            isDirty,
            isSubmitting = false,
            submitLabel = DEFAULT_SUBMIT_LABEL,
            hint = DEFAULT_HINT,
            priority = 0,
        }: RegisterableSettingsFormFooterEntry) => {
            setEntries((currentEntries) => {
                const existingEntry = currentEntries[formId];

                return {
                    ...currentEntries,
                    [formId]: {
                        formId,
                        isDirty,
                        isSubmitting,
                        submitLabel,
                        hint,
                        priority,
                        order: existingEntry?.order ?? orderRef.current++,
                        lastInteractedAt:
                            existingEntry?.lastInteractedAt ?? null,
                    },
                };
            });
        },
        [],
    );

    const unregister = useCallback((formId: string) => {
        setEntries((currentEntries) => {
            if (!(formId in currentEntries)) {
                return currentEntries;
            }

            const nextEntries = { ...currentEntries };
            delete nextEntries[formId];

            return nextEntries;
        });
    }, []);

    const markActive = useCallback((formId: string) => {
        setEntries((currentEntries) => {
            const targetEntry = currentEntries[formId];

            if (!targetEntry) {
                return currentEntries;
            }

            return {
                ...currentEntries,
                [formId]: {
                    ...targetEntry,
                    lastInteractedAt: Date.now(),
                },
            };
        });
    }, []);

    const activeEntry = useMemo(() => {
        const dirtyEntries = Object.values(entries)
            .filter((entry) => entry.isDirty)
            .sort(sortEntries);

        return dirtyEntries[0] ?? null;
    }, [entries]);

    const dirtyCount = useMemo(
        () => Object.values(entries).filter((entry) => entry.isDirty).length,
        [entries],
    );

    const hasBlockingChanges = useMemo(() => {
        const entryList = Object.values(entries);

        return entryList.some((entry) => entry.isDirty && !entry.isSubmitting);
    }, [entries]);

    useEffect(() => {
        if (!hasBlockingChanges) {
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
    }, [hasBlockingChanges]);

    useEffect(() => {
        if (!hasBlockingChanges) {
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

            return window.confirm(DEFAULT_MESSAGE);
        });
    }, [hasBlockingChanges]);

    const value = useMemo(
        () => ({
            register,
            unregister,
            markActive,
            activeEntry,
            dirtyCount,
            hasBlockingChanges,
        }),
        [
            activeEntry,
            dirtyCount,
            hasBlockingChanges,
            markActive,
            register,
            unregister,
        ],
    );

    return (
        <SettingsFormFooterRegistryContext.Provider value={value}>
            {children}
        </SettingsFormFooterRegistryContext.Provider>
    );
}

function useSettingsFormFooterRegistryContext() {
    const context = useContext(SettingsFormFooterRegistryContext);

    if (context === null) {
        throw new Error(
            'useSettingsFormFooterRegistry must be used within AppSettingsLayout.',
        );
    }

    return context;
}

export function useOptionalSettingsFormFooterRegistryContext() {
    return useContext(SettingsFormFooterRegistryContext);
}

export function useActiveSettingsFormFooterEntry() {
    return useSettingsFormFooterRegistryContext().activeEntry;
}

export function useSettingsFormFooterSummary() {
    const { dirtyCount, hasBlockingChanges } =
        useSettingsFormFooterRegistryContext();

    return {
        dirtyCount,
        hasBlockingChanges,
    };
}

export function useRegisterSettingsFormFooter({
    formId,
    isDirty,
    isSubmitting = false,
    submitLabel = DEFAULT_SUBMIT_LABEL,
    hint = DEFAULT_HINT,
    priority = 0,
}: RegisterableSettingsFormFooterEntry) {
    const { register, unregister, markActive } =
        useSettingsFormFooterRegistryContext();

    useEffect(() => {
        register({
            formId,
            isDirty,
            isSubmitting,
            submitLabel,
            hint,
            priority,
        });
    }, [formId, hint, isDirty, isSubmitting, priority, register, submitLabel]);

    useEffect(() => {
        return () => unregister(formId);
    }, [formId, unregister]);

    return useMemo(
        () => ({
            markActive: () => markActive(formId),
        }),
        [formId, markActive],
    );
}
