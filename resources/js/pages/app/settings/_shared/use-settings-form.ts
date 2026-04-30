import type {
    FormDataType,
    Method,
    UseFormSubmitOptions,
} from '@inertiajs/core';
import { useForm  } from '@inertiajs/react';
import type {InertiaFormProps} from '@inertiajs/react';
import { cloneDeep } from 'es-toolkit';
import { useCallback, useMemo, useState } from 'react';
import { useRegisterSettingsFormFooter } from '@/pages/app/settings/_shared/settings-form-footer-registry';

type ComparableValue =
    | string
    | number
    | boolean
    | null
    | ComparableValue[]
    | { [key: string]: ComparableValue };

type FooterConfig = {
    submitLabel?: string;
    hint?: string;
    priority?: number;
};

type SettingsFormOptions<TForm extends FormDataType<TForm>> = {
    formId: string;
    initialValues: TForm;
    footer?: FooterConfig;
    comparableValue?: (data: TForm) => unknown;
};

type CommitDataResolver<TForm extends FormDataType<TForm>> =
    | TForm
    | ((currentData: TForm) => TForm);

type SettingsSubmitOptions<TForm extends FormDataType<TForm>> = Omit<
    UseFormSubmitOptions,
    'onSuccess'
> & {
    commitData?: CommitDataResolver<TForm>;
    onSuccess?: UseFormSubmitOptions['onSuccess'];
};

type SettingsManagedForm<TForm extends FormDataType<TForm>> =
    InertiaFormProps<TForm> & {
        formProps: {
            id: string;
            noValidate: true;
            onFocusCapture: () => void;
            onChangeCapture: () => void;
        };
        commit: (nextValues?: TForm) => void;
        submitAndCommit: (
            method: Method,
            url: string,
            options?: SettingsSubmitOptions<TForm>,
        ) => void;
    };

function createComparableValue(value: unknown): ComparableValue {
    if (
        value === null ||
        typeof value === 'string' ||
        typeof value === 'boolean'
    ) {
        return value;
    }

    if (typeof value === 'number') {
        return Number.isNaN(value) ? '__nan__' : value;
    }

    if (value instanceof Date) {
        return value.toISOString();
    }

    if (value instanceof File) {
        return {
            lastModified: value.lastModified,
            name: value.name,
            size: value.size,
            type: value.type,
        };
    }

    if (Array.isArray(value)) {
        return value.map((entry) => createComparableValue(entry));
    }

    if (typeof value === 'object' && value !== undefined) {
        return Object.fromEntries(
            Object.entries(value)
                .filter(([, entryValue]) => entryValue !== undefined)
                .sort(([leftKey], [rightKey]) =>
                    leftKey.localeCompare(rightKey),
                )
                .map(([key, entryValue]) => [
                    key,
                    createComparableValue(entryValue),
                ]),
        );
    }

    return value === undefined ? null : String(value);
}

function createComparableSignature<TForm extends FormDataType<TForm>>(
    data: TForm,
    comparableValue?: (data: TForm) => unknown,
) {
    return JSON.stringify(
        createComparableValue(comparableValue?.(data) ?? data),
    );
}

export function useSettingsForm<TForm extends FormDataType<TForm>>({
    formId,
    initialValues,
    footer,
    comparableValue,
}: SettingsFormOptions<TForm>): SettingsManagedForm<TForm> {
    const form = useForm<TForm>(cloneDeep(initialValues));
    const [committedSignature, setCommittedSignature] = useState(() =>
        createComparableSignature(initialValues, comparableValue),
    );

    const currentSignature = useMemo(
        () => createComparableSignature(form.data, comparableValue),
        [comparableValue, form.data],
    );

    const isDirty = currentSignature !== committedSignature;

    const { markActive } = useRegisterSettingsFormFooter({
        formId,
        isDirty,
        isSubmitting: form.processing,
        submitLabel: footer?.submitLabel,
        hint: footer?.hint,
        priority: footer?.priority,
    });

    const commit = useCallback(
        (nextValues?: TForm) => {
            const committedValues = cloneDeep(nextValues ?? form.data);

            form.setDefaults(committedValues);
            setCommittedSignature(
                createComparableSignature(committedValues, comparableValue),
            );
        },
        [comparableValue, form],
    );

    const submitAndCommit = useCallback(
        (
            method: Method,
            url: string,
            options?: SettingsSubmitOptions<TForm>,
        ) => {
            const {
                commitData,
                onSuccess,
                preserveScroll = true,
                ...submitOptions
            } = options ?? {};

            markActive();

            form.submit(method, url, {
                preserveScroll,
                ...submitOptions,
                onSuccess: (...args) => {
                    const nextCommittedValues =
                        typeof commitData === 'function'
                            ? commitData(form.data)
                            : commitData;

                    commit(nextCommittedValues);
                    onSuccess?.(...args);
                },
            });
        },
        [commit, form, markActive],
    );

    const formProps = useMemo(
        () => ({
            id: formId,
            noValidate: true as const,
            onFocusCapture: markActive,
            onChangeCapture: markActive,
        }),
        [formId, markActive],
    );

    return {
        ...form,
        isDirty,
        commit,
        formProps,
        submitAndCommit,
    };
}
