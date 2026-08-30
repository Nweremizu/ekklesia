import { ArrowRight02Icon, Check } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import { CardReveal, WordsPullUp } from '@/components/Animations/words-pullup';
import { contact } from '@/routes';

export default function Pricing() {
    return (
        <section
            id="pricing"
            className="relative min-h-screen bg-landing-paper-muted px-4 py-20 md:px-6 md:py-28"
        >
            <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.10]" />

            <div className="relative z-10 mx-auto max-w-6xl">
                <div className="mx-auto max-w-3xl text-center">
                    <WordsPullUp
                        className="text-2xl font-medium sm:text-3xl md:text-4xl lg:text-5xl"
                        text="Honest pricing for every congregation."
                    />
                    <p className="mt-4 text-sm text-landing-ink-muted sm:text-base">
                        No per-member fees. No foreign exchange surprises.
                    </p>
                </div>

                <div className="mx-auto mt-14 grid max-w-5xl grid-cols-1 gap-4 md:grid-cols-3">
                    {/* Starter */}
                    <CardReveal
                        delay={0}
                        className="flex flex-1 flex-col justify-between rounded-2xl border border-landing-ink/10 bg-landing-paper p-6 sm:p-8"
                    >
                        <div>
                            <div>
                                <h3 className="text-sm font-semibold">
                                    Starter
                                </h3>
                                <div className="mt-4 flex items-baseline gap-1">
                                    <span className="font-serif text-4xl font-bold">
                                        ₦0
                                    </span>
                                    <span className="text-sm text-landing-ink-muted">
                                        /mo
                                    </span>
                                </div>
                                <p className="mt-2 text-xs text-landing-ink-muted">
                                    For small churches getting started
                                </p>
                            </div>
                            <ul className="mt-6 space-y-3">
                                {[
                                    'Up to 200 members',
                                    'Basic attendance tracking',
                                    'Member directory',
                                    '1 admin user',
                                    'Community support',
                                ].map((item) => (
                                    <li
                                        key={item}
                                        className="flex items-start gap-2 text-xs text-landing-ink-muted sm:text-sm"
                                    >
                                        <HugeiconsIcon
                                            icon={Check}
                                            className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                        />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <Link
                            href={'#'}
                            className="mt-8 inline-flex w-full items-center justify-center rounded-full border border-landing-warm/40 px-5 py-2.5 text-sm font-medium text-landing-warm transition-colors hover:bg-landing-warm/10"
                        >
                            Get started free
                        </Link>
                    </CardReveal>

                    {/* Growth */}
                    <CardReveal
                        delay={0.15}
                        className="dark relative rounded-2xl bg-surface-elevated p-6 text-foreground ring-1 ring-landing-accent/15 sm:p-8"
                    >
                        <div className="absolute inset-0 rounded-2xl ring-1" />
                        <div className="relative">
                            <span className="inline-block rounded-full bg-landing-accent/15 px-3 py-1 text-[10px] font-medium text-landing-accent">
                                Most popular
                            </span>
                            <h3 className="mt-4 text-sm font-semibold">
                                Growth
                            </h3>
                            <div className="mt-2 flex items-baseline gap-1">
                                <span className="font-serif text-4xl font-bold">
                                    ₦15,000
                                </span>
                                <span className="text-sm text-muted-foreground">
                                    /mo
                                </span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                billed annually
                            </p>
                            <p className="mt-2 text-xs text-muted-foreground">
                                For growing congregations
                            </p>
                            <ul className="mt-6 space-y-3">
                                {[
                                    'Up to 2,000 members',
                                    'Paystack & Flutterwave giving',
                                    'WhatsApp broadcast (1,000/mo)',
                                    'Attendance analytics',
                                    '5 admin users',
                                    'SMS & email reminders',
                                    'Priority support',
                                ].map((item) => (
                                    <li
                                        key={item}
                                        className="flex items-start gap-2 text-xs text-muted-foreground sm:text-sm"
                                    >
                                        <HugeiconsIcon
                                            icon={Check}
                                            className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                        />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                            <Link
                                href={'#'}
                                className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-landing-warm px-5 py-2.5 text-sm font-semibold text-landing-warm-foreground transition-opacity hover:opacity-90"
                            >
                                Start free trial
                            </Link>
                        </div>
                    </CardReveal>

                    {/* Cathedral */}
                    <CardReveal
                        delay={0.3}
                        className="flex flex-1 flex-col justify-between rounded-2xl border border-landing-ink/10 bg-landing-paper p-6 sm:p-8"
                    >
                        <div>
                            <div>
                                <h3 className="text-sm font-semibold">
                                    Cathedral
                                </h3>
                                <div className="mt-4 flex items-baseline gap-1">
                                    <span className="font-serif text-4xl font-bold">
                                        Custom
                                    </span>
                                </div>
                                <p className="mt-2 text-xs text-landing-ink-muted">
                                    For large churches and networks
                                </p>
                            </div>
                            <ul className="mt-6 space-y-3">
                                {[
                                    'Unlimited members',
                                    'Multi-branch management',
                                    'Unlimited WhatsApp broadcasts',
                                    'Custom integrations & API access',
                                    'Dedicated account manager',
                                ].map((item) => (
                                    <li
                                        key={item}
                                        className="flex items-start gap-2 text-xs text-landing-ink-muted sm:text-sm"
                                    >
                                        <HugeiconsIcon
                                            icon={Check}
                                            className="mt-0.5 h-4 w-4 shrink-0"
                                        />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <a
                            href="mailto:hello@ekklesia.app"
                            className="mt-8 inline-flex w-full items-center justify-center rounded-full border border-landing-warm/40 px-5 py-2.5 text-sm font-medium text-landing-warm transition-colors hover:bg-landing-warm/10"
                        >
                            Contact us
                        </a>
                    </CardReveal>
                </div>

                <p className="mt-10 text-center text-xs text-landing-ink-muted">
                    All plans include a 30-day free trial. No credit card
                    required.
                </p>
            </div>
        </section>
    );
}

type CTAProps = {
    primaryHref: string;
    primaryLabel: string;
};

const CTA_STATS = [
    { k: '< 1hr', v: 'Setup time' },
    { k: '30 days', v: 'Free trial' },
    { k: 'No card', v: 'Required' },
    { k: '24/7', v: 'WhatsApp support' },
];

export function CTA({ primaryHref, primaryLabel }: CTAProps) {
    return (
        <section className="dark bg-surface-base px-4 py-20 text-foreground md:px-6 md:py-28">
            <div className="mx-auto max-w-6xl">
                <CardReveal className="relative overflow-hidden rounded-3xl bg-surface-raised p-8 ring-1 ring-foreground/5 sm:p-12 md:p-16">
                    <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.12]" />
                    <div className="pointer-events-none absolute -top-40 -right-40 h-96 w-96 rounded-full bg-landing-accent/8 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-landing-accent/8 blur-3xl" />

                    <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
                        <div>
                            <span className="inline-block rounded-full bg-landing-accent/15 px-3 py-1 text-[10px] font-medium text-landing-accent sm:text-xs">
                                Ready when you are
                            </span>
                            <h2 className="mt-5 text-3xl leading-[1.05] font-medium tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
                                Bring your congregation online{' '}
                                <span className="font-serif italic">
                                    this Sunday.
                                </span>
                            </h2>
                            <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                                Set up member profiles, start tracking
                                attendance, and send your first WhatsApp
                                broadcast in under an hour. No onboarding fees,
                                no per-member pricing, no surprises.
                            </p>

                            <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                                <Link
                                    href={primaryHref}
                                    className="group inline-flex items-center gap-2 rounded-full bg-landing-warm py-1 pr-1 pl-5 text-sm font-semibold text-landing-warm-foreground transition-all hover:gap-3 hover:opacity-95 focus-visible:ring-2 focus-visible:ring-landing-warm/70 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base focus-visible:outline-none sm:text-base"
                                >
                                    <span>{primaryLabel}</span>
                                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-base text-landing-warm transition-transform group-hover:scale-110 sm:h-10 sm:w-10">
                                        <HugeiconsIcon
                                            icon={ArrowRight02Icon}
                                            className="h-4 w-4 -rotate-45 transition-transform duration-300 group-hover:rotate-0"
                                        />
                                    </span>
                                </Link>
                                <Link
                                    href={contact()}
                                    className="inline-flex items-center gap-2 rounded-full border border-landing-accent/40 px-5 py-2.5 text-sm font-medium text-landing-accent transition-colors hover:bg-landing-accent/10 focus-visible:ring-2 focus-visible:ring-landing-accent/50 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base focus-visible:outline-none sm:text-base"
                                >
                                    Talk to our team
                                </Link>
                            </div>

                            <p className="mt-4 text-xs text-muted-foreground sm:text-sm">
                                Used by 200+ churches across Nigeria, Ghana, and
                                Kenya.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:gap-4">
                            {CTA_STATS.map((stat) => (
                                <div
                                    key={stat.v}
                                    className="rounded-2xl border border-landing-accent/12 bg-foreground/2 p-4 sm:p-5"
                                >
                                    <div className="text-xl font-bold tracking-tight text-landing-accent sm:text-2xl">
                                        {stat.k}
                                    </div>
                                    <div className="mt-1 text-xs text-muted-foreground">
                                        {stat.v}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </CardReveal>
            </div>
        </section>
    );
}
