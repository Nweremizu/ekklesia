import { Head } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { update } from '@/actions/App/Http/Controllers/Settings/OrganizationSettingsController';
import { DatePicker } from '@/components/ui/date-picker';
import {
    Field,
    FieldContent,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { SettingsSection } from '@/pages/app/settings/_shared/settings-section';
import { useSettingsForm } from '@/pages/app/settings/_shared/use-settings-form';
import { BrandAssetUploader } from './brand-asset-uploader';

const ORGANIZATION_SETTINGS_FORM_ID = 'organization-settings-form';

type Organization = {
    name: string;
    legal_name: string | null;
    email: string | null;
    phone: string | null;
    logo_url: string | null;
    tagline: string | null;
    denomination: string | null;
    founded_date: string | null;
    description: string | null;
    website_url: string | null;
    social_facebook: string | null;
    social_instagram: string | null;
    social_youtube: string | null;
    social_x: string | null;
};

type PageProps = {
    organization: Organization;
};

type FormData = {
    // Identity
    name: string;
    legal_name: string;
    tagline: string;
    denomination: string;
    founded_date: string;
    description: string;
    // Contact
    email: string;
    phone: string;
    // Socials
    website_url: string;
    social_facebook: string;
    social_instagram: string;
    social_youtube: string;
    social_x: string;
    // Branding
    logo: File | null;
    remove_logo: boolean;
};

export default function OrganizationSettingsEdit({ organization }: PageProps) {
    const form = useSettingsForm<FormData>({
        formId: ORGANIZATION_SETTINGS_FORM_ID,
        initialValues: {
            name: organization.name ?? '',
            legal_name: organization.legal_name ?? '',
            tagline: organization.tagline ?? '',
            denomination: organization.denomination ?? '',
            founded_date: organization.founded_date ?? '',
            description: organization.description ?? '',
            email: organization.email ?? '',
            phone: organization.phone ?? '',
            website_url: organization.website_url ?? '',
            social_facebook: organization.social_facebook ?? '',
            social_instagram: organization.social_instagram ?? '',
            social_youtube: organization.social_youtube ?? '',
            social_x: organization.social_x ?? '',
            logo: null,
            remove_logo: false,
        },
        footer: {
            hint: 'Logo updates may take a few minutes to propagate in cached views.',
        },
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { data, setData, errors, processing, reset } = form;

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();

        form.submitAndCommit('put', update.url(), {
            forceFormData: true,
            commitData: (currentData) => ({
                ...currentData,
                logo: null,
                remove_logo: false,
            }),
            onSuccess: () => {
                toast.success('Organization profile updated.');
                reset('logo', 'remove_logo');
            },
            onError: () => {
                toast.error('Please fix the highlighted fields.');
            },
        });
    };

    return (
        <>
            <Head title="Organization Settings" />

            <form
                {...form.formProps}
                onSubmit={handleSubmit}
                className="space-y-6"
            >
                <SettingsSection
                    title="Identity"
                    description="Public-facing name and background."
                >
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="name">Church name</FieldLabel>
                            <FieldContent>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    autoComplete="organization"
                                    required
                                />
                                <FieldError
                                    errors={[{ message: errors.name }]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="legal_name">
                                Legal name
                                <span className="ml-1 text-xs font-normal text-muted-foreground">
                                    (optional)
                                </span>
                            </FieldLabel>
                            <FieldContent>
                                <Input
                                    id="legal_name"
                                    value={data.legal_name}
                                    onChange={(e) =>
                                        setData('legal_name', e.target.value)
                                    }
                                    placeholder="Used on receipts, contracts, and tax forms"
                                />
                                <FieldError
                                    errors={[
                                        {
                                            message: errors.legal_name,
                                        },
                                    ]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="tagline">Tagline</FieldLabel>
                            <FieldContent>
                                <Input
                                    id="tagline"
                                    value={data.tagline}
                                    onChange={(e) =>
                                        setData('tagline', e.target.value)
                                    }
                                    placeholder="A short one-line description"
                                />
                                <FieldError
                                    errors={[{ message: errors.tagline }]}
                                />
                            </FieldContent>
                        </Field>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="denomination">
                                    Denomination
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="denomination"
                                        value={data.denomination}
                                        onChange={(e) =>
                                            setData(
                                                'denomination',
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message: errors.denomination,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="founded_date">
                                    Founded
                                </FieldLabel>
                                <FieldContent>
                                    <DatePicker
                                        id="founded_date"
                                        value={data.founded_date}
                                        onChange={(value) =>
                                            setData('founded_date', value)
                                        }
                                        placeholder="Select founding date"
                                        clearLabel="Clear founding date"
                                        calendarProps={{
                                            disabled: { after: new Date() },
                                        }}
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message: errors.founded_date,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>

                        <Field>
                            <FieldLabel htmlFor="description">About</FieldLabel>
                            <FieldContent>
                                <Textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    rows={4}
                                    placeholder="A paragraph or two about your church"
                                />
                                <FieldError
                                    errors={[
                                        {
                                            message: errors.description,
                                        },
                                    ]}
                                />
                            </FieldContent>
                        </Field>
                    </FieldGroup>
                </SettingsSection>

                <SettingsSection
                    title="Branding"
                    description="Logo used throughout the internal workspace."
                >
                    <div className="flex flex-col gap-6">
                        <BrandAssetUploader
                            label="Logo"
                            description="PNG, JPG, WebP, or SVG. Max 2 MB."
                            accept="image/png,image/jpeg,image/webp,image/svg+xml"
                            currentUrl={organization.logo_url}
                            file={data.logo}
                            remove={data.remove_logo}
                            onFileChange={(file) => setData('logo', file)}
                            onRemoveChange={(remove) =>
                                setData('remove_logo', remove)
                            }
                            error={errors.logo}
                        />
                    </div>
                </SettingsSection>

                <SettingsSection
                    title="Contact & socials"
                    description="How people can reach and follow your church online."
                >
                    <FieldGroup>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="email">Email</FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) =>
                                            setData('email', e.target.value)
                                        }
                                        autoComplete="email"
                                        inputMode="email"
                                    />
                                    <FieldError
                                        errors={[{ message: errors.email }]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="phone">Phone</FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="phone"
                                        type="tel"
                                        value={data.phone}
                                        onChange={(e) =>
                                            setData('phone', e.target.value)
                                        }
                                        autoComplete="tel"
                                        inputMode="tel"
                                    />
                                    <FieldError
                                        errors={[{ message: errors.phone }]}
                                    />
                                </FieldContent>
                            </Field>
                        </div>

                        <Field>
                            <FieldLabel htmlFor="website_url">
                                Website
                            </FieldLabel>
                            <FieldContent>
                                <Input
                                    id="website_url"
                                    type="url"
                                    value={data.website_url}
                                    onChange={(e) =>
                                        setData('website_url', e.target.value)
                                    }
                                    placeholder="https://"
                                    autoComplete="url"
                                    inputMode="url"
                                />
                                <FieldError
                                    errors={[
                                        {
                                            message: errors.website_url,
                                        },
                                    ]}
                                />
                            </FieldContent>
                        </Field>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <SocialField
                                id="social_facebook"
                                label="Facebook"
                                value={data.social_facebook}
                                onChange={(v) => setData('social_facebook', v)}
                                error={errors.social_facebook}
                            />
                            <SocialField
                                id="social_instagram"
                                label="Instagram"
                                value={data.social_instagram}
                                onChange={(v) => setData('social_instagram', v)}
                                error={errors.social_instagram}
                            />
                            <SocialField
                                id="social_youtube"
                                label="YouTube"
                                value={data.social_youtube}
                                onChange={(v) => setData('social_youtube', v)}
                                error={errors.social_youtube}
                            />
                            <SocialField
                                id="social_x"
                                label="X (Twitter)"
                                value={data.social_x}
                                onChange={(v) => setData('social_x', v)}
                                error={errors.social_x}
                            />
                        </div>
                    </FieldGroup>
                </SettingsSection>
            </form>
        </>
    );
}

OrganizationSettingsEdit.layout = {
    breadcrumbs: [
        { title: 'Settings', href: '/settings' },
        { title: 'Organization', href: '#' },
    ],
};

type SocialFieldProps = {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
};

function SocialField({ id, label, value, onChange, error }: SocialFieldProps) {
    return (
        <Field>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <FieldContent>
                <Input
                    id={id}
                    type="url"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="https://"
                    inputMode="url"
                />
                <FieldError errors={[{ message: error }]} />
            </FieldContent>
        </Field>
    );
}
