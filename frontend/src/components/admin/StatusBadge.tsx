import React from 'react';
import type { RoomStatus, PaymentStatus, BookingStatus } from '../../types/admin';

interface StatusBadgeProps {
    status: RoomStatus | PaymentStatus | BookingStatus | 'active' | 'disabled' | string;
    type?: 'room' | 'payment' | 'booking' | 'user';
    size?: 'sm' | 'md' | 'lg';
    detail?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, type = 'room', size = 'md', detail }) => {
    const s = String(status).toLowerCase();

    let bg = 'var(--c-slate-soft)';
    let color = 'var(--c-slate)';
    let label = status;

    if (type === 'room') {
        switch (s) {
            case 'available':
                bg = 'var(--c-success-soft)';
                color = 'var(--c-success)';
                label = 'Available';
                break;
            case 'occupied':
                bg = 'var(--c-danger-soft)';
                color = 'var(--c-danger)';
                label = 'Occupied';
                break;
            case 'maintenance':
                bg = 'var(--c-slate-soft)';
                color = 'var(--c-slate)';
                label = 'Maintenance';
                break;
            case 'cleaning':
                bg = 'var(--c-warning-soft)';
                color = 'var(--c-warning)';
                label = 'Cleaning';
                break;
            case 'blocked':
            default:
                bg = 'var(--c-slate-soft)';
                color = 'var(--c-slate)';
                label = 'Blocked';
                break;
        }
    } else if (type === 'payment') {
        if (s === 'paid') {
            bg = 'var(--c-success-soft)';
            color = 'var(--c-success)';
            label = 'Paid';
        } else {
            bg = 'var(--c-warning-soft)';
            color = 'var(--c-warning)';
            label = 'Pending';
        }
    } else if (type === 'booking') {
        switch (s) {
            case 'confirmed':
                bg = 'var(--c-gold-soft)';
                color = 'var(--c-warning)';
                label = 'Confirmed';
                break;
            case 'checked-in':
                bg = 'var(--c-success-soft)';
                color = 'var(--c-success)';
                label = 'Checked-in';
                break;
            case 'checked-out':
                bg = 'var(--c-slate-soft)';
                color = 'var(--c-slate)';
                label = 'Checked-out';
                break;
            case 'cancelled':
                bg = 'var(--c-danger-soft)';
                color = 'var(--c-danger)';
                label = 'Cancelled';
                break;
        }
    } else if (type === 'user') {
        if (s === 'active') {
            bg = 'var(--c-success-soft)';
            color = 'var(--c-success)';
            label = 'Active';
        } else {
            bg = 'var(--c-slate-soft)';
            color = 'var(--c-slate)';
            label = 'Disabled';
        }
    }

    const padding = size === 'sm' ? '2px 8px' : size === 'lg' ? '6px 14px' : '4px 10px';
    const fontSize = size === 'sm' ? '11px' : size === 'lg' ? '13px' : '11.5px';

    return (
        <span
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                backgroundColor: bg,
                color,
                padding,
                borderRadius: 'var(--radius-pill)',
                fontSize,
                fontWeight: 600,
                lineHeight: 1.2,
                textTransform: 'capitalize'
            }}
        >
            <span
                style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    backgroundColor: color,
                    flexShrink: 0
                }}
            />
            <span>{label}</span>
            {detail && <span style={{ opacity: 0.85, fontSize: '0.9em', fontWeight: 500 }}>({detail})</span>}
        </span>
    );
};
