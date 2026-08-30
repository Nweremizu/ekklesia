import { ArrowRight02Icon, ChurchIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import { EASE_OUT, WordsPullUp } from '@/components/Animations/words-pullup';

type HeroProps = {
    primaryHref: string;
    primaryLabel: string;
};

export function Hero({ primaryHref, primaryLabel }: HeroProps) {
    return (
        <div
            className={
                'absolute inset-x-0 bottom-0 z-10 px-6 pb-8 md:px-10 md:pb-12'
            }
        >
            <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12 lg:gap-8">
                <div className="lg:col-span-8">
                    <motion.div
                        initial={{ y: 16, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{
                            duration: 0.7,
                            delay: 0.2,
                            ease: EASE_OUT,
                        }}
                        className="mb-3 inline-flex items-center gap-2 rounded-full border border-landing-accent/25 bg-black/20 px-3 py-1 text-[10px] text-landing-accent backdrop-blur-sm sm:text-xs"
                    >
                        <HugeiconsIcon
                            icon={ChurchIcon}
                            className="h-3.5 w-3.5"
                        />
                        <span>Church management, built for the continent</span>
                    </motion.div>
                    <h1 className="text-3xl text-[22vw] leading-[0.85] font-medium tracking-tighter sm:text-[20vw] md:text-[18vw] lg:text-[16vw] xl:text-[15vw] 2xl:text-[16vw]">
                        <WordsPullUp text="Ekklesia" showDagger />
                    </h1>
                </div>

                <div className="flex flex-col gap-4 lg:col-span-4 lg:pb-6">
                    <motion.p
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{
                            duration: 0.8,
                            delay: 0.5,
                            ease: EASE_OUT,
                        }}
                        className="text-xs leading-[1.2] text-muted-foreground sm:text-sm md:text-base"
                    >
                        Ekklesia is a church management platform built for
                        African congregations — connecting members, finances,
                        attendance, and communication in one place, without the
                        foreign pricing or complexity.
                    </motion.p>
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{
                            duration: 0.8,
                            delay: 0.7,
                            ease: EASE_OUT,
                        }}
                    >
                        <Link
                            href={primaryHref}
                            className="group inline-flex items-center gap-2 rounded-full bg-foreground py-1 pr-1 pl-5 text-sm font-medium text-background transition-all hover:gap-3 sm:text-base"
                        >
                            <span>{primaryLabel}</span>
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-background transition-transform group-hover:scale-110 sm:h-10 sm:w-10">
                                <HugeiconsIcon
                                    icon={ArrowRight02Icon}
                                    className={
                                        'h-4 w-4 text-foreground transition-transform duration-300 group-hover:-rotate-45'
                                    }
                                />
                            </span>
                        </Link>
                    </motion.div>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.8, delay: 0.9 }}
                        className="mt-2 text-[10px] text-muted-foreground sm:text-xs"
                    >
                        Used by 200+ churches across Nigeria, Ghana &amp; Kenya
                    </motion.p>
                </div>
            </div>
        </div>
    );
}
