import React from 'react';
import { 
    Search, Clock, Eye, Check, ChevronLeft, ChevronRight,
    AlertCircle, FileSpreadsheet
} from 'lucide-react';
import type { CurrentAdminUser, Property } from '../../types/admin';
import { StatusBadge } from '../admin/StatusBadge';

interface BookingsTableProps {
    bookings: any[];
    totalBookings: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
    searchQuery: string;
    onSearchChange: (search: string) => void;
    paymentStatusFilter: string;
    onPaymentStatusFilterChange: (status: string) => void;
    bookingStatusFilter: string;
    onBookingStatusFilterChange: (status: string) => void;
    propertyFilter: string;
    onPropertyFilterChange: (prop: string) => void;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    onSortChange: (field: string) => void;
    onExportCsv: () => void;
    onViewBooking: (booking: any) => void;
    onMarkPaymentDone: (booking: any) => void;
    currentAdmin: CurrentAdminUser;
    properties: Property[];
    isExporting?: boolean;
    isLoading?: boolean;
}

export const BookingsTable: React.FC<BookingsTableProps> = ({
    bookings,
    totalBookings,
    currentPage,
    totalPages,
    pageSize,
    onPageChange,
    onPageSizeChange,
    searchQuery,
    onSearchChange,
    paymentStatusFilter,
    onPaymentStatusFilterChange,
    bookingStatusFilter,
    onBookingStatusFilterChange,
    propertyFilter,
    onPropertyFilterChange,
    sortBy,
    sortOrder,
    onSortChange,
    onExportCsv,
    onViewBooking,
    onMarkPaymentDone,
    currentAdmin,
    properties,
    isExporting = false,
    isLoading = false
}) => {
    const isSuperAdmin = currentAdmin.role === 'super_admin';
    const canManageBookings = isSuperAdmin || currentAdmin.permissions.includes('manage_bookings');

    const formatINR = (val: number | undefined) => `₹${Number(val || 0).toLocaleString('en-IN')}`;

    const handleSort = (field: string) => {
        onSortChange(field);
    };

    return (
        <div className="card" style={{ padding: '22px', borderRadius: '12px' }}>
            {/* Table Header: Title & Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '18px' }}>
                <div>
                    <h3 style={{ margin: '0 0 4px', fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)' }}>
                        Detailed Reservation Records
                    </h3>
                    <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                        Showing {bookings.length} of {totalBookings} reservation(s) matching your filters.
                    </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    {/* 1-Click Quick Filter: Pending Payments */}
                    <button
                        type="button"
                        onClick={() => {
                            if (paymentStatusFilter === 'pending') {
                                onPaymentStatusFilterChange('all');
                            } else {
                                onPaymentStatusFilterChange('pending');
                            }
                        }}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '7px 12px',
                            borderRadius: '6px',
                            border: `1.5px solid ${paymentStatusFilter === 'pending' ? '#d97706' : 'var(--border-color)'}`,
                            backgroundColor: paymentStatusFilter === 'pending' ? 'rgba(245, 158, 11, 0.12)' : 'var(--surface-color)',
                            color: paymentStatusFilter === 'pending' ? '#b45309' : 'var(--text-primary)',
                            fontSize: '12.5px',
                            fontWeight: 600,
                            cursor: 'pointer'
                        }}
                    >
                        <Clock size={14} style={{ color: '#d97706' }} />
                        <span>Pending Payments Only</span>
                    </button>

                    {/* CSV / Excel Export Button */}
                    <button
                        type="button"
                        onClick={onExportCsv}
                        disabled={isExporting}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '7px 14px',
                            borderRadius: '6px',
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'var(--surface-color)',
                            color: 'var(--text-primary)',
                            fontSize: '12.5px',
                            fontWeight: 600,
                            cursor: isExporting ? 'not-allowed' : 'pointer'
                        }}
                    >
                        <FileSpreadsheet size={15} style={{ color: '#059669' }} />
                        <span>{isExporting ? 'Exporting...' : 'Export CSV / Excel'}</span>
                    </button>
                </div>
            </div>

            {/* Filter Bar */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap',
                padding: '12px',
                borderRadius: '8px',
                backgroundColor: 'var(--background-color)',
                marginBottom: '16px'
            }}>
                {/* Search */}
                <div style={{ position: 'relative', flex: '1 1 220px', minWidth: '180px' }}>
                    <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input
                        type="text"
                        placeholder="Search by guest, phone, ref, or room..."
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '7px 10px 7px 32px',
                            borderRadius: '6px',
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'var(--surface-color)',
                            color: 'var(--text-primary)',
                            fontSize: '12.5px'
                        }}
                    />
                </div>

                {/* Property Filter (only if All Properties view for Super Admin) */}
                {isSuperAdmin && propertyFilter === 'all' && (
                    <select
                        value={propertyFilter}
                        onChange={(e) => onPropertyFilterChange(e.target.value)}
                        style={{
                            padding: '7px 10px',
                            borderRadius: '6px',
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'var(--surface-color)',
                            color: 'var(--text-primary)',
                            fontSize: '12.5px'
                        }}
                    >
                        <option value="all">Filter: All Properties</option>
                        {properties.map(p => (
                            <option key={p.id} value={String(p.dbId || p.id)}>
                                {p.name || p.hotel_name}
                            </option>
                        ))}
                    </select>
                )}

                {/* Payment Status Dropdown */}
                <select
                    value={paymentStatusFilter}
                    onChange={(e) => onPaymentStatusFilterChange(e.target.value)}
                    style={{
                        padding: '7px 10px',
                        borderRadius: '6px',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--surface-color)',
                        color: 'var(--text-primary)',
                        fontSize: '12.5px'
                    }}
                >
                    <option value="all">Payment: All</option>
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                </select>

                {/* Booking Status Dropdown */}
                <select
                    value={bookingStatusFilter}
                    onChange={(e) => onBookingStatusFilterChange(e.target.value)}
                    style={{
                        padding: '7px 10px',
                        borderRadius: '6px',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--surface-color)',
                        color: 'var(--text-primary)',
                        fontSize: '12.5px'
                    }}
                >
                    <option value="all">Status: All</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="checked-in">Checked-In</option>
                    <option value="checked-out">Checked-Out</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>

            {/* Table */}
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12.5px' }}>
                    <thead>
                        <tr style={{ borderBottom: '1.5px solid var(--border-color)', backgroundColor: 'var(--background-color)' }}>
                            <th 
                                onClick={() => handleSort('bookingReference')}
                                style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--text-secondary)', cursor: 'pointer' }}
                            >
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                    Booking Ref {sortBy === 'bookingReference' && (sortOrder === 'asc' ? '↑' : '↓')}
                                </span>
                            </th>
                            <th style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Guest Details</th>
                            <th style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Property</th>
                            <th style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Room</th>
                            <th 
                                onClick={() => handleSort('checkInDate')}
                                style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--text-secondary)', cursor: 'pointer' }}
                            >
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                    Stay Dates {sortBy === 'checkInDate' && (sortOrder === 'asc' ? '↑' : '↓')}
                                </span>
                            </th>
                            <th 
                                onClick={() => handleSort('totalAmount')}
                                style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--text-secondary)', cursor: 'pointer' }}
                            >
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                    Amount {sortBy === 'totalAmount' && (sortOrder === 'asc' ? '↑' : '↓')}
                                </span>
                            </th>
                            <th style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Payment Status</th>
                            <th style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Booking Status</th>
                            <th style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--text-secondary)', textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr>
                                <td colSpan={9} style={{ padding: '36px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                    Loading reservations...
                                </td>
                            </tr>
                        ) : bookings.length === 0 ? (
                            <tr>
                                <td colSpan={9} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                    <AlertCircle size={28} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
                                    <div style={{ fontWeight: 600 }}>No reservations found</div>
                                    <div style={{ fontSize: '12px', marginTop: '2px' }}>Try adjusting your search query, property filter, or date range.</div>
                                </td>
                            </tr>
                        ) : (
                            bookings.map(b => {
                                const guestName = b.user ? `${b.user.firstName || ''} ${b.user.lastName || ''}`.trim() : 'Guest';
                                const isPending = (b.paymentStatus || '').toLowerCase() === 'pending';
                                const isCancelled = (b.bookingStatus || '').toLowerCase() === 'cancelled';

                                return (
                                    <tr key={b.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.15s ease' }}>
                                        {/* Booking Ref */}
                                        <td style={{ padding: '12px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                                            {b.bookingReference}
                                        </td>

                                        {/* Guest Name & Phone */}
                                        <td style={{ padding: '12px' }}>
                                            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{guestName}</div>
                                            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{b.user?.phone || '-'}</div>
                                        </td>

                                        {/* Property */}
                                        <td style={{ padding: '12px', color: 'var(--text-primary)' }}>
                                            {b.propertyName || 'Guest House'}
                                        </td>

                                        {/* Room */}
                                        <td style={{ padding: '12px' }}>
                                            <span style={{ fontWeight: 700 }}>Room {b.room?.roomNumber || '-'}</span>
                                            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                                                {b.room?.room_category || b.room?.category?.name || 'Standard'}
                                            </div>
                                        </td>

                                        {/* Stay Dates */}
                                        <td style={{ padding: '12px' }}>
                                            <div>{b.checkInDate}</div>
                                            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>to {b.checkOutDate}</div>
                                        </td>

                                        {/* Amount */}
                                        <td style={{ padding: '12px', fontWeight: 700, color: isCancelled ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
                                            {formatINR(b.totalAmount)}
                                        </td>

                                        {/* Payment Status */}
                                        <td style={{ padding: '12px' }}>
                                            <span style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '4px',
                                                padding: '3px 8px',
                                                borderRadius: '12px',
                                                fontSize: '11px',
                                                fontWeight: 700,
                                                textTransform: 'uppercase',
                                                backgroundColor: isPending ? 'rgba(245, 158, 11, 0.12)' : 'rgba(16, 185, 129, 0.12)',
                                                color: isPending ? '#b45309' : '#059669'
                                            }}>
                                                {isPending ? <Clock size={11} /> : <Check size={11} />}
                                                {b.paymentStatus || 'pending'}
                                            </span>
                                        </td>

                                        {/* Booking Status */}
                                        <td style={{ padding: '12px' }}>
                                            <StatusBadge status={(b.bookingStatus || 'confirmed').toLowerCase()} />
                                        </td>

                                        {/* Actions */}
                                        <td style={{ padding: '12px', textAlign: 'right' }}>
                                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                                {/* Payment Done Action button */}
                                                {isPending && !isCancelled && canManageBookings && (
                                                    <button
                                                        type="button"
                                                        onClick={() => onMarkPaymentDone(b)}
                                                        title="Mark reservation payment as received"
                                                        style={{
                                                            padding: '5px 9px',
                                                            borderRadius: '5px',
                                                            border: 'none',
                                                            backgroundColor: '#10b981',
                                                            color: '#fff',
                                                            fontSize: '11px',
                                                            fontWeight: 700,
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        Payment Done
                                                    </button>
                                                )}

                                                {/* View Modal button */}
                                                <button
                                                    type="button"
                                                    onClick={() => onViewBooking(b)}
                                                    title="View full reservation details"
                                                    style={{
                                                        padding: '5px 8px',
                                                        borderRadius: '5px',
                                                        border: '1px solid var(--border-color)',
                                                        backgroundColor: 'var(--surface-color)',
                                                        color: 'var(--text-primary)',
                                                        fontSize: '11px',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    <Eye size={13} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--border-color)', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                        Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({totalBookings} total items)
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <select
                            value={pageSize}
                            onChange={(e) => onPageSizeChange(Number(e.target.value))}
                            style={{
                                padding: '4px 8px',
                                borderRadius: '4px',
                                border: '1px solid var(--border-color)',
                                backgroundColor: 'var(--surface-color)',
                                color: 'var(--text-primary)',
                                fontSize: '12px'
                            }}
                        >
                            <option value={5}>5 per page</option>
                            <option value={10}>10 per page</option>
                            <option value={20}>20 per page</option>
                            <option value={50}>50 per page</option>
                        </select>

                        <button
                            type="button"
                            disabled={currentPage <= 1}
                            onClick={() => onPageChange(currentPage - 1)}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                padding: '5px 8px',
                                borderRadius: '5px',
                                border: '1px solid var(--border-color)',
                                backgroundColor: 'var(--surface-color)',
                                color: currentPage <= 1 ? 'var(--text-secondary)' : 'var(--text-primary)',
                                opacity: currentPage <= 1 ? 0.5 : 1,
                                cursor: currentPage <= 1 ? 'not-allowed' : 'pointer'
                            }}
                        >
                            <ChevronLeft size={14} />
                        </button>

                        <button
                            type="button"
                            disabled={currentPage >= totalPages}
                            onClick={() => onPageChange(currentPage + 1)}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                padding: '5px 8px',
                                borderRadius: '5px',
                                border: '1px solid var(--border-color)',
                                backgroundColor: 'var(--surface-color)',
                                color: currentPage >= totalPages ? 'var(--text-secondary)' : 'var(--text-primary)',
                                opacity: currentPage >= totalPages ? 0.5 : 1,
                                cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer'
                            }}
                        >
                            <ChevronRight size={14} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
