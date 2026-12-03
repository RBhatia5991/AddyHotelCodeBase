import React, { useState } from 'react';
import { X, CheckCircle, CreditCard, ShieldCheck } from 'lucide-react';
import type { Booking } from '../../types/admin';

interface PaymentConfirmationModalProps {
    booking: Booking | null;
    onClose: () => void;
    onConfirm: (bookingId: string | number, paymentMode: string, referenceNumber?: string) => Promise<void>;
}

export const PaymentConfirmationModal: React.FC<PaymentConfirmationModalProps> = ({
    booking,
    onClose,
    onConfirm
}) => {
    const [paymentMode, setPaymentMode] = useState<string>('UPI');
    const [referenceNumber, setReferenceNumber] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!booking) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await onConfirm(booking.dbId || booking.id, paymentMode, referenceNumber.trim() || undefined);
            onClose();
        } finally {
            setIsSubmitting(false);
        }
    };

    const modes = [
        { id: 'UPI', label: 'UPI / QR Code', icon: '⚡' },
        { id: 'Cash', label: 'Cash at Counter', icon: '💵' },
        { id: 'Card', label: 'Debit / Credit Card', icon: '💳' },
        { id: 'Bank Transfer', label: 'Bank Transfer / NEFT', icon: '🏦' }
    ];

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(4px)',
            zIndex: 1200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
        }}>
            <div style={{
                backgroundColor: 'var(--surface-color)',
                borderRadius: '16px',
                maxWidth: '480px',
                width: '100%',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
                border: '1px solid var(--border-color)',
                overflow: 'hidden'
            }}>
                {/* Header */}
                <div style={{
                    padding: '20px 24px',
                    borderBottom: '1px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: 'rgba(16, 185, 129, 0.06)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                            width: '38px',
                            height: '38px',
                            borderRadius: '10px',
                            backgroundColor: '#ecfdf5',
                            color: '#059669',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <CreditCard size={20} />
                        </div>
                        <div>
                            <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)' }}>
                                Confirm Payment
                            </h3>
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                Booking #{booking.bookingReference}
                            </span>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: 'var(--text-secondary)',
                            padding: '4px'
                        }}
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
                    {/* Amount & Guest Summary Box */}
                    <div style={{
                        padding: '16px',
                        borderRadius: '12px',
                        backgroundColor: 'var(--background-color)',
                        border: '1px solid var(--border-color)',
                        marginBottom: '20px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <div>
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block' }}>
                                Guest: <strong>{booking.guestName}</strong>
                            </span>
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                Room {booking.roomNumber} ({booking.roomType})
                            </span>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                Amount Due
                            </span>
                            <span style={{ fontSize: '22px', fontWeight: 800, color: '#059669' }}>
                                ₹{booking.totalAmount.toLocaleString()}
                            </span>
                        </div>
                    </div>

                    {/* Payment Mode Selection */}
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px', color: 'var(--text-primary)' }}>
                        Select Payment Mode *
                    </label>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, 1fr)',
                        gap: '8px',
                        marginBottom: '18px'
                    }}>
                        {modes.map(m => {
                            const selected = paymentMode === m.id;
                            return (
                                <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => setPaymentMode(m.id)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        padding: '10px 12px',
                                        borderRadius: '10px',
                                        border: `1.5px solid ${selected ? '#059669' : 'var(--border-color)'}`,
                                        backgroundColor: selected ? '#ecfdf5' : 'var(--surface-color)',
                                        color: selected ? '#047857' : 'var(--text-primary)',
                                        fontSize: '12.5px',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        transition: 'all 0.15s ease'
                                    }}
                                >
                                    <span>{m.icon}</span>
                                    <span>{m.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Transaction / Reference Number */}
                    <div style={{ marginBottom: '22px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-primary)' }}>
                            Reference / Transaction Number (Optional)
                        </label>
                        <input
                            type="text"
                            placeholder="e.g. UPI-984214, Cheque #, or POS Receipt ID"
                            value={referenceNumber}
                            onChange={(e) => setReferenceNumber(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '10px 12px',
                                borderRadius: '8px',
                                border: '1px solid var(--border-color)',
                                backgroundColor: 'var(--surface-color)',
                                color: 'var(--text-primary)',
                                fontSize: '13.5px'
                            }}
                        />
                        <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '4px', display: 'block' }}>
                            Recorded into database audit trail along with timestamp and admin ID.
                        </span>
                    </div>

                    {/* Audit Notice */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '12px',
                        color: 'var(--text-secondary)',
                        marginBottom: '20px',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(59, 130, 246, 0.06)'
                    }}>
                        <ShieldCheck size={16} style={{ color: '#2563eb', flexShrink: 0 }} />
                        <span>Payment status is permanently logged. Changing back to Pending requires Super Admin override.</span>
                    </div>

                    {/* Action buttons */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            style={{
                                padding: '10px 18px',
                                borderRadius: '8px',
                                border: '1px solid var(--border-color)',
                                backgroundColor: 'transparent',
                                color: 'var(--text-primary)',
                                fontSize: '13.5px',
                                fontWeight: 600,
                                cursor: 'pointer'
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '10px 22px',
                                borderRadius: '8px',
                                border: 'none',
                                backgroundColor: '#059669',
                                color: '#ffffff',
                                fontSize: '13.5px',
                                fontWeight: 700,
                                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                                boxShadow: '0 4px 12px rgba(5, 150, 105, 0.25)',
                                opacity: isSubmitting ? 0.7 : 1
                            }}
                        >
                            <CheckCircle size={16} />
                            {isSubmitting ? 'Recording...' : `Mark as Paid (₹${booking.totalAmount.toLocaleString()})`}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
