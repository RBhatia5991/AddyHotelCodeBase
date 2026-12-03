import React, { useState, useMemo } from 'react';
import { BedDouble, Info, Layers, CircleDot } from 'lucide-react';
import type { RoomStatusChartData } from '../../services/dashboardService';
import { ModernDonutChart, type ChartSlice } from './ModernDonutChart';

interface RoomStatusPieProps {
    data: RoomStatusChartData | null;
    isLoading?: boolean;
}

export const RoomStatusPie: React.FC<RoomStatusPieProps> = ({ data, isLoading = false }) => {
    const [isDonut, setIsDonut] = useState(true);

    const slices: ChartSlice[] = useMemo(() => {
        if (!data || !data.distribution) return [];

        const colorMap: Record<string, string> = {
            'Occupied': '#B4483F',
            'Vacant': '#3F7D58',
            'Under Maintenance': '#64748B'
        };

        return data.distribution.map(d => {
            const color = colorMap[d.status] || d.color || '#3b82f6';
            const unit = data.totalUnit || 'units';
            return {
                id: d.status.toLowerCase().replace(/\s+/g, '-'),
                label: d.status,
                value: d.count,
                color,
                percentage: d.percentage,
                formattedValue: `${d.count.toLocaleString('en-IN')} ${unit}`,
                count: d.count
            };
        });
    }, [data]);

    return (
        <div className="card" style={{
            padding: '22px',
            borderRadius: '14px',
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            boxShadow: '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
            border: '1px solid var(--border-color)',
            position: 'relative'
        }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                    <h3 style={{ margin: '0 0 3px', fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '30px',
                            height: '30px',
                            borderRadius: '50%',
                            backgroundColor: 'var(--c-maroon-soft)',
                            color: 'var(--c-maroon)'
                        }}>
                            <BedDouble size={15} />
                        </span>
                        Room Status Distribution
                    </h3>
                    <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
                        {data?.note || 'Calculated based on room-nights across the selected period.'}
                    </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {/* Mode Toggle: Donut vs Pie */}
                    <div style={{
                        display: 'inline-flex',
                        padding: '2px',
                        borderRadius: '6px',
                        backgroundColor: 'var(--background-color)',
                        border: '1px solid var(--border-color)'
                    }}>
                        <button
                            type="button"
                            onClick={() => setIsDonut(true)}
                            title="Donut View"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '3px',
                                padding: '3px 8px',
                                borderRadius: '4px',
                                border: 'none',
                                backgroundColor: isDonut ? 'var(--surface-color)' : 'transparent',
                                color: isDonut ? 'var(--primary-color)' : 'var(--text-secondary)',
                                boxShadow: isDonut ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
                                fontSize: '11px',
                                fontWeight: isDonut ? 700 : 500,
                                cursor: 'pointer'
                            }}
                        >
                            <CircleDot size={12} /> Donut
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsDonut(false)}
                            title="Solid Pie View"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '3px',
                                padding: '3px 8px',
                                borderRadius: '4px',
                                border: 'none',
                                backgroundColor: !isDonut ? 'var(--surface-color)' : 'transparent',
                                color: !isDonut ? 'var(--primary-color)' : 'var(--text-secondary)',
                                boxShadow: !isDonut ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
                                fontSize: '11px',
                                fontWeight: !isDonut ? 700 : 500,
                                cursor: 'pointer'
                            }}
                        >
                            <Layers size={12} /> Pie
                        </button>
                    </div>

                    {!data?.isToday && (
                        <span 
                            title="Room-night equals 1 room reserved for 1 night. Aggregated across all rooms and calendar days in selected period."
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '11px',
                                fontWeight: 600,
                                padding: '3px 8px',
                                borderRadius: '12px',
                                backgroundColor: 'rgba(37, 99, 235, 0.08)',
                                color: '#2563eb',
                                cursor: 'help'
                            }}
                        >
                            <Info size={11} /> Room-nights basis
                        </span>
                    )}
                </div>
            </div>

            {/* Visualization */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {isLoading ? (
                    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '13px' }}>
                        Loading room status metrics...
                    </div>
                ) : (
                    <ModernDonutChart
                        slices={slices}
                        totalValue={data?.totalCount ? data.totalCount.toLocaleString('en-IN') : '0'}
                        unitLabel={data?.isToday ? 'ROOMS' : 'ROOM-NIGHTS'}
                        totalLabel="Total Room-Nights"
                        isDonut={isDonut}
                        height={240}
                        emptyText="No rooms or room-nights in selected period"
                    />
                )}
            </div>
        </div>
    );
};
