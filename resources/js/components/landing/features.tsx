import {
    ArrowRight02Icon,
    Check,
    UserGroupIcon,
    Wallet01Icon,
    WhatsappIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import {
    CardReveal,
    WordsPullUpMultiStyle,
} from '@/components/Animations/words-pullup';
import { ArchWindows } from '@/components/landing/arch-windows';

type FeatureCard = {
    number: string;
    title: string;
    icon: typeof UserGroupIcon;
    items: string[];
};

const featureCards: FeatureCard[] = [
    {
        number: '01',
        title: 'Member Directory.',
        icon: UserGroupIcon,
        items: [
            'Free unlimited member profiles',
            'Family unit groupings',
            'Custom fields per church',
            'Exportable attendance history',
        ],
    },
    {
        number: '02',
        title: 'Giving & Finance.',
        icon: Wallet01Icon,
        items: [
            'Paystack & Flutterwave built-in',
            'Tithe, offering & pledge tracking',
            'Auto-generated giving statements',
        ],
    },
    {
        number: '03',
        title: 'WhatsApp Hub.',
        icon: WhatsappIcon,
        items: [
            'Broadcast service reminders via WhatsApp',
            'Group-level and zone-level messaging',
            'Delivery receipts and read tracking',
        ],
    },
];

export default function Features() {
    return (
        <section
            id="features"
            className="relative min-h-screen bg-landing-paper px-4 py-20 md:px-6 md:py-28"
        >
            <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.15]" />
            <div className="relative z-10 mx-auto max-w-7xl">
                <div className="mx-auto max-w-4xl text-center">
                    <WordsPullUpMultiStyle
                        className="text-xl font-normal sm:text-2xl md:text-3xl lg:text-4xl"
                        segments={[
                            {
                                text: 'Church management that actually fits your congregation.',
                                className: 'text-landing-warm',
                            },
                        ]}
                    />
                    <div className="mt-2">
                        <WordsPullUpMultiStyle
                            className="text-xl font-normal sm:text-2xl md:text-3xl lg:text-4xl"
                            segments={[
                                {
                                    text: 'Built for Africa. Powered by community.',
                                    className: 'text-landing-ink-muted',
                                },
                            ]}
                        />
                    </div>
                </div>

                <div className="mt-12 grid grid-cols-1 gap-3 sm:gap-2 md:grid-cols-2 md:gap-1 lg:h-120 lg:grid-cols-4">
                    {/* Arch window panel */}
                    <CardReveal
                        delay={0}
                        className="dark group relative overflow-hidden rounded-xl bg-surface-card lg:h-full"
                    >
                        <ArchWindows
                            count={3}
                            className="absolute inset-0 h-full w-full"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-surface-base/90 via-surface-base/10 to-transparent" />
                        <div className="relative z-10 flex h-full min-h-80 flex-col justify-end p-5 lg:min-h-0">
                            <p className="text-lg font-medium text-foreground">
                                Your congregation, unified.
                            </p>
                        </div>
                    </CardReveal>

                    {featureCards.map((card, idx) => (
                        <CardReveal
                            key={card.title}
                            delay={(idx + 1) * 0.15}
                            className="flex flex-col rounded-xl border border-landing-ink/10 bg-landing-paper-muted p-5 lg:h-full"
                        >
                            <div className="flex items-start justify-between">
                                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-landing-warm/12 text-landing-warm sm:h-12 sm:w-12">
                                    <HugeiconsIcon
                                        icon={card.icon}
                                        className="h-5 w-5 sm:h-6 sm:w-6"
                                    />
                                </span>
                                <span className="text-xs text-landing-ink-muted">
                                    {card.number}
                                </span>
                            </div>
                            <h3 className="mt-4 text-lg font-medium">
                                {card.title}
                            </h3>
                            <ul className="mt-4 flex-1 space-y-2">
                                {card.items.map((item: any) => (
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
                            <button
                                type="button"
                                className="mt-5 inline-flex items-center gap-2 text-xs text-landing-warm/80 transition-colors hover:text-landing-warm sm:text-sm"
                            >
                                <span>Learn more</span>
                                <HugeiconsIcon
                                    icon={ArrowRight02Icon}
                                    className="h-3.5 w-3.5 -rotate-45"
                                />
                            </button>
                        </CardReveal>
                    ))}
                </div>
            </div>
        </section>
    );
}
