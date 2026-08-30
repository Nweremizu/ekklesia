import { motion, useInView, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';

// ------------------------ Constants ------------------------
const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_CARD = [0.22, 1, 0.36, 1] as const;

// ------------------------  TYPES ---------------------------
type Segment = { text: string; className?: string };
type WordsPullUpProps = {
    text: string;
    className?: string;
    style?: CSSProperties;
    showDagger?: boolean;
    wordClassName?: string;
};

function WordsPullUp({
    text,
    className,
    style,
    showDagger = false,
    wordClassName,
}: WordsPullUpProps) {
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { once: true, margin: '-50px' });
    const words = text.split(' ');

    return (
        <div ref={ref} className={className} style={style}>
            <span className="inline-flex flex-wrap justify-center gap-x-[0.25em]">
                {words.map((word, i) => {
                    const isLast = i === words.length - 1;

                    return (
                        <motion.span
                            key={`${word}-${i}`}
                            initial={{ y: 20, opacity: 0 }}
                            animate={inView ? { y: 0, opacity: 1 } : {}}
                            transition={{
                                duration: 0.6,
                                delay: i * 0.08,
                                ease: EASE_OUT,
                            }}
                            className={`relative inline-block ${wordClassName ?? ''}`}
                        >
                            {word}
                            {isLast && showDagger && (
                                <span className="absolute top-[0.05em] -right-[0.45em] text-[0.28em]">
                                    †
                                </span>
                            )}
                        </motion.span>
                    );
                })}
            </span>
        </div>
    );
}
function WordsPullUpMultiStyle({
    segments,
    className,
}: {
    segments: Segment[];
    className?: string;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { once: true, margin: '-50px' });

    const flat = segments.flatMap((segment, segIdx) =>
        segment.text.split(' ').map((word, i) => ({
            word,
            className: segment.className,
            key: `${segIdx}-${i}-${word}`,
        })),
    );

    return (
        <div ref={ref} className={className}>
            <span className="inline-flex flex-wrap justify-center gap-x-[0.25em]">
                {flat.map((entry, idx) => (
                    <motion.span
                        key={entry.key}
                        initial={{ y: 20, opacity: 0 }}
                        animate={inView ? { y: 0, opacity: 1 } : {}}
                        transition={{
                            duration: 0.6,
                            delay: idx * 0.08,
                            ease: EASE_OUT,
                        }}
                        className={`inline-block ${entry.className ?? ''}`}
                    >
                        {entry.word}
                    </motion.span>
                ))}
            </span>
        </div>
    );
}

function AnimatedParagraph({
    text,
    className,
    color = '#DEDBC8',
}: {
    text: string;
    className?: string;
    color?: string;
}) {
    const ref = useRef<HTMLParagraphElement>(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ['start 0.8', 'end 0.2'],
    });

    const chars = text.split('');

    return (
        <p ref={ref} className={className} style={{ color }}>
            {chars.map((char, i) => (
                <AnimatedLetter
                    key={i}
                    char={char}
                    index={i}
                    total={chars.length}
                    progress={scrollYProgress}
                />
            ))}
        </p>
    );
}

function AnimatedLetter({
    char,
    index,
    total,
    progress,
}: {
    char: string;
    index: number;
    total: number;
    progress: ReturnType<typeof useScroll>['scrollYProgress'];
}) {
    const charProgress = index / total;
    const opacity = useTransform(
        progress,
        [Math.max(0, charProgress - 0.1), charProgress + 0.05],
        [0.2, 1],
    );

    return (
        <motion.span style={{ opacity }}>
            {char === ' ' ? '\u00A0' : char}
        </motion.span>
    );
}

function FadeInView({
    children,
    delay = 0,
    y = 20,
    className,
}: {
    children: ReactNode;
    delay?: number;
    y?: number;
    className?: string;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { once: true, margin: '-50px' });

    return (
        <motion.div
            ref={ref}
            initial={{ y, opacity: 0 }}
            animate={inView ? { y: 0, opacity: 1 } : {}}
            transition={{ duration: 0.8, delay, ease: EASE_OUT }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

function CardReveal({
    children,
    delay = 0,
    className,
}: {
    children: ReactNode;
    delay?: number;
    className?: string;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { once: true, margin: '-100px' });

    return (
        <motion.div
            ref={ref}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={inView ? { scale: 1, opacity: 1 } : {}}
            transition={{ duration: 0.7, delay, ease: EASE_CARD }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export {
    WordsPullUp,
    WordsPullUpMultiStyle,
    AnimatedParagraph,
    AnimatedLetter,
    FadeInView,
    CardReveal,
    EASE_OUT,
};
