import React from 'react';
import { Building2, Eye, MapPin } from 'lucide-react';
import type { PropertyBreakdownItem } from '../../services/dashboardService';

interface PropertiesBreakdownTableProps {
    breakdown: PropertyBreakdownItem[];
    onSelectProperty: (propertyId: string) => void;
    isLoading?: boolean;
}

export const PropertiesBreakdownTable: React.FC<PropertiesBreakdownTableProps> = ({
    breakdown,
    onSelectProperty,
    isLoading = false
}) => {
    const formatINR = (val: number | undefined) => `₹${Number(val || 0).toLocaleString('en-IN')}`;

    if (isLoading) {
        return (
            <div className="card" style={{ padding: 24 }}>
                <div className="skeleton" style={{ height: 22, width: '32%', marginBottom: 16 }} />
                <div className="skeleton" style={{ height: 140, width: '100%' }} />
            </div>
        );
    }

    if (breakdown.length === 0) {
        return null;
    }

    return (
        <div className="card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                    <h3 style={{ margin: '0 0 4px', fontSize: '1.25rem', color: 'var(--c-text)', display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{
                            width: 30, height: 30, borderRadius: '50%',
                            background: 'var(--c-maroon-soft)', color: 'var(--c-maroon)',
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            <Building2 size={15} />
                        </span>
                        Property-Wise Performance Breakdown
                    </h3>
                    <p className="muted" style={{ margin: 0, fontSize: 12.5 }}>
                        Room utilization, reservations, and payment collections across all managed properties.
                    </p>
                </div>
            </div>

            <div className="admin-table-wrap">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Property</th>
                            <th>Rooms Breakdown</th>
                            <th>Bookings</th>
                            <th>Paid Amount</th>
                            <th>Pending Amount</th>
                            <th>Total Revenue</th>
                            <th style={{ textAlign: 'right' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {breakdown.map((item) => (
                            <tr key={item.propertyId}>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <img
                                            src={item.coverImageUrl}
                                            alt={item.name}
                                            width={42}
                                            height={42}
                                            loading="lazy"
                                            style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                                            onError={(e) => {
                                                (e.target as HTMLElement).style.display = 'none';
                                            }}
                                        />
                                        <div>
                                            <div style={{ fontWeight: 600, color: 'var(--c-text)' }}>{item.name}</div>
                                            <div className="muted" style={{ fontSize: 11.5, display: 'flex', alignItems: 'center', gap: 4 }}>
                                                <MapPin size={11} /> {item.city} · {item.propertyType}
                                            </div>
                                        </div>
                                    </div>
                                </td>

                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                        <strong style={{ color: 'var(--c-text)' }}>{item.totalRooms} rms:</strong>
                                        <span className="badge badge-danger" title="Occupied Rooms">{item.occupiedRooms} occ</span>
                                        <span className="badge badge-success" title="Vacant Rooms">{item.vacantRooms} vac</span>
                                        <span className="badge badge-slate" title="Under Maintenance">{item.maintenanceRooms} maint</span>
                                    </div>
                                </td>

                                <td style={{ fontWeight: 600 }}>{item.bookingsCount} bookings</td>

                                <td style={{ fontWeight: 600, color: 'var(--c-success)' }}>
                                    {formatINR(item.paidAmount)}
                                </td>

                                <td style={{ fontWeight: 600, color: 'var(--c-warning)' }}>
                                    {formatINR(item.pendingAmount)}
                                </td>

                                <td style={{ fontWeight: 700, color: 'var(--c-maroon)' }}>
                                    {formatINR(item.totalRevenue)}
                                </td>

                                <td style={{ textAlign: 'right' }}>
                                    <button
                                        type="button"
                                        onClick={() => onSelectProperty(String(item.dbId))}
                                        className="btn-outline"
                                        style={{ padding: '6px 12px', fontSize: 12 }}
                                    >
                                        <Eye size={13} /> View details
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
