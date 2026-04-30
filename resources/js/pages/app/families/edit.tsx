import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { show, update } from '@/actions/App/Http/Controllers/FamilyController';
import { FamilyForm } from '@/components/families/family-form';
import AppLayout from '@/layouts/app-layout';
import type { FamilyEditPageProps, FamilyFormData } from '@/types/families';

export default function FamilyEditPage({
    family,
    head_options,
}: FamilyEditPageProps) {
    const form = useForm<FamilyFormData>({
        name: family.name,
        preferred_salutation: family.preferred_salutation ?? '',
        primary_phone: family.primary_phone ?? '',
        primary_email: family.primary_email ?? '',
        address_line_one: family.address_line_one ?? '',
        address_line_two: family.address_line_two ?? '',
        city: family.city ?? '',
        state: family.state ?? '',
        country: family.country ?? '',
        notes: family.notes ?? '',
        tags: family.tags.join(', '),
        head_id: family.head_id ?? '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.put(update.url(family.id));
    };

    return (
        <>
            <Head title={`Edit ${family.name}`} />
            <FamilyForm
                title={`Edit ${family.name}`}
                description="Update family-level metadata without leaving the household workspace."
                backHref={show.url(family.id)}
                headOptions={head_options}
                data={form.data}
                errors={form.errors}
                processing={form.processing}
                submitId="update-family-submit"
                submitLabel="Save changes"
                onChange={(field, value) => form.setData(field, value)}
                onSubmit={submit}
            />
        </>
    );
}

FamilyEditPage.layout = (page: React.ReactNode) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Families', href: '/families' },
            { title: 'Edit', href: '#' },
        ]}
    >
        {page}
    </AppLayout>
);
