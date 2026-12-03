import React, { useState, useMemo } from 'react';

export interface ChartSlice {
    id: string;
    label: string;
    value: number;
    color: string;
    percentage: number;
    count?: number;
    formattedValue?: string;
}

interface ModernDonutChartProps {
    slices: ChartSlice[];
    totalLabel: string;
    totalValue: string | number;
    unitLabel?: string;
    isDonut?: boolean;
    height?: number;
    emptyText?: string;
}

export const ModernDonutChart: React.FC<ModernDonutChartProps> = ({
    slices,
    totalLabel,
    totalValue,
    unitLabel,
    isDonut = true,
    height = 240,
    emptyText = 'No data for this period'
}) => {
    const [hoveredId, setHoveredId] = useState<string | null>(null);

    // Filter valid positive slices
    const activeSlices = useMemo(() => slices.filter(s => s.value > 0), [slices]);
    const totalVal = useMemo(() => activeSlices.reduce((sum, s) => sum + s.value, 0), [activeSlices]);

    // SVG geometry constants (thinner, calmer donut ring)
    const size = 240;
    const cx = size / 2;
    const cy = size / 2;
    const outerR = 92;
    const innerR = isDonut ? 68 : 0;

    // Compute geometry for each slice
    const slicePaths = useMemo(() => {
        if (totalVal <= 0 || activeSlices.length === 0) return [];

        // If only 1 slice, render clean full ring/circle
        if (activeSlices.length === 1) {
            const s = activeSlices[0];
            return [{
                slice: s,
                isFull: true,
                midAngle: 0,
                explodeX: 0,
                explodeY: 0,
                path: ''
            }];
        }

        let currentAngle = -Math.PI / 2; // Start at 12 o'clock
        const gap = 0.025; // Clean separation between slices

        return activeSlices.map((slice) => {
            const sweep = (slice.value / totalVal) * (Math.PI * 2);
            const startAngle = currentAngle + gap / 2;
            const endAngle = currentAngle + sweep - gap / 2;
            const midAngle = currentAngle + sweep / 2;
            currentAngle += sweep;

            // Compute arc points
            const x1Outer = cx + outerR * Math.cos(startAngle);
            const y1Outer = cy + outerR * Math.sin(startAngle);
            const x2Outer = cx + outerR * Math.cos(endAngle);
            const y2Outer = cy + outerR * Math.sin(endAngle);

            const x1Inner = isDonut ? cx + innerR * Math.cos(startAngle) : cx;
            const y1Inner = isDonut ? cy + innerR * Math.sin(startAngle) : cy;
            const x2Inner = isDonut ? cx + innerR * Math.cos(endAngle) : cx;
            const y2Inner = isDonut ? cy + innerR * Math.sin(endAngle) : cy;

            const largeArc = sweep > Math.PI ? 1 : 0;

            const path = isDonut
                ? `M ${x1Inner} ${y1Inner} L ${x1Outer} ${y1Outer} A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2Outer} ${y2Outer} L ${x2Inner} ${y2Inner} A ${innerR} ${innerR} 0 ${largeArc} 0 ${x1Inner} ${y1Inner} Z`
                : `M ${cx} ${cy} L ${x1Outer} ${y1Outer} A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2Outer} ${y2Outer} Z`;

            const offsetDist = 5;
            const explodeX = Math.cos(midAngle) * offsetDist;
            const explodeY = Math.sin(midAngle) * offsetDist;

            return {
                slice,
                isFull: false,
                midAngle,
                explodeX,
                explodeY,
                path
            };
        });
    }, [activeSlices, totalVal, isDonut]);

    if (totalVal <= 0 || activeSlices.length === 0) {
        return (
            <div style={{
                height: `${height}px`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-secondary)'
            }}>
                <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--border-color)',
                    opacity: 0.35,
                    marginBottom: '10px'
                }} />
                <span style={{ fontSize: '13px', fontWeight: 600 }}>{emptyText}</span>
            </div>
        );
    }

    return (
        <div style={{ position: 'relative', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* SVG Donut / Pie Canvas */}
            <svg
                viewBox={`0 0 ${size} ${size}`}
                style={{
                    width: '100%',
                    maxWidth: '280px',
                    height: `${height}px`,
                    overflow: 'visible'
                }}
            >
                {/* Background Ring Track (subtle depth) */}
                {isDonut && (
                    <circle
                        cx={cx}
                        cy={cy}
                        r={(outerR + innerR) / 2}
                        fill="none"
                        stroke="var(--border-color)"
                        strokeWidth={outerR - innerR}
                        opacity="0.35"
                    />
                )}

                {/* Slices */}
                {slicePaths.map(({ slice, isFull, explodeX, explodeY, path }) => {
                    const isHovered = hoveredId === slice.id;
                    const transform = isHovered && !isFull
                        ? `translate(${explodeX}px, ${explodeY}px)`
                        : 'translate(0px, 0px)';

                    if (isFull) {
                        return (
                            <g
                                key={slice.id}
                                onMouseEnter={() => setHoveredId(slice.id)}
                                onMouseLeave={() => setHoveredId(null)}
                                style={{ cursor: 'pointer' }}
                            >
                                {isDonut ? (
                                    <circle
                                        cx={cx}
                                        cy={cy}
                                        r={(outerR + innerR) / 2}
                                        fill="none"
                                        stroke={slice.color}
                                        strokeWidth={outerR - innerR}
                                        style={{
                                            filter: isHovered ? 'brightness(1.08)' : 'none',
                                            transition: 'filter 0.2s ease'
                                        }}
                                    />
                                ) : (
                                    <circle
                                        cx={cx}
                                        cy={cy}
                                        r={outerR}
                                        fill={slice.color}
                                        style={{
                                            filter: isHovered ? 'brightness(1.08)' : 'none',
                                            transition: 'filter 0.2s ease'
                                        }}
                                    />
                                )}
                            </g>
                        );
                    }

                    return (
                        <path
                            key={slice.id}
                            d={path}
                            fill={slice.color}
                            stroke="var(--surface-color)"
                            strokeWidth="2"
                            onMouseEnter={() => setHoveredId(slice.id)}
                            onMouseLeave={() => setHoveredId(null)}
                            style={{
                                transform,
                                transformOrigin: `${cx}px ${cy}px`,
                                transition: 'all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)',
                                filter: isHovered
                                    ? `drop-shadow(0 6px 14px ${slice.color}66) brightness(1.08)`
                                    : 'drop-shadow(0 2px 4px rgba(0,0,0,0.06))',
                                cursor: 'pointer'
                            }}
                        />
                    );
                })}

                {/* Center Cutout & Metric Label (Donut mode) */}
                {isDonut && (
                    <g style={{ pointerEvents: 'none' }}>
                        {/* Center surface badge */}
                        <circle
                            cx={cx}
                            cy={cy}
                            r={innerR - 3}
                            fill="var(--surface-color)"
                            stroke="var(--border-color)"
                            strokeWidth="1"
                            style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.04))' }}
                        />

                        {/* Bold Total Value */}
                        <text
                            x={cx}
                            y={cy - 4}
                            textAnchor="middle"
                            dominantBaseline="central"
                            style={{
                                fontSize: String(totalValue).length > 8 ? '17px' : '21px',
                                fontWeight: 800,
                                fill: 'var(--text-primary)',
                                fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
                                letterSpacing: '-0.3px'
                            }}
                        >
                            {totalValue}
                        </text>

                        {/* Subtitle / Unit */}
                        <text
                            x={cx}
                            y={cy + 15}
                            textAnchor="middle"
                            dominantBaseline="central"
                            style={{
                                fontSize: '9px',
                                fontWeight: 700,
                                fill: 'var(--text-secondary)',
                                letterSpacing: '0.6px',
                                textTransform: 'uppercase',
                                fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
                            }}
                        >
                            {unitLabel || totalLabel}
                        </text>
                    </g>
                )}
            </svg>

            {/* Clean, Modern KPI Cards Below */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: `repeat(auto-fit, minmax(${slices.length > 2 ? '110px' : '150px'}, 1fr))`,
                gap: '8px',
                width: '100%',
                marginTop: '10px'
            }}>
                {slices.map((slice) => {
                    const isHovered = hoveredId === slice.id;
                    return (
                        <div
                            key={slice.id}
                            onMouseEnter={() => setHoveredId(slice.id)}
                            onMouseLeave={() => setHoveredId(null)}
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                padding: '9px 12px',
                                borderRadius: '10px',
                                backgroundColor: isHovered ? 'rgba(0,0,0,0.035)' : 'var(--background-color)',
                                border: `1.5px solid ${isHovered ? slice.color : 'var(--border-color)'}`,
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                transform: isHovered ? 'translateY(-2px)' : 'none',
                                boxShadow: isHovered ? `0 4px 14px ${slice.color}26` : 'none'
                            }}
                        >
                            {/* Title & Percentage Badge */}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <span style={{
                                        width: '8px',
                                        height: '8px',
                                        borderRadius: '50%',
                                        backgroundColor: slice.color,
                                        boxShadow: `0 0 6px ${slice.color}88`
                                    }} />
                                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                                        {slice.label}
                                    </span>
                                </div>
                                <span style={{
                                    fontSize: '11px',
                                    fontWeight: 800,
                                    color: slice.color,
                                    backgroundColor: `${slice.color}15`,
                                    padding: '1px 6px',
                                    borderRadius: '5px'
                                }}>
                                    {slice.percentage}%
                                </span>
                            </div>

                            {/* Amount & Count */}
                            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: '4px' }}>
                                <span style={{ fontSize: '13.5px', fontWeight: 800, color: 'var(--text-primary)' }}>
                                    {slice.formattedValue || slice.value}
                                </span>
                                {slice.count !== undefined && (
                                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                                        {slice.count} {slice.count === 1 ? 'item' : 'items'}
                                    </span>
                                )}
                            </div>

                            {/* Mini progress bar */}
                            <div style={{
                                width: '100%',
                                height: '3.5px',
                                borderRadius: '2px',
                                backgroundColor: 'var(--border-color)',
                                marginTop: '6px',
                                overflow: 'hidden'
                            }}>
                                <div style={{
                                    width: `${Math.min(100, slice.percentage)}%`,
                                    height: '100%',
                                    backgroundColor: slice.color,
                                    borderRadius: '2px',
                                    transition: 'width 0.3s ease'
                                }} />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
