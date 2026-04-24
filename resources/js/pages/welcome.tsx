import { Head, usePage } from '@inertiajs/react';
import {
    AnimatedParagraph,
    FadeInView,
    WordsPullUpMultiStyle,
} from '@/components/Animations/words-pullup';
import Features from '@/components/landing/features';
import LandingFooter from '@/components/landing/footer';
import { Hero } from '@/components/landing/hero';
import Nav from '@/components/landing/nav';
import Pricing, { CTA } from '@/components/landing/pricing';

export default function Welcome() {
    const { auth } = usePage().props as unknown as { auth: { user: unknown } };

    const primaryHref = auth.user ? '/dashboard' : '/register';
    const primaryLabel = auth.user ? 'Open dashboard' : 'Start for free';

    return (
        <>
            <Head title="Ekklesia - Church management for African Congregations" />
            <div className="ekklesia-root min-h-screen bg-background text-foreground">
                <section className="h-screen p-4 md:p-6">
                    <div className="relative h-full w-full overflow-hidden rounded-2xl md:rounded-4xl">
                        <video
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="absolute inset-0 h-full w-full object-cover"
                            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_170732_8a9ccda6-5cff-4628-b164-059c500a2b41.mp4"
                        />
                        <div className="noise-overlay pointer-events-none absolute inset-0 opacity-[0.7] mix-blend-overlay" />
                        <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/30 via-transparent to-black/70" />
                        <Nav primaryHref={primaryHref} auth={auth} />
                        <Hero
                            primaryHref={primaryHref}
                            primaryLabel={primaryLabel}
                        />
                    </div>
                </section>

                <section
                    id={'about'}
                    className={'bg-background px-4 py-20 md:px-6 md:py-28'}
                >
                    <div
                        className={
                            'mx-auto max-w-6xl rounded-2xl bg-[#0D0D0D] p-8 text-center md:p-16'
                        }
                    >
                        <FadeInView>
                            <p className="font-serif! text-[10px] text-muted-foreground sm:text-xs md:text-sm">
                                Built for the African church
                            </p>
                        </FadeInView>

                        <WordsPullUpMultiStyle
                            className="mx-auto mt-6 max-w-3xl text-3xl leading-[0.95] sm:text-4xl sm:leading-[0.9] md:text-5xl lg:text-6xl xl:text-7xl"
                            segments={[
                                {
                                    text: 'We are Ekklesia,',
                                    className: 'font-almarai',
                                },
                                {
                                    text: 'built for the way African churches actually work.',
                                    className: 'font-serif',
                                },
                                {
                                    text: 'WhatsApp-native, Paystack-ready, and offline-first.',
                                    className: 'font-almarai',
                                },
                            ]}
                        />

                        <div className="mx-auto mt-10 flex max-w-3xl flex-wrap">
                            <AnimatedParagraph
                                className="w-full text-xs leading-relaxed wrap-break-word sm:text-sm md:text-base"
                                text="We learned that Planning Center was never designed for Oshodi or Kumasi. So we built Ekklesia — a platform where your pastor dashboard, tithe records, WhatsApp broadcasts, and attendance sheets live in one place, priced honestly for the continent."
                            />
                        </div>

                        <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-6 sm:grid-cols-3">
                            {[
                                { value: '200+', label: 'Churches' },
                                { value: '40K+', label: 'Members tracked' },
                                { value: '₦0', label: 'to get started' },
                            ].map((stat, i) => (
                                <FadeInView key={stat.label} delay={i * 0.1}>
                                    <div className="font-serif text-4xl font-bold sm:text-3xl">
                                        {stat.value}
                                    </div>
                                    <div className="mt-1 text-sm text-gray-500">
                                        {stat.label}
                                    </div>
                                </FadeInView>
                            ))}
                        </div>
                    </div>
                </section>
                <Features />
                <Pricing />
                <CTA primaryHref={primaryHref} primaryLabel={primaryLabel} />
                <LandingFooter
                    primaryHref={primaryHref}
                    primaryLabel={primaryLabel}
                />
            </div>
        </>
    );
}
