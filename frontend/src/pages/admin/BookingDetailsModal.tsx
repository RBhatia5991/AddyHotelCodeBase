import { X, User, Phone, Mail, Shield } from 'lucide-react';
import type { Booking } from '../../types/admin';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { useAdminData } from '../../context/AdminDataContext';

interface BookingDetailsModalProps {
    booking: Booking | null;
    onClose: () => void;
    onOpenPayment?: () => void;
}

export const BookingDetailsModal: React.FC<BookingDetailsModalProps> = ({ booking, onClose, onOpenPayment }) => {
    const { updateBookingStatus } = useAdminData();

    if (!booking) return null;

    const nights = Math.max(
        1, 
        Math.round((new Date(booking.checkOutDate).getTime() - new Date(booking.checkInDate).getTime()) / (1000 * 3600 * 24))
    );

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(3px)',
            zIndex: 1100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
        }}>
            <div style={{
                backgroundColor: 'var(--surface-color)',
                borderRadius: '14px',
                maxWidth: '640px',
                width: '100%',
                maxHeight: '90vh',
                overflowY: 'auto',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                border: '1px solid var(--border-color)',
                padding: '28px'
            }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                            <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)' }}>
                                Booking Details
                            </span>
                            <StatusBadge status={booking.bookingStatus} type="booking" size="sm" />
                            <StatusBadge status={booking.paymentStatus} type="payment" size="sm" />
                        </div>
                        <h2 style={{ fontSize: '22px', fontWeight: 700, margin: 0, color: 'var(--primary-color)' }}>
                            {booking.bookingReference}
                        </h2>
                    </div>
                    <button 
                        onClick={onClose}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: '4px' }}
                        aria-label="Close modal"
                    >
                        <X size={22} />
                    </button>
                </div>

                {/* Guest Details */}
                <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ fontSize: '14px', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.5px', marginBottom: '10px' }}>
                        Guest Information
                    </h4>
                    <div style={{ 
                        backgroundColor: 'var(--background-color)', 
                        borderRadius: '8px', 
                        padding: '14px 16px',
                        border: '1px solid var(--border-color)',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                        gap: '12px',
                        fontSize: '13.5px'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <User size={16} style={{ color: 'var(--text-secondary)' }} />
                            <div>
                                <span style={{ color: 'var(--text-secondary)', fontSize: '11.5px', display: 'block' }}>Full Name</span>
                                <strong>{booking.guestName}</strong>
                            </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Phone size={16} style={{ color: 'var(--text-secondary)' }} />
                            <div>
                                <span style={{ color: 'var(--text-secondary)', fontSize: '11.5px', display: 'block' }}>Phone</span>
                                <strong>{booking.guestPhone}</strong>
                            </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Mail size={16} style={{ color: 'var(--text-secondary)' }} />
                            <div>
                                <span style={{ color: 'var(--text-secondary)', fontSize: '11.5px', display: 'block' }}>Email</span>
                                <span>{booking.guestEmail}</span>
                            </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Shield size={16} style={{ color: 'var(--text-secondary)' }} />
                            <div>
                                <span style={{ color: 'var(--text-secondary)', fontSize: '11.5px', display: 'block' }}>ID Proof</span>
                                <span>{booking.idNumber ? `${booking.idType || 'ID'}: ${booking.idNumber}` : <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>Not provided (Optional)</span>}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Property & Stay Details */}
                <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ fontSize: '14px', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.5px', marginBottom: '10px' }}>
                        Stay & Room Information
                    </h4>
                    <div style={{ 
                        backgroundColor: 'var(--background-color)', 
                        borderRadius: '8px', 
                        padding: '14px 16px',
                        border: '1px solid var(--border-color)',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                        gap: '12px',
                        fontSize: '13.5px'
                    }}>
                        <div>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '11.5px', display: 'block' }}>Property</span>
                            <strong>{booking.propertyName}</strong>
                        </div>
                        <div>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '11.5px', display: 'block' }}>Room Assigned</span>
                            <strong>Room {booking.roomNumber} ({booking.roomType})</strong>
                        </div>
                        <div>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '11.5px', display: 'block' }}>Check-in & Check-out</span>
                            <span>{booking.checkInDate} → {booking.checkOutDate} ({nights} night{nights > 1 ? 's' : ''})</span>
                        </div>
                        <div>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '11.5px', display: 'block' }}>Occupancy</span>
                            <span>{booking.guestsCount} Guest{booking.guestsCount > 1 ? 's' : ''}</span>
                        </div>
                    </div>
                </div>

                {/* Financial Summary & Payment Action */}
                <div style={{ 
                    padding: '16px 18px', 
                    borderRadius: '10px', 
                    backgroundColor: booking.paymentStatus === 'paid' ? 'rgba(16, 185, 129, 0.08)' : 'rgba(245, 158, 11, 0.08)', 
                    border: `1.5px solid ${booking.paymentStatus === 'paid' ? '#a7f3d0' : '#fde68a'}`,
                    marginBottom: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px'
                }}>
                    <div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Total Reservation Bill:</div>
                        <div style={{ fontSize: '22px', fontWeight: 800, color: booking.paymentStatus === 'paid' ? '#047857' : '#b45309' }}>
                            ₹{booking.totalAmount.toLocaleString()}
                        </div>
                        {booking.paymentStatus === 'paid' && (
                            <div style={{ fontSize: '12px', color: '#047857', marginTop: '3px' }}>
                                ✓ Paid via {booking.payment_mode || 'Cash'} {booking.paid_at ? `on ${new Date(booking.paid_at).toLocaleString()}` : ''}
                            </div>
                        )}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        {booking.paymentStatus === 'pending' ? (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
                                <span style={{ fontSize: '12px', color: '#b45309', fontWeight: 600 }}>Payment Pending</span>
                                {onOpenPayment && (
                                    <button
                                        type="button"
                                        onClick={onOpenPayment}
                                        style={{
                                            padding: '8px 16px',
                                            borderRadius: '8px',
                                            border: 'none',
                                            backgroundColor: '#059669',
                                            color: '#ffffff',
                                            fontSize: '13px',
                                            fontWeight: 700,
                                            cursor: 'pointer',
                                            boxShadow: '0 4px 10px rgba(5, 150, 105, 0.25)'
                                        }}
                                    >
                                        ✓ Mark Payment as Done
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 14px', borderRadius: '20px', backgroundColor: '#ecfdf5', color: '#047857', fontWeight: 700, fontSize: '13px', border: '1px solid #a7f3d0' }}>
                                ✓ Payment Completed
                            </div>
                        )}
                    </div>
                </div>

                {/* Booking Status Workflow Actions */}
                <div style={{ marginBottom: '24px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                        Update Booking Lifecycle Status:
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                            onClick={() => updateBookingStatus(booking.id, 'confirmed')}
                            disabled={booking.bookingStatus === 'confirmed'}
                            style={{
                                padding: '6px 12px',
                                borderRadius: '6px',
                                border: '1px solid #bfdbfe',
                                backgroundColor: booking.bookingStatus === 'confirmed' ? '#eff6ff' : 'transparent',
                                color: '#1d4ed8',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: booking.bookingStatus === 'confirmed' ? 'default' : 'pointer'
                            }}
                        >
                            Confirm Booking
                        </button>
                        <button
                            onClick={() => updateBookingStatus(booking.id, 'checked-in')}
                            disabled={booking.bookingStatus === 'checked-in'}
                            style={{
                                padding: '6px 12px',
                                borderRadius: '6px',
                                border: '1px solid #a7f3d0',
                                backgroundColor: booking.bookingStatus === 'checked-in' ? '#ecfdf5' : 'transparent',
                                color: '#047857',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: booking.bookingStatus === 'checked-in' ? 'default' : 'pointer'
                            }}
                        >
                            ✓ Mark Checked-in
                        </button>
                        <button
                            onClick={() => updateBookingStatus(booking.id, 'checked-out')}
                            disabled={booking.bookingStatus === 'checked-out'}
                            style={{
                                padding: '6px 12px',
                                borderRadius: '6px',
                                border: '1px solid #e5e7eb',
                                backgroundColor: booking.bookingStatus === 'checked-out' ? '#f3f4f6' : 'transparent',
                                color: '#4b5563',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: booking.bookingStatus === 'checked-out' ? 'default' : 'pointer'
                            }}
                        >
                            Check-out Guest
                        </button>
                        <button
                            onClick={() => updateBookingStatus(booking.id, 'cancelled')}
                            disabled={booking.bookingStatus === 'cancelled'}
                            style={{
                                padding: '6px 12px',
                                borderRadius: '6px',
                                border: '1px solid #fecaca',
                                backgroundColor: booking.bookingStatus === 'cancelled' ? '#fef2f2' : 'transparent',
                                color: '#b91c1c',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: booking.bookingStatus === 'cancelled' ? 'default' : 'pointer'
                            }}
                        >
                            Cancel Reservation
                        </button>
                    </div>
                </div>

                {/* Close Button */}
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                        onClick={onClose}
                        className="btn"
                        style={{ padding: '8px 20px', fontSize: '13.5px' }}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};
