import { ArrowRight02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { useRef } from 'react';

type FooterProps = {
    primaryHref: string;
    primaryLabel: string;
};

const productLinks = [
    { label: 'Features', href: '#features' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Our story', href: '#about' },
    { label: 'Start free trial', href: '#pricing' },
];

const companyLinks = [
    { label: 'Contact', href: 'mailto:hello@ekklesia.app' },
    { label: 'Book a walkthrough', href: '#cta' },
    { label: 'Church partnerships', href: 'mailto:hello@ekklesia.app' },
    { label: 'Support', href: 'mailto:support@ekklesia.app' },
];

const legalLinks = [
    { label: 'Privacy', href: '/privacy' },
    { label: 'Terms', href: '/terms' },
    { label: 'Security', href: '#' },
    { label: 'Status', href: '#' },
];

export default function LandingFooter({
    primaryHref,
    primaryLabel,
}: FooterProps) {
    const sectionRef = useRef<HTMLElement>(null);
    const inView = useInView(sectionRef, { once: true, margin: '-120px' });
    const reducedMotion = useReducedMotion();

    const enterY = reducedMotion ? 0 : 20;
    const duration = reducedMotion ? 0 : 0.8;

    return (
        <footer
            ref={sectionRef}
            id="footer"
            className="dark relative w-full overflow-hidden border-t border-foreground/10 bg-surface-base text-foreground"
        >
            <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.1]" />

            <motion.div
                aria-hidden
                className="pointer-events-none absolute top-0 left-0 h-px w-[42vw] bg-landing-accent/60"
                initial={{ x: '-12vw', opacity: 0 }}
                animate={
                    inView
                        ? {
                              x: ['-12vw', '18vw', '-12vw'],
                              opacity: [0, 0.45, 0],
                          }
                        : {}
                }
                transition={
                    reducedMotion
                        ? { duration: 0 }
                        : { duration: 8, repeat: Infinity, ease: 'easeInOut' }
                }
            />

            <div className="relative w-full px-4 py-16 md:px-6 md:py-24">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
                    <motion.div
                        className="lg:col-span-8"
                        initial={{ opacity: 0, y: enterY }}
                        animate={inView ? { opacity: 1, y: 0 } : {}}
                        transition={{ duration, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <p className="text-[11px] tracking-[0.12em] text-landing-accent/80 uppercase">
                            Built for African congregations
                        </p>
                        <h3 className="mt-4 max-w-[20ch] text-4xl leading-[0.9] font-medium tracking-tight text-landing-accent sm:text-5xl md:text-6xl xl:text-7xl">
                            Keep your church administration calm, accurate, and
                            connected.
                        </h3>
                    </motion.div>

                    <motion.div
                        className="lg:col-span-4"
                        initial={{ opacity: 0, y: enterY }}
                        animate={inView ? { opacity: 1, y: 0 } : {}}
                        transition={{
                            duration,
                            delay: reducedMotion ? 0 : 0.12,
                            ease: [0.16, 1, 0.3, 1],
                        }}
                    >
                        <p className="max-w-[58ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
                            Ekklesia helps your team track people, attendance,
                            and giving in one place with pricing that stays
                            predictable month after month.
                        </p>

                        <div
                            id="cta"
                            className="mt-7 flex flex-col items-start gap-3 sm:flex-row sm:items-center"
                        >
                            <Link
                                href={primaryHref}
                                className="group inline-flex items-center gap-2 rounded-full bg-landing-warm py-1 pr-1 pl-5 text-sm font-semibold text-landing-warm-foreground transition-all hover:gap-3 hover:opacity-95 focus-visible:ring-2 focus-visible:ring-landing-warm/70 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base focus-visible:outline-none active:scale-[0.98] sm:text-base"
                            >
                                <span>{primaryLabel}</span>
                                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-base text-landing-warm transition-transform group-hover:scale-110 sm:h-10 sm:w-10">
                                    <HugeiconsIcon
                                        icon={ArrowRight02Icon}
                                        className="h-4 w-4 -rotate-45 transition-transform duration-300 group-hover:rotate-0"
                                    />
                                </span>
                            </Link>

                            <a
                                href="mailto:hello@ekklesia.app"
                                className="inline-flex items-center rounded-full border border-landing-accent/35 px-5 py-2.5 text-sm font-medium text-landing-accent transition-colors hover:bg-landing-accent/10 focus-visible:ring-2 focus-visible:ring-landing-accent/50 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base focus-visible:outline-none active:scale-[0.98] sm:text-base"
                            >
                                Talk to our team
                            </a>
                        </div>

                        <p className="mt-4 text-xs text-muted-foreground sm:text-sm">
                            Used by 200+ churches across Nigeria, Ghana, and
                            Kenya.
                        </p>
                    </motion.div>
                </div>

                <motion.div
                    initial={{ opacity: 0, scaleX: reducedMotion ? 1 : 0.96 }}
                    animate={inView ? { opacity: 1, scaleX: 1 } : {}}
                    transition={{
                        duration,
                        delay: reducedMotion ? 0 : 0.2,
                        ease: [0.16, 1, 0.3, 1],
                    }}
                    className="mt-10 origin-left border-t border-foreground/10"
                />

                <div className="mt-8 grid grid-cols-2 gap-8 text-sm md:grid-cols-6 md:gap-6">
                    <div className="md:col-span-2">
                        <p className="text-xs font-medium tracking-wide text-landing-accent uppercase">
                            Product
                        </p>
                        <ul className="mt-3 space-y-2.5">
                            {productLinks.map((link) => (
                                <li key={link.label}>
                                    <a
                                        href={link.href}
                                        className="text-muted-foreground transition-colors hover:text-landing-accent"
                                    >
                                        {link.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="md:col-span-2">
                        <p className="text-xs font-medium tracking-wide text-landing-accent uppercase">
                            Company
                        </p>
                        <ul className="mt-3 space-y-2.5">
                            {companyLinks.map((link) => (
                                <li key={link.label}>
                                    <a
                                        href={link.href}
                                        className="text-muted-foreground transition-colors hover:text-landing-accent"
                                    >
                                        {link.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="col-span-2 md:col-span-2">
                        <p className="text-xs font-medium tracking-wide text-landing-accent uppercase">
                            Legal
                        </p>
                        <ul className="mt-3 space-y-2.5">
                            {legalLinks.map((link) => (
                                <li key={link.label}>
                                    {link.href.startsWith('/') ? (
                                        <Link
                                            href={link.href}
                                            className="text-muted-foreground transition-colors hover:text-landing-accent"
                                        >
                                            {link.label}
                                        </Link>
                                    ) : (
                                        <a
                                            href={link.href}
                                            className="text-muted-foreground transition-colors hover:text-landing-accent"
                                        >
                                            {link.label}
                                        </a>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="mt-10 flex flex-col gap-2 border-t border-foreground/10 pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                    <p>Ekklesia © 2026. Built for local church teams.</p>
                    <p>WhatsApp-first communication. African payment rails.</p>
                </div>
            </div>
        </footer>
    );
}
