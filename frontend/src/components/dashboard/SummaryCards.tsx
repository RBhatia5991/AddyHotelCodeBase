import React from 'react';
import { BookOpen, IndianRupee, BedDouble, LogIn, LogOut, Wallet } from 'lucide-react';
import type { DashboardSummaryData } from '../../services/dashboardService';

interface SummaryCardsProps {
    summary: DashboardSummaryData | null;
    isLoading?: boolean;
}

const iconCircleStyle = (bg: string, color: string): React.CSSProperties => ({
    width: 40,
    height: 40,
    borderRadius: '50%',
    backgroundColor: bg,
    color,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
});

export const SummaryCards: React.FC<SummaryCardsProps> = ({ summary, isLoading = false }) => {
    const formatINR = (val: number | undefined) => `₹${Number(val || 0).toLocaleString('en-IN')}`;

    if (isLoading || !summary) {
        return (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
                {[1, 2, 3, 4].map(idx => (
                    <div key={idx} className="card" style={{ padding: 20, minHeight: 118 }}>
                        <div className="skeleton" style={{ height: 14, width: '42%', marginBottom: 14 }} />
                        <div className="skeleton" style={{ height: 28, width: '64%', marginBottom: 10 }} />
                        <div className="skeleton" style={{ height: 12, width: '50%' }} />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16 }}>
            {/* Card 1: Bookings & Revenue */}
            <div className="card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                    <div>
                        <span className="muted" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                            Bookings &amp; Revenue
                        </span>
                        <div className="serif" style={{ fontSize: '1.85rem', fontWeight: 600, color: 'var(--c-maroon)', marginTop: 4, lineHeight: 1.15 }}>
                            {formatINR(summary.totalRevenue)}
                        </div>
                        <div className="muted" style={{ fontSize: 12.5, marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <BookOpen size={13} />
                            <strong style={{ color: 'var(--c-text)' }}>{summary.totalBookings}</strong> bookings in period
                        </div>
                    </div>
                    <div style={iconCircleStyle('var(--c-maroon-soft)', 'var(--c-maroon)')}>
                        <IndianRupee size={19} />
                    </div>
                </div>
            </div>

            {/* Card 2: Payment Collections */}
            <div className="card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 8 }}>
                    <span className="muted" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                        Payment Collections
                    </span>
                    <div style={iconCircleStyle('var(--c-success-soft)', 'var(--c-success)')}>
                        <Wallet size={18} />
                    </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
                    <div>
                        <div style={{ fontSize: 11, color: 'var(--c-success)', fontWeight: 600, textTransform: 'uppercase' }}>Paid</div>
                        <div className="serif" style={{ fontSize: '1.45rem', fontWeight: 600, color: 'var(--c-success)' }}>
                            {formatINR(summary.paidAmount)}
                        </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 11, color: 'var(--c-warning)', fontWeight: 600, textTransform: 'uppercase' }}>Pending</div>
                        <div className="serif" style={{ fontSize: '1.45rem', fontWeight: 600, color: 'var(--c-warning)' }}>
                            {formatINR(summary.pendingAmount)}
                        </div>
                    </div>
                </div>
            </div>

            {/* Card 3: Room Inventory */}
            <div className="card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                    <div>
                        <span className="muted" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                            Room Inventory ({summary.totalRooms})
                        </span>
                        <div style={{ display: 'flex', gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--c-danger)' }} />
                                <strong style={{ fontSize: 13.5, color: 'var(--c-danger)' }}>{summary.occupiedRooms}</strong>
                                <span className="muted" style={{ fontSize: 11.5 }}>Occupied</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--c-success)' }} />
                                <strong style={{ fontSize: 13.5, color: 'var(--c-success)' }}>{summary.vacantRooms}</strong>
                                <span className="muted" style={{ fontSize: 11.5 }}>Vacant</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--c-slate)' }} />
                                <strong style={{ fontSize: 13.5, color: 'var(--c-slate)' }}>{summary.maintenanceRooms}</strong>
                                <span className="muted" style={{ fontSize: 11.5 }}>Maint.</span>
                            </div>
                        </div>
                    </div>
                    <div style={iconCircleStyle('var(--c-slate-soft)', 'var(--c-slate)')}>
                        <BedDouble size={19} />
                    </div>
                </div>
            </div>

            {/* Card 4: Today's Activity */}
            <div className="card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 8 }}>
                    <span className="muted" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                        Today&apos;s Activity
                    </span>
                    <div style={iconCircleStyle('var(--c-gold-soft)', 'var(--c-gold)')}>
                        <LogIn size={18} />
                    </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--c-success)' }}>
                            <LogIn size={15} />
                            <span className="serif" style={{ fontSize: '1.5rem', fontWeight: 600 }}>{summary.todayCheckIns}</span>
                        </div>
                        <div className="muted" style={{ fontSize: 11.5 }}>Check-ins</div>
                    </div>
                    <div style={{ width: 1, height: 32, backgroundColor: 'var(--c-border)' }} />
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--c-warning)' }}>
                            <LogOut size={15} />
                            <span className="serif" style={{ fontSize: '1.5rem', fontWeight: 600 }}>{summary.todayCheckOuts}</span>
                        </div>
                        <div className="muted" style={{ fontSize: 11.5 }}>Check-outs</div>
                    </div>
                </div>
            </div>
        </div>
    );
};
