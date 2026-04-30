import React, { useId, useMemo } from 'react';
import { Area, AreaChart, Line, LineChart, XAxis, YAxis } from 'recharts';
import { ChartContainer } from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';

export interface SparklineProps {
    series: number[];
    direction: 'up' | 'down';
}

export function Sparkline({ series, direction }: SparklineProps) {
    const gradientId = useId().replace(/:/g, '');
    const trendColor = direction === 'up' ? 'var(--chart-1)' : 'var(--chart-2)';

    const chartData = useMemo(
        () => series.map((value, index) => ({ index, value })),
        [series],
    );

    const hasSignal =
        chartData.length > 0 && chartData.some((point) => point.value !== 0);

    const chartConfig = useMemo<ChartConfig>(
        () => ({
            trend: {
                label: 'Trend',
                color: trendColor,
            },
        }),
        [trendColor],
    );

    if (!hasSignal) {
        return (
            <ChartContainer
                config={chartConfig}
                initialDimension={{ width: 92, height: 40 }}
                className="aspect-auto h-10 w-23 shrink-0"
            >
                <LineChart
                    data={[
                        { index: 0, value: 0.5 },
                        { index: 1, value: 0.5 },
                    ]}
                >
                    <XAxis dataKey="index" hide />
                    <YAxis hide domain={[0, 1]} />
                    <Line
                        dataKey="value"
                        type="linear"
                        stroke="var(--border)"
                        strokeWidth={1.5}
                        strokeDasharray="3 3"
                        dot={false}
                        isAnimationActive={false}
                    />
                </LineChart>
            </ChartContainer>
        );
    }

    return (
        <ChartContainer
            config={chartConfig}
            initialDimension={{ width: 92, height: 40 }}
            className="aspect-auto h-10 w-23 shrink-0"
        >
            <AreaChart
                data={chartData}
                margin={{ top: 2, right: 2, left: 2, bottom: 2 }}
            >
                <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop
                            offset="0%"
                            stopColor={trendColor}
                            stopOpacity={0.18}
                        />
                        <stop
                            offset="100%"
                            stopColor={trendColor}
                            stopOpacity={0}
                        />
                    </linearGradient>
                </defs>

                <XAxis dataKey="index" hide />
                <YAxis
                    hide
                    domain={([dataMin, dataMax]) => {
                        if (dataMin === dataMax) {
                            return [dataMin - 1, dataMax + 1];
                        }

                        return [dataMin, dataMax];
                    }}
                />

                <Area
                    type="monotone"
                    dataKey="value"
                    stroke="none"
                    fill={`url(#${gradientId})`}
                    isAnimationActive={false}
                />

                <Line
                    type="monotone"
                    dataKey="value"
                    stroke={trendColor}
                    strokeWidth={1.5}
                    dot={false}
                    activeDot={false}
                />
            </AreaChart>
        </ChartContainer>
    );
}

export default Sparkline;
