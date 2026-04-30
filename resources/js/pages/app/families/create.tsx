import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { index, store } from '@/actions/App/Http/Controllers/FamilyController';
import { FamilyForm } from '@/components/families/family-form';
import AppLayout from '@/layouts/app-layout';
import type { FamilyFormData } from '@/types/families';

export default function FamilyCreatePage() {
    const form = useForm<FamilyFormData>({
        name: '',
        preferred_salutation: '',
        primary_phone: '',
        primary_email: '',
        address_line_one: '',
        address_line_two: '',
        city: '',
        state: '',
        country: '',
        notes: '',
        tags: '',
        head_id: '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.post(store.url());
    };

    return (
        <>
            <Head title="Create family" />
            <FamilyForm
                title="Create family"
                description="Create the household shell first, then link members and household roles from the family detail screen."
                backHref={index.url()}
                headOptions={[]}
                data={form.data}
                errors={form.errors}
                processing={form.processing}
                submitId="create-family-submit"
                submitLabel="Save family"
                onChange={(field, value) => form.setData(field, value)}
                onSubmit={submit}
            />
        </>
    );
}

FamilyCreatePage.layout = (page: React.ReactNode) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Families', href: '/families' },
            { title: 'Create', href: '#' },
        ]}
    >
        {page}
    </AppLayout>
);
