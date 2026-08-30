const PALETTE = [
    '#8B4A3C',
    '#B5502E',
    '#5B3A29',
    '#C68A46',
    '#9C5A2E',
    '#DEDBC8',
];

function gothicArchPath(
    x0: number,
    width: number,
    bottom: number,
    springY: number,
) {
    const radius = width * 1.35;
    const half = width / 2;
    const apexY = springY - Math.sqrt(radius * radius - half * half);
    const apexX = x0 + half;

    return `M ${x0} ${bottom} L ${x0} ${springY} A ${radius} ${radius} 0 0 1 ${apexX} ${apexY} A ${radius} ${radius} 0 0 1 ${x0 + width} ${springY} L ${x0 + width} ${bottom} Z`;
}

type ArchWindowsProps = {
    className?: string;
    count?: number;
};

/**
 * Decorative row of stained-glass gothic windows, drawn as SVG rather than
 * sourced imagery — a controllable stand-in for real church photography.
 */
export function ArchWindows({ className, count = 6 }: ArchWindowsProps) {
    const viewW = 1400;
    const viewH = 900;
    const gap = viewW * 0.015;
    const archW = (viewW - gap * (count - 1)) / count;
    const bottom = viewH * 1.05;
    const springY = viewH * 0.62;

    const arches = Array.from({ length: count }, (_, i) => {
        const x0 = i * (archW + gap);

        return {
            id: i,
            d: gothicArchPath(x0, archW, bottom, springY),
            color: PALETTE[i % PALETTE.length],
        };
    });

    return (
        <svg
            className={className}
            viewBox={`0 0 ${viewW} ${viewH}`}
            preserveAspectRatio="xMidYMax slice"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
        >
            <defs>
                <radialGradient id="arch-glow" cx="50%" cy="0%" r="75%">
                    <stop offset="0%" stopColor="#C68A46" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#C68A46" stopOpacity="0" />
                </radialGradient>
                {arches.map((arch) => (
                    <linearGradient
                        key={arch.id}
                        id={`arch-fill-${arch.id}`}
                        x1="0%"
                        y1="0%"
                        x2="0%"
                        y2="100%"
                    >
                        <stop
                            offset="0%"
                            stopColor={arch.color}
                            stopOpacity="0.85"
                        />
                        <stop
                            offset="100%"
                            stopColor={arch.color}
                            stopOpacity="0.35"
                        />
                    </linearGradient>
                ))}
            </defs>

            <rect width={viewW} height={viewH} fill="#18120C" />
            <ellipse
                cx={viewW / 2}
                cy={viewH * 0.15}
                rx={viewW * 0.6}
                ry={viewH * 0.4}
                fill="url(#arch-glow)"
            />

            {arches.map((arch) => (
                <g key={arch.id}>
                    <path
                        d={arch.d}
                        fill={`url(#arch-fill-${arch.id})`}
                        stroke="#DEDBC8"
                        strokeOpacity="0.25"
                        strokeWidth={3}
                    />
                </g>
            ))}
        </svg>
    );
}
