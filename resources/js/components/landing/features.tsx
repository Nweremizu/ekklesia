import { ArrowRight02Icon, Check } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import {
    CardReveal,
    WordsPullUpMultiStyle,
} from '@/components/Animations/words-pullup';

type FeatureCard = {
    number: string;
    title: string;
    icon: string;
    items: string[];
};

const featureCards: FeatureCard[] = [
    {
        number: '01',
        title: 'Member Directory.',
        icon: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260405_171918_4a5edc79-d78f-4637-ac8b-53c43c220606.png&w=1280&q=85',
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
        icon: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260405_171741_ed9845ab-f5b2-4018-8ce7-07cc01823522.png&w=1280&q=85',
        items: [
            'Paystack & Flutterwave built-in',
            'Tithe, offering & pledge tracking',
            'Auto-generated giving statements',
        ],
    },
    {
        number: '03',
        title: 'WhatsApp Hub.',
        icon: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260405_171809_f56666dc-c099-4778-ad82-9ad4f209567b.png&w=1280&q=85',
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
            className="relative min-h-screen bg-background px-4 py-20 md:px-6 md:py-28"
        >
            <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.15]" />
            <div className="relative z-10 mx-auto max-w-7xl">
                <div className="mx-auto max-w-4xl text-center">
                    <WordsPullUpMultiStyle
                        className="text-xl font-normal sm:text-2xl md:text-3xl lg:text-4xl"
                        segments={[
                            {
                                text: 'Church management that actually fits your congregation.',
                                className: 'text-[#DEDBC8]',
                            },
                        ]}
                    />
                    <div className="mt-2">
                        <WordsPullUpMultiStyle
                            className="text-xl font-normal sm:text-2xl md:text-3xl lg:text-4xl"
                            segments={[
                                {
                                    text: 'Built for Africa. Powered by community.',
                                    className: 'text-neutral-500',
                                },
                            ]}
                        />
                    </div>
                </div>

                <div className="mt-12 grid grid-cols-1 gap-3 sm:gap-2 md:grid-cols-2 md:gap-1 lg:h-[480px] lg:grid-cols-4">
                    {/* Video card */}
                    <CardReveal
                        delay={0}
                        className="group relative overflow-hidden rounded-xl bg-[#141414] lg:h-full"
                    >
                        <video
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="absolute inset-0 h-full w-full object-cover"
                            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260406_133058_0504132a-0cf3-4450-a370-8ea3b05c95d4.mp4"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />
                        <div className="relative z-10 flex h-full min-h-80 flex-col justify-end p-5 lg:min-h-0">
                            <p className="text-lg font-medium">
                                Your congregation, unified.
                            </p>
                        </div>
                    </CardReveal>

                    {featureCards.map((card, idx) => (
                        <CardReveal
                            key={card.title}
                            delay={(idx + 1) * 0.15}
                            className="flex flex-col rounded-xl bg-[#141414] p-5 lg:h-full"
                        >
                            <div className="flex items-start justify-between">
                                <img
                                    src={card.icon}
                                    alt=""
                                    className="h-10 w-10 rounded sm:h-12 sm:w-12"
                                />
                                <span className="text-xs text-gray-500">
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
                            <button
                                type="button"
                                className="mt-5 inline-flex items-center gap-2 text-xs transition-colors hover:text-[#DEDBC8] sm:text-sm"
                                style={{
                                    color: 'rgba(225, 224, 204, 0.7)',
                                }}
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
