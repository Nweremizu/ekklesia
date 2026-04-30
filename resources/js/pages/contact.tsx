import {
    ArrowRight01Icon,
    Call02Icon,
    Church,
    Mail01Icon,
    MapPinpoint01FreeIcons,
    Message01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Head, Link, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import { FadeInView } from '@/components/Animations/words-pullup';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { home, register } from '@/routes';

type ContactChannel = {
    icon: typeof Mail01Icon;
    label: string;
    value: string;
    detail: string;
    href: string;
};

type ContactFormState = {
    name: string;
    email: string;
    church: string;
    size: string;
    message: string;
};

const navLinks = [
    { label: 'Features', href: '/#features' },
    { label: 'Pricing', href: '/#pricing' },
    { label: 'Our story', href: '/#about' },
    { label: 'Contact', href: '/contact' },
];

const channels: ContactChannel[] = [
    {
        icon: Mail01Icon,
        label: 'Email',
        value: 'hello@ekklesia.app',
        detail: 'Replies within one business day.',
        href: 'mailto:hello@ekklesia.app',
    },
    {
        icon: Message01Icon,
        label: 'WhatsApp',
        value: '+234 800 000 0000',
        detail: 'Weekdays, 9am - 6pm WAT.',
        href: 'https://wa.me/2348000000000',
    },
    {
        icon: Call02Icon,
        label: 'Phone',
        value: '+234 1 000 0000',
        detail: 'For partnerships and enterprise enquiries.',
        href: 'tel:+23410000000',
    },
    {
        icon: MapPinpoint01FreeIcons,
        label: 'Office',
        value: 'Lagos, Nigeria',
        detail: 'Visits are by appointment.',
        href: '#',
    },
];

const sizeOptions = ['Under 200', '200 - 1,000', '1,000 - 5,000', '5,000+'];

const fieldClassName =
    'h-12 border border-white/10 bg-black/20 px-4 text-sm shadow-none placeholder:text-neutral-500 transition-colors focus-visible:border-[#C4A882] focus-visible:ring-0';
const labelClassName =
    'text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500';

export default function Contact({
    canRegister = true,
}: {
    canRegister?: boolean;
}) {
    const { auth } = usePage().props as unknown as { auth: { user: unknown } };

    const primaryHref = auth.user ? home() : canRegister ? register() : home();
    const primaryLabel = auth.user ? 'Dashboard' : 'Get started';

    const [form, setForm] = useState<ContactFormState>({
        name: '',
        email: '',
        church: '',
        size: '',
        message: '',
    });

    const mailtoHref = useMemo(() => {
        const subject = encodeURIComponent(
            `Enquiry from ${form.church || form.name || 'a church'}`,
        );
        const body = encodeURIComponent(
            `Name: ${form.name}\nEmail: ${form.email}\nChurch: ${form.church}\nCongregation size: ${form.size}\n\n${form.message}`,
        );

        return `mailto:hello@ekklesia.app?subject=${subject}&body=${body}`;
    }, [form]);

    return (
        <>
            <Head title="Contact - Ekklesia" />

            <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
                <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.1]" />
                <div className="pointer-events-none absolute top-0 right-[-10%] h-80 w-80 rounded-full bg-[#DEDBC8]/8 blur-3xl" />
                <div className="pointer-events-none absolute bottom-0 left-[-10%] h-80 w-80 rounded-full bg-[#DEDBC8]/6 blur-3xl" />

                <header className="sticky top-0 z-30 border-b border-white/10 bg-background/85 px-4 py-4 backdrop-blur md:px-6">
                    <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4">
                        <Link
                            href="/"
                            className="group inline-flex items-center gap-3"
                        >
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 transition-colors group-hover:bg-white/10">
                                <HugeiconsIcon
                                    icon={Church}
                                    className="h-4 w-4 text-[#DEDBC8]"
                                />
                            </span>
                            <span className="text-sm font-bold tracking-tight sm:text-base">
                                Ekklesia
                            </span>
                        </Link>

                        <nav className="hidden items-center gap-8 md:flex">
                            {navLinks.map((link) => (
                                <a
                                    key={link.label}
                                    href={link.href}
                                    className="text-xs text-neutral-400 transition-colors hover:text-[#DEDBC8] lg:text-sm"
                                >
                                    {link.label}
                                </a>
                            ))}
                        </nav>

                        <Link
                            href={primaryHref}
                            className="group inline-flex items-center gap-2 rounded-full border border-[#DEDBC8]/30 bg-[#DEDBC8] px-4 py-2 text-xs font-semibold text-black transition-all hover:opacity-95 active:scale-[0.98] sm:text-sm"
                        >
                            <span>{primaryLabel}</span>
                            <HugeiconsIcon
                                icon={ArrowRight01Icon}
                                className="h-3.5 w-3.5 -rotate-45 transition-transform duration-200 group-hover:rotate-0"
                            />
                        </Link>
                    </div>
                </header>

                <main className="relative px-4 pt-14 pb-20 md:px-6 md:pt-20 md:pb-24">
                    <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
                        <section>
                            <FadeInView>
                                <span className="inline-block rounded-full border border-[#DEDBC8]/25 bg-[#DEDBC8]/10 px-3 py-1 text-[10px] font-medium tracking-[0.08em] text-[#DEDBC8] uppercase sm:text-xs">
                                    Contact
                                </span>
                            </FadeInView>

                            <FadeInView delay={0.08}>
                                <h1 className="mt-5 max-w-3xl text-4xl leading-[0.95] font-medium tracking-tight sm:text-5xl md:text-6xl xl:text-7xl">
                                    Talk to us about your church workflow.
                                </h1>
                            </FadeInView>

                            <FadeInView delay={0.16}>
                                <p className="mt-6 max-w-[64ch] text-sm leading-relaxed text-neutral-400 sm:text-base">
                                    Tell us about your congregation, your admin
                                    process, and where your team needs help. We
                                    will point you to the right setup path for
                                    onboarding, communication, and giving.
                                </p>
                            </FadeInView>

                            <FadeInView delay={0.24}>
                                <form
                                    className="mt-10 space-y-5 border-t border-white/10 pt-8"
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        window.location.href = mailtoHref;
                                    }}
                                >
                                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="name"
                                                className={labelClassName}
                                            >
                                                Your name
                                            </Label>
                                            <Input
                                                id="name"
                                                value={form.name}
                                                onChange={(event) =>
                                                    setForm((prev) => ({
                                                        ...prev,
                                                        name: event.target
                                                            .value,
                                                    }))
                                                }
                                                placeholder="Pastor Adaeze"
                                                autoComplete="name"
                                                required
                                                className={fieldClassName}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="email"
                                                className={labelClassName}
                                            >
                                                Email
                                            </Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                value={form.email}
                                                onChange={(event) =>
                                                    setForm((prev) => ({
                                                        ...prev,
                                                        email: event.target
                                                            .value,
                                                    }))
                                                }
                                                placeholder="you@yourchurch.org"
                                                autoComplete="email"
                                                required
                                                className={fieldClassName}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="church"
                                                className={labelClassName}
                                            >
                                                Church name
                                            </Label>
                                            <Input
                                                id="church"
                                                value={form.church}
                                                onChange={(event) =>
                                                    setForm((prev) => ({
                                                        ...prev,
                                                        church: event.target
                                                            .value,
                                                    }))
                                                }
                                                placeholder="Grace Assembly"
                                                autoComplete="organization"
                                                className={fieldClassName}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="size"
                                                className={labelClassName}
                                            >
                                                Congregation size
                                            </Label>
                                            <Select
                                                value={form.size}
                                                onValueChange={(value) =>
                                                    setForm((prev) => ({
                                                        ...prev,
                                                        size: value ?? '',
                                                    }))
                                                }
                                            >
                                                <SelectTrigger
                                                    id="size"
                                                    className="h-fit w-full justify-between border border-white/10 bg-black/20 px-4 py-5.5 text-sm"
                                                >
                                                    <SelectValue placeholder="Select a range" />
                                                </SelectTrigger>
                                                <SelectContent className="h-fit p-1">
                                                    {sizeOptions.map(
                                                        (option) => (
                                                            <SelectItem
                                                                key={option}
                                                                value={option}
                                                            >
                                                                {option}
                                                            </SelectItem>
                                                        ),
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="message"
                                            className={labelClassName}
                                        >
                                            How can we help?
                                        </Label>
                                        <textarea
                                            id="message"
                                            rows={6}
                                            value={form.message}
                                            onChange={(event) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    message: event.target.value,
                                                }))
                                            }
                                            required
                                            placeholder="Tell us about your current process, your team size, and what you want to improve first."
                                            className="w-full resize-none rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-foreground transition-colors outline-none placeholder:text-neutral-500 focus-visible:border-[#C4A882]"
                                        />
                                    </div>

                                    <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
                                        <p className="text-xs text-neutral-500">
                                            Your details stay private and are
                                            only used to reply.
                                        </p>
                                        <button
                                            type="submit"
                                            className="group inline-flex items-center gap-2 rounded-full border border-[#DEDBC8]/30 bg-[#DEDBC8] py-1 pr-1 pl-5 text-sm font-semibold text-black transition-all hover:gap-3 hover:opacity-95 active:scale-[0.98]"
                                        >
                                            <span>Send message</span>
                                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-[#DEDBC8] transition-transform duration-200 group-hover:scale-110">
                                                <HugeiconsIcon
                                                    icon={ArrowRight01Icon}
                                                    className="h-4 w-4 -rotate-45 transition-transform duration-200 group-hover:rotate-0"
                                                />
                                            </span>
                                        </button>
                                    </div>
                                </form>
                            </FadeInView>
                        </section>

                        <aside>
                            <FadeInView delay={0.2}>
                                <p className="text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                                    Reach us directly
                                </p>
                                <div className="mt-4 space-y-3">
                                    {channels.map((channel, index) => (
                                        <a
                                            key={channel.label}
                                            href={channel.href}
                                            className="group block rounded-2xl border border-white/10 bg-black/20 p-5 transition-colors hover:bg-black/35"
                                            style={{
                                                transitionDelay: `${index * 20}ms`,
                                            }}
                                        >
                                            <div className="flex items-start gap-4">
                                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#DEDBC8]">
                                                    <HugeiconsIcon
                                                        icon={channel.icon}
                                                        className="h-4 w-4"
                                                    />
                                                </span>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="text-[11px] font-medium tracking-[0.1em] text-neutral-500 uppercase">
                                                            {channel.label}
                                                        </p>
                                                        <HugeiconsIcon
                                                            icon={
                                                                ArrowRight01Icon
                                                            }
                                                            className="h-3.5 w-3.5 -rotate-45 text-neutral-600 transition-all duration-200 group-hover:rotate-0 group-hover:text-[#DEDBC8]"
                                                        />
                                                    </div>
                                                    <p className="mt-1 truncate text-sm font-semibold sm:text-base">
                                                        {channel.value}
                                                    </p>
                                                    <p className="mt-1 text-xs text-neutral-500">
                                                        {channel.detail}
                                                    </p>
                                                </div>
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            </FadeInView>

                            <FadeInView delay={0.32}>
                                <div className="mt-6 border-t border-white/10 pt-6">
                                    <p className="text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
                                        Live walkthrough
                                    </p>
                                    <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                                        Prefer a guided conversation? Book a
                                        30-minute walkthrough and we will map
                                        Ekklesia to your ministry workflow.
                                    </p>
                                    <a
                                        href="mailto:hello@ekklesia.app?subject=Demo%20request"
                                        className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#DEDBC8] transition-colors hover:text-[#efe9d3]"
                                    >
                                        <span>Schedule a demo</span>
                                        <HugeiconsIcon
                                            icon={ArrowRight01Icon}
                                            className="h-3.5 w-3.5 -rotate-45"
                                        />
                                    </a>
                                </div>
                            </FadeInView>
                        </aside>
                    </div>
                </main>

                <footer className="border-t border-white/10 px-4 py-10 md:px-6">
                    <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-3 text-xs text-neutral-500 sm:flex-row sm:items-center">
                        <p>
                            &copy; {new Date().getFullYear()} Ekklesia. Crafted
                            for church teams across Africa.
                        </p>
                        <p className="inline-flex items-center gap-2">
                            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
                            All systems operational
                        </p>
                    </div>
                </footer>
            </div>
        </>
    );
}
