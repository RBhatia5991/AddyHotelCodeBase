import React, { useState, useMemo } from 'react';
import { CreditCard, Calendar, Layers, CircleDot, AlertTriangle } from 'lucide-react';
import type { PaymentStatusChartData } from '../../services/dashboardService';
import { ModernDonutChart, type ChartSlice } from './ModernDonutChart';

interface PaymentStatusPieProps {
    data: PaymentStatusChartData | null;
    isLoading?: boolean;
}

export const PaymentStatusPie: React.FC<PaymentStatusPieProps> = ({ data, isLoading = false }) => {
    const [isDonut, setIsDonut] = useState(true);

    const formatINR = (val: number | undefined) => `₹${Number(val || 0).toLocaleString('en-IN')}`;

    const slices: ChartSlice[] = useMemo(() => {
        if (!data || !data.distribution) return [];

        const colorMap: Record<string, string> = {
            'Paid': '#3F7D58',
            'Pending': '#B7791F'
        };

        return data.distribution.map(d => {
            const color = colorMap[d.status] || d.color || '#3b82f6';
            return {
                id: d.status.toLowerCase(),
                label: d.status,
                value: d.amount,
                color,
                percentage: d.percentage,
                formattedValue: formatINR(d.amount),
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
                            backgroundColor: 'var(--c-success-soft)',
                            color: 'var(--c-success)'
                        }}>
                            <CreditCard size={15} />
                        </span>
                        Payment Collection Status
                    </h3>
                    <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
                        Paid vs Pending collections (by check-in date)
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
                                color: isDonut ? '#10b981' : 'var(--text-secondary)',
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
                                color: !isDonut ? '#10b981' : 'var(--text-secondary)',
                                boxShadow: !isDonut ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
                                fontSize: '11px',
                                fontWeight: !isDonut ? 700 : 500,
                                cursor: 'pointer'
                            }}
                        >
                            <Layers size={12} /> Pie
                        </button>
                    </div>

                    <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '11px',
                        fontWeight: 600,
                        padding: '3px 8px',
                        borderRadius: '12px',
                        backgroundColor: 'rgba(16, 185, 129, 0.08)',
                        color: '#059669'
                    }}>
                        <Calendar size={11} /> By Check-in Date
                    </span>
                </div>
            </div>

            {/* Visualization */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {isLoading ? (
                    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '13px' }}>
                        Loading payment metrics...
                    </div>
                ) : (
                    <ModernDonutChart
                        slices={slices}
                        totalValue={formatINR(data?.totalAmount)}
                        unitLabel="COLLECTIONS"
                        totalLabel="Total Amount"
                        isDonut={isDonut}
                        height={240}
                        emptyText="No reservation collections recorded in selected period"
                    />
                )}
            </div>

            {/* Excluded Cancelled Bookings Notice */}
            {data && data.cancelled && data.cancelled.count > 0 && (
                <div style={{
                    marginTop: '12px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(239, 68, 68, 0.06)',
                    border: '1px solid rgba(239, 68, 68, 0.18)',
                    fontSize: '11.5px',
                    color: '#b91c1c',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <AlertTriangle size={13} />
                        Excluded from revenue: <strong>{data.cancelled.count}</strong> cancelled booking(s)
                    </span>
                    <strong style={{ fontSize: '12px' }}>{formatINR(data.cancelled.amount)}</strong>
                </div>
            )}
        </div>
    );
};
