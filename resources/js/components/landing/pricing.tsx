import { ArrowRight02Icon, Check } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import { CardReveal, WordsPullUp } from '@/components/Animations/words-pullup';
import { contact } from '@/routes';

export default function Pricing() {
    return (
        <section
            id="pricing"
            className="relative min-h-screen bg-black px-4 py-20 md:px-6 md:py-28"
        >
            <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.10]" />

            <div className="relative z-10 mx-auto max-w-6xl">
                <div className="mx-auto max-w-3xl text-center">
                    <WordsPullUp
                        className="text-2xl font-medium sm:text-3xl md:text-4xl lg:text-5xl"
                        text="Honest pricing for every congregation."
                    />
                    <p className="mt-4 text-sm text-neutral-500 sm:text-base">
                        No per-member fees. No foreign exchange surprises.
                    </p>
                </div>

                <div className="mx-auto mt-14 grid max-w-5xl grid-cols-1 gap-4 md:grid-cols-3">
                    {/* Starter */}
                    <CardReveal
                        delay={0}
                        className="rounded-2xl bg-[#181818] p-6 sm:p-8 flex flex-1 flex-col justify-between"
                    >
                        <div>
                            <div>
                                <h3 className="text-sm font-semibold">
                                    Starter
                                </h3>
                                <div className="mt-4 flex items-baseline gap-1">
                                    <span className="text-4xl font-bold font-serif">
                                        ₦0
                                    </span>
                                    <span className="text-sm text-gray-500">
                                        /mo
                                    </span>
                                </div>
                                <p className="mt-2 text-xs text-gray-500">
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
                                        className="flex items-start gap-2 text-xs text-gray-400 sm:text-sm"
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
                            className="mt-8 inline-flex w-full items-center justify-center rounded-full border px-5 py-2.5 text-sm font-medium transition-colors hover:bg-[#DEDBC8]/10"
                            style={{
                                borderColor: 'rgba(222, 219, 200, 0.4)',
                            }}
                        >
                            Get started free
                        </Link>
                    </CardReveal>

                    {/* Growth */}
                    <CardReveal
                        delay={0.15}
                        className="relative rounded-2xl bg-[#181818] p-6 ring-1 sm:p-8"
                    >
                        <div className="absolute inset-0 rounded-2xl ring-1" />
                        <div className="relative">
                            <span
                                className="inline-block rounded-full px-3 py-1 text-[10px] font-medium"
                                // style={{
                                //     backgroundColor: `${ACCENT}26`,
                                //     color: ACCENT,
                                // }}
                            >
                                Most popular
                            </span>
                            <h3 className="mt-4 text-sm font-semibold">
                                Growth
                            </h3>
                            <div className="mt-2 flex items-baseline gap-1">
                                <span className="font-serif text-4xl font-bold">
                                    ₦15,000
                                </span>
                                <span className="text-sm text-gray-500">
                                    /mo
                                </span>
                            </div>
                            <p className="text-xs text-gray-500">
                                billed annually
                            </p>
                            <p className="mt-2 text-xs text-gray-500">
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
                                        className="flex items-start gap-2 text-xs text-gray-400 sm:text-sm"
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
                                className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-black transition-opacity hover:opacity-90"
                            >
                                Start free trial
                            </Link>
                        </div>
                    </CardReveal>

                    {/* Cathedral */}
                    <CardReveal
                        delay={0.3}
                        className="flex flex-1 flex-col justify-between rounded-2xl bg-[#181818] p-6 sm:p-8"
                    >
                        <div>
                            <div>
                                <h3 className="text-sm font-semibold">
                                    Cathedral
                                </h3>
                                <div className="mt-4 flex items-baseline gap-1">
                                    <span className="text-4xl font-bold font-serif">
                                        Custom
                                    </span>
                                </div>
                                <p className="mt-2 text-xs text-gray-500">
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
                                        className="flex items-start gap-2 text-xs text-gray-400 sm:text-sm"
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
                            className="mt-8 inline-flex w-full items-center justify-center rounded-full border px-5 py-2.5 text-sm font-medium transition-colors hover:bg-[#DEDBC8]/10"
                            style={{
                                borderColor: 'rgba(222, 219, 200, 0.4)',
                            }}
                        >
                            Contact us
                        </a>
                    </CardReveal>
                </div>

                <p className="mt-10 text-center text-xs text-neutral-500">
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

const CTA_ACCENT_BORDER = 'rgba(222, 219, 200, 0.4)';
const CTA_STAT_BORDER = 'rgba(222, 219, 200, 0.12)';
const CTA_GLOW = 'rgba(222, 219, 200, 0.08)';

const CTA_STATS = [
    { k: '< 1hr', v: 'Setup time' },
    { k: '30 days', v: 'Free trial' },
    { k: 'No card', v: 'Required' },
    { k: '24/7', v: 'WhatsApp support' },
];

export function CTA({ primaryHref, primaryLabel }: CTAProps) {
    return (
        <section className="bg-black px-4 py-20 md:px-6 md:py-28">
            <div className="mx-auto max-w-6xl">
                <CardReveal className="relative overflow-hidden rounded-3xl bg-[#0D0D0D] p-8 ring-1 ring-white/5 sm:p-12 md:p-16">
                    <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.12]" />
                    <div
                        className="pointer-events-none absolute -top-40 -right-40 h-96 w-96 rounded-full blur-3xl"
                        style={{ backgroundColor: CTA_GLOW }}
                    />
                    <div
                        className="pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full blur-3xl"
                        style={{ backgroundColor: CTA_GLOW }}
                    />

                    <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
                        <div>
                            <span
                                className="inline-block rounded-full bg-[#DEDBC8]/15 px-3 py-1 text-[10px] font-medium text-[#DEDBC8] sm:text-xs"
                            >
                                Ready when you are
                            </span>
                            <h2 className="mt-5 text-3xl leading-[1.05] font-medium tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
                                Bring your congregation online{' '}
                                <span className="font-serif italic">
                                    this Sunday.
                                </span>
                            </h2>
                            <p className="mt-5 max-w-xl text-sm leading-relaxed text-gray-400 sm:text-base">
                                Set up member profiles, start tracking
                                attendance, and send your first WhatsApp
                                broadcast in under an hour. No onboarding fees,
                                no per-member pricing, no surprises.
                            </p>

                            <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                                <Link
                                    href={primaryHref}
                                    className="group inline-flex items-center gap-2 rounded-full bg-primary py-1 pr-1 pl-5 text-sm font-semibold text-black transition-all hover:gap-3 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black sm:text-base"
                                >
                                    <span>{primaryLabel}</span>
                                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-primary transition-transform group-hover:scale-110 sm:h-10 sm:w-10">
                                        <HugeiconsIcon
                                            icon={ArrowRight02Icon}
                                            className="h-4 w-4 -rotate-45 transition-transform duration-300 group-hover:rotate-0"
                                        />
                                    </span>
                                </Link>
                                <Link
                                    href={contact()}
                                    className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium text-[#DEDBC8] transition-colors hover:bg-[#DEDBC8]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DEDBC8]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-black sm:text-base"
                                    style={{
                                        borderColor: CTA_ACCENT_BORDER,
                                    }}
                                >
                                    Talk to our team
                                </Link>
                            </div>

                            <p className="mt-4 text-xs text-muted-foreground sm:text-sm">
                                Used by 200+ churches across Nigeria, Ghana, and Kenya.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:gap-4">
                            {CTA_STATS.map((stat) => (
                                <div
                                    key={stat.v}
                                    className="rounded-2xl border bg-white/2 p-4 sm:p-5"
                                    style={{
                                        borderColor: CTA_STAT_BORDER,
                                    }}
                                >
                                    <div className="text-xl font-bold tracking-tight text-[#DEDBC8] sm:text-2xl">
                                        {stat.k}
                                    </div>
                                    <div className="mt-1 text-xs text-gray-400">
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
