import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar, Clock, CheckCircle2, AlertCircle, MapPin, 
    Users, Printer, X, BedDouble, Snowflake, Fan, Copy, Check,
    AlertTriangle, RefreshCw
} from 'lucide-react';
import { bookingApi, type ApiBooking } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';

type BookingTab = 'all' | 'present' | 'future' | 'past' | 'cancelled';

const GuestDashboard: React.FC = () => {
    const { t } = useLanguage();
    const navigate = useNavigate();

    // User session
    const [currentUser, setCurrentUser] = useState<any>(() => {
        try {
            const stored = localStorage.getItem('user');
            return stored ? JSON.parse(stored) : null;
        } catch {
            return null;
        }
    });

    const [bookings, setBookings] = useState<ApiBooking[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<BookingTab>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [copiedRef, setCopiedRef] = useState<string | null>(null);

    // Selected booking for detailed voucher modal
    const [selectedBooking, setSelectedBooking] = useState<ApiBooking | null>(null);
    const [cancellingBookingId, setCancellingBookingId] = useState<number | null>(null);
    const [cancelModalBooking, setCancelModalBooking] = useState<ApiBooking | null>(null);
    const [cancelSuccessMsg, setCancelSuccessMsg] = useState<string | null>(null);

    // Sync user session
    useEffect(() => {
        const syncUser = () => {
            try {
                const stored = localStorage.getItem('user');
                const parsed = stored ? JSON.parse(stored) : null;
                setCurrentUser(parsed);
                if (!parsed || !localStorage.getItem('token')) {
                    navigate('/login?redirect=/guest-dashboard');
                }
            } catch {
                navigate('/login?redirect=/guest-dashboard');
            }
        };

        window.addEventListener('storage', syncUser);
        window.addEventListener('auth-change', syncUser);
        return () => {
            window.removeEventListener('storage', syncUser);
            window.removeEventListener('auth-change', syncUser);
        };
    }, [navigate]);

    // Fetch user bookings
    const fetchBookings = async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login?redirect=/guest-dashboard');
                return;
            }
            const data = await bookingApi.getMyBookings();
            setBookings(data);
        } catch (err: any) {
            console.error("Failed to load user bookings:", err);
            const msg = err?.response?.data?.message || 'Could not load your bookings. Please try again.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    // Today's date string YYYY-MM-DD for comparison
    const todayStr = useMemo(() => {
        return new Date().toISOString().split('T')[0];
    }, []);

    // Classification helper: Present, Future, Past
    const getBookingTiming = (booking: ApiBooking): 'present' | 'future' | 'past' | 'cancelled' => {
        if (booking.bookingStatus === 'cancelled' || booking.paymentStatus === 'cancelled') {
            return 'cancelled';
        }
        if (booking.bookingStatus === 'checked-out') {
            return 'past';
        }
        if (todayStr < booking.checkInDate) {
            return 'future';
        }
        if (todayStr >= booking.checkInDate && todayStr <= booking.checkOutDate) {
            return 'present';
        }
        return 'past';
    };

    // Filtered bookings
    const filteredBookings = useMemo(() => {
        return bookings.filter(b => {
            const timing = getBookingTiming(b);
            let matchesTab = true;
            if (activeTab === 'present') matchesTab = timing === 'present';
            else if (activeTab === 'future') matchesTab = timing === 'future';
            else if (activeTab === 'past') matchesTab = timing === 'past';
            else if (activeTab === 'cancelled') matchesTab = timing === 'cancelled';

            if (!matchesTab) return false;

            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                const ref = b.bookingReference?.toLowerCase() || '';
                const roomNum = b.room?.roomNumber?.toLowerCase() || '';
                const hotelName = (b.room?.guestHouse?.hotel_name || b.guestHouse?.hotel_name || '').toLowerCase();
                return ref.includes(q) || roomNum.includes(q) || hotelName.includes(q);
            }
            return true;
        });
    }, [bookings, activeTab, searchQuery, todayStr]);

    // Counts for tabs & KPI cards
    const counts = useMemo(() => {
        let present = 0;
        let future = 0;
        let past = 0;
        let cancelled = 0;
        let totalSpent = 0;

        bookings.forEach(b => {
            const timing = getBookingTiming(b);
            if (timing === 'present') present++;
            else if (timing === 'future') future++;
            else if (timing === 'past') past++;
            else if (timing === 'cancelled') cancelled++;

            if (b.paymentStatus === 'paid' && b.bookingStatus !== 'cancelled') {
                totalSpent += Number(b.totalAmount) || 0;
            }
        });

        return {
            all: bookings.length,
            present,
            future,
            past,
            cancelled,
            totalSpent
        };
    }, [bookings, todayStr]);

    // Copy reference
    const handleCopyRef = (ref: string) => {
        navigator.clipboard.writeText(ref);
        setCopiedRef(ref);
        setTimeout(() => setCopiedRef(null), 2000);
    };

    // Cancel reservation handler
    const handleConfirmCancel = async () => {
        if (!cancelModalBooking) return;
        setCancellingBookingId(cancelModalBooking.id);
        try {
            await bookingApi.cancelBooking(cancelModalBooking.id);
            setCancelSuccessMsg(`Reservation ${cancelModalBooking.bookingReference} has been successfully cancelled.`);
            setCancelModalBooking(null);
            await fetchBookings();
            setTimeout(() => setCancelSuccessMsg(null), 4000);
        } catch (err: any) {
            alert(err?.response?.data?.message || 'Failed to cancel reservation.');
        } finally {
            setCancellingBookingId(null);
        }
    };

    const getCategoryIcon = (categoryKey?: string) => {
        const cat = (categoryKey || '').toLowerCase();
        if (cat.includes('ac')) return <Snowflake size={14} />;
        if (cat.includes('hall') || cat.includes('dorm')) return <Users size={14} />;
        return <Fan size={14} />;
    };

    const calculateNights = (inDate: string, outDate: string) => {
        try {
            const diff = new Date(outDate).getTime() - new Date(inDate).getTime();
            return Math.max(1, Math.round(diff / (1000 * 3600 * 24)));
        } catch {
            return 1;
        }
    };

    const formatDate = (dateStr: string) => {
        try {
            const date = new Date(dateStr);
            return date.toLocaleDateString('en-IN', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            });
        } catch {
            return dateStr;
        }
    };

    const userFullName = [currentUser?.firstName, currentUser?.lastName].filter(Boolean).join(' ') || currentUser?.email?.split('@')[0] || 'Guest';

    return (
        <div className="container" style={{ padding: '36px 20px 80px', maxWidth: '1050px' }}>
            {/* Header / Guest Profile Banner */}
            <div style={{
                borderRadius: '14px',
                padding: '28px 32px',
                background: 'linear-gradient(135deg, rgba(211, 47, 47, 0.95), rgba(183, 28, 28, 0.95))',
                color: '#fff',
                marginBottom: '28px',
                boxShadow: '0 8px 24px rgba(211, 47, 47, 0.18)',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '20px'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
                    <div style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '50%',
                        backgroundColor: '#fff',
                        color: 'var(--primary-color)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '24px',
                        fontWeight: 700,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        flexShrink: 0
                    }}>
                        {(currentUser?.firstName?.[0] || currentUser?.email?.[0] || 'G').toUpperCase()}
                    </div>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700, color: '#fff' }}>
                                {t.guestDashboard.title} · {userFullName}
                            </h1>
                            <span style={{
                                backgroundColor: 'rgba(255, 255, 255, 0.22)',
                                backdropFilter: 'blur(4px)',
                                color: '#fff',
                                fontSize: '11px',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                padding: '3px 8px',
                                borderRadius: '12px',
                                letterSpacing: '0.5px'
                            }}>
                                Guest Account
                            </span>
                        </div>
                        <p style={{ margin: '4px 0 0', opacity: 0.9, fontSize: '13.5px' }}>
                            {currentUser?.email} • {currentUser?.phone || 'Mobile verified'}
                        </p>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <Link
                        to="/rooms"
                        style={{
                            backgroundColor: '#fff',
                            color: 'var(--primary-color)',
                            padding: '10px 18px',
                            borderRadius: '8px',
                            fontWeight: 600,
                            fontSize: '14px',
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        <BedDouble size={17} /> + {t.guestDashboard.bookNewRoom}
                    </Link>
                </div>
            </div>

            {/* Cancel Success Alert */}
            {cancelSuccessMsg && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                        padding: '12px 18px',
                        borderRadius: '8px',
                        backgroundColor: '#e8f5e9',
                        border: '1px solid #c8e6c9',
                        color: '#2e7d32',
                        marginBottom: '24px',
                        fontSize: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                    }}
                >
                    <CheckCircle2 size={18} />
                    <span>{cancelSuccessMsg}</span>
                </motion.div>
            )}

            {/* KPI Summary Cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '14px',
                marginBottom: '26px'
            }}>
                {/* Total Bookings */}
                <div 
                    onClick={() => setActiveTab('all')}
                    style={{
                        padding: '16px 20px',
                        borderRadius: '10px',
                        backgroundColor: 'var(--surface-color)',
                        border: `1.5px solid ${activeTab === 'all' ? 'var(--primary-color)' : 'var(--border-color)'}`,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        boxShadow: activeTab === 'all' ? '0 4px 12px rgba(211, 47, 47, 0.1)' : 'none'
                    }}
                >
                    <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)', display: 'block' }}>
                        Total Bookings
                    </span>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
                        {counts.all}
                    </div>
                </div>

                {/* Present / Active Stays */}
                <div 
                    onClick={() => setActiveTab('present')}
                    style={{
                        padding: '16px 20px',
                        borderRadius: '10px',
                        backgroundColor: 'var(--surface-color)',
                        border: `1.5px solid ${activeTab === 'present' ? '#2e7d32' : 'var(--border-color)'}`,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        boxShadow: activeTab === 'present' ? '0 4px 12px rgba(46, 125, 50, 0.15)' : 'none'
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            backgroundColor: '#2e7d32',
                            display: 'inline-block'
                        }} />
                        <span style={{ fontSize: '12.5px', color: '#2e7d32', fontWeight: 600 }}>
                            Present / Active
                        </span>
                    </div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#2e7d32', marginTop: '4px' }}>
                        {counts.present}
                    </div>
                </div>

                {/* Future / Upcoming */}
                <div 
                    onClick={() => setActiveTab('future')}
                    style={{
                        padding: '16px 20px',
                        borderRadius: '10px',
                        backgroundColor: 'var(--surface-color)',
                        border: `1.5px solid ${activeTab === 'future' ? '#1565c0' : 'var(--border-color)'}`,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        boxShadow: activeTab === 'future' ? '0 4px 12px rgba(21, 101, 192, 0.15)' : 'none'
                    }}
                >
                    <span style={{ fontSize: '12.5px', color: '#1565c0', fontWeight: 600, display: 'block' }}>
                        Future / Upcoming
                    </span>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#1565c0', marginTop: '4px' }}>
                        {counts.future}
                    </div>
                </div>

                {/* Past / Completed */}
                <div 
                    onClick={() => setActiveTab('past')}
                    style={{
                        padding: '16px 20px',
                        borderRadius: '10px',
                        backgroundColor: 'var(--surface-color)',
                        border: `1.5px solid ${activeTab === 'past' ? '#757575' : 'var(--border-color)'}`,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        boxShadow: activeTab === 'past' ? '0 4px 12px rgba(117, 117, 117, 0.15)' : 'none'
                    }}
                >
                    <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)', display: 'block' }}>
                        Past Stays
                    </span>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-secondary)', marginTop: '4px' }}>
                        {counts.past}
                    </div>
                </div>
            </div>

            {/* Filter Tabs & Search Bar */}
            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '14px',
                marginBottom: '22px'
            }}>
                {/* Tabs */}
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '6px',
                    backgroundColor: 'var(--surface-color)',
                    padding: '4px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)'
                }}>
                    <button
                        type="button"
                        onClick={() => setActiveTab('all')}
                        style={{
                            padding: '8px 14px',
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: activeTab === 'all' ? 'var(--primary-color)' : 'transparent',
                            color: activeTab === 'all' ? '#fff' : 'var(--text-secondary)',
                            fontWeight: 600,
                            fontSize: '13px',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        {t.guestDashboard.allBookings} ({counts.all})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('present')}
                        style={{
                            padding: '8px 14px',
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: activeTab === 'present' ? '#2e7d32' : 'transparent',
                            color: activeTab === 'present' ? '#fff' : 'var(--text-secondary)',
                            fontWeight: 600,
                            fontSize: '13px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        <span style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            backgroundColor: activeTab === 'present' ? '#fff' : '#2e7d32'
                        }} />
                        {t.guestDashboard.currentStay} ({counts.present})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('future')}
                        style={{
                            padding: '8px 14px',
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: activeTab === 'future' ? '#1565c0' : 'transparent',
                            color: activeTab === 'future' ? '#fff' : 'var(--text-secondary)',
                            fontWeight: 600,
                            fontSize: '13px',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        {t.guestDashboard.upcoming} ({counts.future})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('past')}
                        style={{
                            padding: '8px 14px',
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: activeTab === 'past' ? '#616161' : 'transparent',
                            color: activeTab === 'past' ? '#fff' : 'var(--text-secondary)',
                            fontWeight: 600,
                            fontSize: '13px',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        {t.guestDashboard.pastStays} ({counts.past})
                    </button>
                    {counts.cancelled > 0 && (
                        <button
                            type="button"
                            onClick={() => setActiveTab('cancelled')}
                            style={{
                                padding: '8px 14px',
                                borderRadius: '6px',
                                border: 'none',
                                backgroundColor: activeTab === 'cancelled' ? '#c62828' : 'transparent',
                                color: activeTab === 'cancelled' ? '#fff' : 'var(--text-secondary)',
                                fontWeight: 600,
                                fontSize: '13px',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            {t.guestDashboard.cancelled} ({counts.cancelled})
                        </button>
                    )}
                </div>

                {/* Quick Search */}
                <div style={{ position: 'relative', minWidth: '220px' }}>
                    <input
                        type="text"
                        placeholder="Search reference or room..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '8px 12px',
                            borderRadius: '6px',
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'var(--surface-color)',
                            color: 'var(--text-primary)',
                            fontSize: '13px'
                        }}
                    />
                </div>
            </div>

            {/* Loading State */}
            {loading && (
                <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
                    <RefreshCw size={28} className="animate-spin" style={{ margin: '0 auto 12px' }} />
                    <p style={{ margin: 0, fontSize: '14px' }}>Loading your reservations...</p>
                </div>
            )}

            {/* Error State */}
            {error && !loading && (
                <div style={{
                    padding: '24px',
                    borderRadius: '8px',
                    backgroundColor: '#ffebee',
                    border: '1px solid #ffcdd2',
                    color: '#c62828',
                    textAlign: 'center',
                    marginBottom: '24px'
                }}>
                    <AlertCircle size={28} style={{ margin: '0 auto 10px' }} />
                    <h3 style={{ margin: '0 0 6px', fontSize: '16px' }}>Could not load bookings</h3>
                    <p style={{ margin: '0 0 16px', fontSize: '13.5px' }}>{error}</p>
                    <button
                        onClick={fetchBookings}
                        className="btn"
                        style={{ padding: '8px 16px', fontSize: '13px' }}
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* Bookings List */}
            {!loading && !error && filteredBookings.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                    {filteredBookings.map((b) => {
                        const timing = getBookingTiming(b);
                        const nights = calculateNights(b.checkInDate, b.checkOutDate);
                        const roomNumber = b.room?.roomNumber || `Room #${b.roomId}`;
                        const categoryName = b.room?.category?.name === 'ac' ? 'AC Room' : b.room?.category?.name === 'hall' ? 'Hall / Dormitory' : 'Non-AC Room';
                        const hotelName = b.room?.guestHouse?.hotel_name || b.guestHouse?.hotel_name || 'MBAM Sheetla Mata Guest House - Gokul';
                        const hotelAddress = b.room?.guestHouse?.address_line || b.guestHouse?.address_line || 'Main Parikrama Marg, Gokul, Mathura';
                        const isCancelled = timing === 'cancelled';
                        const isPresent = timing === 'present';
                        const isFuture = timing === 'future';

                        return (
                            <motion.div
                                key={b.id}
                                layout
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -12 }}
                                className="card"
                                style={{
                                    borderRadius: '12px',
                                    border: isPresent ? '2px solid #2e7d32' : '1px solid var(--border-color)',
                                    padding: '22px',
                                    position: 'relative',
                                    overflow: 'hidden',
                                    boxShadow: isPresent ? '0 6px 18px rgba(46, 125, 50, 0.12)' : 'none'
                                }}
                            >
                                {/* Top Badges Row */}
                                <div style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '10px',
                                    paddingBottom: '14px',
                                    borderBottom: '1px solid var(--border-color)',
                                    marginBottom: '16px'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                            Booking Reference:
                                        </span>
                                        <span style={{
                                            fontWeight: 700,
                                            fontSize: '14px',
                                            color: 'var(--primary-color)',
                                            letterSpacing: '0.4px',
                                            backgroundColor: 'rgba(211, 47, 47, 0.08)',
                                            padding: '2px 8px',
                                            borderRadius: '4px'
                                        }}>
                                            {b.bookingReference}
                                        </span>
                                        <button
                                            type="button"
                                            title="Copy booking reference"
                                            onClick={() => handleCopyRef(b.bookingReference)}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                color: copiedRef === b.bookingReference ? '#2e7d32' : 'var(--text-secondary)',
                                                cursor: 'pointer',
                                                padding: '2px 4px',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '3px',
                                                fontSize: '11px'
                                            }}
                                        >
                                            {copiedRef === b.bookingReference ? <Check size={13} /> : <Copy size={13} />}
                                            {copiedRef === b.bookingReference ? 'Copied!' : 'Copy'}
                                        </button>
                                    </div>

                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                                        {/* Timing Badge */}
                                        {isPresent && (
                                            <span style={{
                                                fontSize: '11.5px',
                                                fontWeight: 700,
                                                textTransform: 'uppercase',
                                                padding: '3px 10px',
                                                borderRadius: '12px',
                                                backgroundColor: '#e8f5e9',
                                                color: '#2e7d32',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '5px'
                                            }}>
                                                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#2e7d32' }} />
                                                Active Stay (In-House)
                                            </span>
                                        )}
                                        {isFuture && (
                                            <span style={{
                                                fontSize: '11.5px',
                                                fontWeight: 700,
                                                textTransform: 'uppercase',
                                                padding: '3px 10px',
                                                borderRadius: '12px',
                                                backgroundColor: '#e3f2fd',
                                                color: '#1565c0',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '5px'
                                            }}>
                                                <Clock size={12} />
                                                Upcoming Reservation
                                            </span>
                                        )}
                                        {timing === 'past' && (
                                            <span style={{
                                                fontSize: '11.5px',
                                                fontWeight: 600,
                                                textTransform: 'uppercase',
                                                padding: '3px 10px',
                                                borderRadius: '12px',
                                                backgroundColor: 'var(--background-color)',
                                                color: 'var(--text-secondary)',
                                                border: '1px solid var(--border-color)'
                                            }}>
                                                Past Stay
                                            </span>
                                        )}
                                        {isCancelled && (
                                            <span style={{
                                                fontSize: '11.5px',
                                                fontWeight: 700,
                                                textTransform: 'uppercase',
                                                padding: '3px 10px',
                                                borderRadius: '12px',
                                                backgroundColor: '#ffebee',
                                                color: '#c62828'
                                            }}>
                                                Cancelled
                                            </span>
                                        )}

                                        {/* Payment Status Badge */}
                                        <span style={{
                                            fontSize: '11.5px',
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            padding: '3px 10px',
                                            borderRadius: '12px',
                                            backgroundColor: b.paymentStatus === 'paid' ? '#e8f5e9' : '#fff3e0',
                                            color: b.paymentStatus === 'paid' ? '#2e7d32' : '#e65100'
                                        }}>
                                            {b.paymentStatus === 'paid' ? '✓ Paid' : '⏱ Pay on Arrival'}
                                        </span>
                                    </div>
                                </div>

                                {/* Main Booking Information Grid */}
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                                    gap: '20px',
                                    alignItems: 'flex-start',
                                    marginBottom: '18px'
                                }}>
                                    {/* Left: Room & Property */}
                                    <div>
                                        <div style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '5px',
                                            fontSize: '12px',
                                            fontWeight: 600,
                                            color: 'var(--primary-color)',
                                            marginBottom: '4px'
                                        }}>
                                            {getCategoryIcon(b.room?.category?.name)}
                                            <span>{categoryName}</span>
                                        </div>
                                        <h3 style={{ margin: '0 0 6px', fontSize: '1.25rem', color: 'var(--text-primary)' }}>
                                            {categoryName}
                                        </h3>
                                        <div style={{ marginBottom: '6px' }}>
                                            <span style={{
                                                fontSize: '11.5px',
                                                padding: '2px 8px',
                                                borderRadius: '12px',
                                                backgroundColor: 'var(--surface-color)',
                                                border: '1px solid var(--border-color)',
                                                color: 'var(--text-secondary)',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '4px',
                                                fontWeight: 500
                                            }}>
                                                <span>🛎️</span> {b.bookingStatus === 'checked-in' || b.bookingStatus === 'checked-out' ? `Room ${roomNumber}` : 'Room assigned at check-in by staff'}
                                            </span>
                                        </div>
                                        <p style={{
                                            margin: '0 0 4px',
                                            fontSize: '13px',
                                            color: 'var(--text-secondary)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '4px'
                                        }}>
                                            <MapPin size={13} style={{ color: 'var(--primary-color)' }} />
                                            {hotelName}
                                        </p>
                                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                            {hotelAddress}
                                        </span>
                                    </div>

                                    {/* Middle: Stay Duration */}
                                    <div style={{
                                        backgroundColor: 'var(--background-color)',
                                        padding: '14px 16px',
                                        borderRadius: '8px',
                                        border: '1px solid var(--border-color)',
                                        fontSize: '13px'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>Check-in:</span>
                                            <strong>{formatDate(b.checkInDate)} (12:00 PM)</strong>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>Check-out:</span>
                                            <strong>{formatDate(b.checkOutDate)} (11:00 AM)</strong>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>Stay Duration:</span>
                                            <span>{nights} night{nights > 1 ? 's' : ''} • {b.guests} guest{b.guests > 1 ? 's' : ''}</span>
                                        </div>
                                        <div style={{
                                            borderTop: '1px solid var(--border-color)',
                                            paddingTop: '8px',
                                            marginTop: '6px',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            fontSize: '14.5px'
                                        }}>
                                            <strong style={{ color: 'var(--text-primary)' }}>Total Amount:</strong>
                                            <strong style={{ color: 'var(--primary-color)' }}>₹{b.totalAmount}</strong>
                                        </div>
                                    </div>

                                    {/* Right: Lead Guest & Verified ID */}
                                    <div style={{
                                        backgroundColor: 'var(--background-color)',
                                        padding: '14px 16px',
                                        borderRadius: '8px',
                                        border: '1px solid var(--border-color)',
                                        fontSize: '12.5px'
                                    }}>
                                        <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700, display: 'block', marginBottom: '6px' }}>
                                            Primary Guest
                                        </span>
                                        <div style={{ fontWeight: 600, fontSize: '13.5px', marginBottom: '3px' }}>
                                            {b.user ? `${b.user.firstName} ${b.user.lastName || ''}`.trim() : 'Guest'}
                                        </div>
                                        <div style={{ color: 'var(--text-secondary)', marginBottom: '3px' }}>
                                            📞 {b.user?.phone || 'Mobile provided'}
                                        </div>
                                        {b.user?.idType && b.user?.idNumber && (
                                            <div style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
                                                🪪 {b.user.idType}: <strong>{b.user.idNumber}</strong>
                                            </div>
                                        )}
                                        {b.additionalGuests && b.additionalGuests.length > 0 && (
                                            <div style={{ marginTop: '8px', paddingTop: '6px', borderTop: '1px dashed var(--border-color)', color: 'var(--text-secondary)' }}>
                                                + {b.additionalGuests.length} accompanying guest{b.additionalGuests.length > 1 ? 's' : ''}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Actions Row */}
                                <div style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '10px',
                                    paddingTop: '14px',
                                    borderTop: '1px solid var(--border-color)'
                                }}>
                                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                        Booked on {formatDate(b.createdAt)}
                                    </span>

                                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                                        {/* Digital Voucher Button */}
                                        <button
                                            type="button"
                                            onClick={() => setSelectedBooking(b)}
                                            style={{
                                                padding: '8px 14px',
                                                borderRadius: '6px',
                                                border: '1px solid var(--primary-color)',
                                                backgroundColor: 'rgba(211, 47, 47, 0.08)',
                                                color: 'var(--primary-color)',
                                                fontSize: '13px',
                                                fontWeight: 600,
                                                cursor: 'pointer',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                transition: 'all 0.2s ease'
                                            }}
                                        >
                                            <Printer size={14} /> View Digital Voucher
                                        </button>

                                        {/* Cancel Reservation Option for Upcoming stays */}
                                        {isFuture && !isCancelled && (
                                            <button
                                                type="button"
                                                onClick={() => setCancelModalBooking(b)}
                                                style={{
                                                    padding: '8px 14px',
                                                    borderRadius: '6px',
                                                    border: '1px solid #ef5350',
                                                    backgroundColor: 'transparent',
                                                    color: '#d32f2f',
                                                    fontSize: '13px',
                                                    fontWeight: 500,
                                                    cursor: 'pointer',
                                                    transition: 'all 0.2s ease'
                                                }}
                                            >
                                                Cancel Stay
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {/* Empty State when tab has no bookings */}
            {!loading && !error && filteredBookings.length === 0 && (
                <div style={{
                    padding: '60px 24px',
                    textAlign: 'center',
                    backgroundColor: 'var(--surface-color)',
                    borderRadius: '12px',
                    border: '1px dashed var(--border-color)',
                    maxWidth: '540px',
                    margin: '20px auto 0'
                }}>
                    <Calendar size={44} style={{ color: 'var(--primary-color)', opacity: 0.6, margin: '0 auto 14px' }} />
                    <h3 style={{ margin: '0 0 8px', fontSize: '1.25rem' }}>
                        {activeTab === 'all' 
                            ? 'No reservations found yet'
                            : activeTab === 'present'
                                ? 'No active / in-house stays right now'
                                : activeTab === 'future'
                                    ? 'No upcoming stays planned'
                                    : 'No past stays in this view'}
                    </h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', lineHeight: 1.5, marginBottom: '22px' }}>
                        {activeTab === 'all'
                            ? 'You have not reserved any rooms yet. Experience divine serenity and warm hospitality at MBAM Sheetla Mata Guest House in Gokul.'
                            : activeTab === 'present'
                                ? 'When your check-in date arrives, your active room key and in-house stay details will appear here.'
                                : 'Explore our AC rooms, non-AC rooms, or family dormitory halls for your next pilgrimage.'}
                    </p>
                    <Link
                        to="/rooms"
                        className="btn"
                        style={{
                            padding: '11px 22px',
                            fontSize: '14px',
                            fontWeight: 600,
                            borderRadius: '6px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px'
                        }}
                    >
                        <BedDouble size={16} /> Browse Rooms & Book Now
                    </Link>
                </div>
            )}

            {/* Digital Voucher Modal */}
            <AnimatePresence>
                {selectedBooking && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedBooking(null)}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            backgroundColor: 'rgba(0, 0, 0, 0.65)',
                            backdropFilter: 'blur(3px)',
                            zIndex: 1000,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '20px'
                        }}
                    >
                        <motion.div
                            initial={{ scale: 0.94, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.94, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            style={{
                                width: '100%',
                                maxWidth: '580px',
                                backgroundColor: 'var(--surface-color)',
                                borderRadius: '14px',
                                overflow: 'hidden',
                                boxShadow: '0 16px 40px rgba(0,0,0,0.3)',
                                border: '1px solid var(--border-color)',
                                maxHeight: '90vh',
                                display: 'flex',
                                flexDirection: 'column'
                            }}
                        >
                            {/* Modal Header */}
                            <div style={{
                                padding: '18px 24px',
                                backgroundColor: 'var(--primary-color)',
                                color: '#fff',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}>
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#fff' }}>
                                        Booking Confirmation Voucher
                                    </h3>
                                    <span style={{ fontSize: '12px', opacity: 0.9 }}>
                                        MBAM Sheetla Mata Guest House, Gokul, Mathura
                                    </span>
                                </div>
                                <button
                                    onClick={() => setSelectedBooking(null)}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: '#fff',
                                        cursor: 'pointer',
                                        padding: '4px'
                                    }}
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Modal Body */}
                            <div style={{ padding: '24px', overflowY: 'auto', flexGrow: 1 }}>
                                {/* Reference Box */}
                                <div style={{
                                    padding: '14px',
                                    borderRadius: '8px',
                                    backgroundColor: 'var(--background-color)',
                                    border: '1px dashed var(--border-color)',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: '20px'
                                }}>
                                    <div>
                                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                                            Reservation Reference
                                        </span>
                                        <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--primary-color)', letterSpacing: '0.5px' }}>
                                            {selectedBooking.bookingReference}
                                        </div>
                                    </div>
                                    <span style={{
                                        fontSize: '12px',
                                        fontWeight: 700,
                                        textTransform: 'uppercase',
                                        padding: '4px 10px',
                                        borderRadius: '12px',
                                        backgroundColor: selectedBooking.paymentStatus === 'paid' ? '#e8f5e9' : '#fff3e0',
                                        color: selectedBooking.paymentStatus === 'paid' ? '#2e7d32' : '#e65100'
                                    }}>
                                        {selectedBooking.paymentStatus === 'paid' ? 'Paid in Full' : 'Payment on Arrival'}
                                    </span>
                                </div>

                                {/* Room Details */}
                                <div style={{ marginBottom: '18px' }}>
                                    <h4 style={{ margin: '0 0 10px', fontSize: '14px', color: 'var(--text-primary)' }}>
                                        Room & Property Information
                                    </h4>
                                    <div style={{ fontSize: '13.5px', lineHeight: 1.6 }}>
                                        <div><strong>Room:</strong> {selectedBooking.room?.roomNumber ? `Room ${selectedBooking.room.roomNumber}` : `#${selectedBooking.roomId}`} ({selectedBooking.room?.category?.name?.toUpperCase() || 'Standard'})</div>
                                        <div><strong>Guest House:</strong> {selectedBooking.room?.guestHouse?.hotel_name || selectedBooking.guestHouse?.hotel_name || 'MBAM Sheetla Mata Guest House - Gokul'}</div>
                                        <div><strong>Location:</strong> {selectedBooking.room?.guestHouse?.address_line || 'Main Parikrama Marg, Near Sheetala Maa Bus Stand, Gokul'}</div>
                                    </div>
                                </div>

                                {/* Stay Timeline */}
                                <div style={{
                                    backgroundColor: 'var(--background-color)',
                                    padding: '14px 16px',
                                    borderRadius: '8px',
                                    marginBottom: '18px',
                                    border: '1px solid var(--border-color)',
                                    fontSize: '13px'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                        <span style={{ color: 'var(--text-secondary)' }}>Check-in:</span>
                                        <strong>{formatDate(selectedBooking.checkInDate)} (12:00 PM)</strong>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                        <span style={{ color: 'var(--text-secondary)' }}>Check-out:</span>
                                        <strong>{formatDate(selectedBooking.checkOutDate)} (11:00 AM)</strong>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                        <span style={{ color: 'var(--text-secondary)' }}>Total Duration:</span>
                                        <span>{calculateNights(selectedBooking.checkInDate, selectedBooking.checkOutDate)} Night(s)</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                        <span style={{ color: 'var(--text-secondary)' }}>Guests:</span>
                                        <span>{selectedBooking.guests} Person(s)</span>
                                    </div>
                                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '8px', marginTop: '6px', display: 'flex', justifyContent: 'space-between', fontSize: '15px' }}>
                                        <strong>Total Reservation Amount:</strong>
                                        <strong style={{ color: 'var(--primary-color)' }}>₹{selectedBooking.totalAmount}</strong>
                                    </div>
                                </div>

                                {/* Guest Identification */}
                                <div style={{ marginBottom: '18px' }}>
                                    <h4 style={{ margin: '0 0 8px', fontSize: '14px', color: 'var(--text-primary)' }}>
                                        Guest Identification
                                    </h4>
                                    <div style={{ fontSize: '13px', lineHeight: 1.5, color: 'var(--text-secondary)' }}>
                                        <div>Lead Guest: <strong style={{ color: 'var(--text-primary)' }}>{selectedBooking.user ? `${selectedBooking.user.firstName} ${selectedBooking.user.lastName || ''}`.trim() : 'Guest'}</strong></div>
                                        <div>Contact Phone: {selectedBooking.user?.phone || 'On file'} • Email: {selectedBooking.user?.email}</div>
                                        <div>
                                            Govt ID: {selectedBooking.user?.idNumber ? (
                                                <strong>{selectedBooking.user.idType || 'ID'} ({selectedBooking.user.idNumber})</strong>
                                            ) : (
                                                <span style={{ fontStyle: 'italic' }}>Optional (can be presented at check-in)</span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Check-in Instructions */}
                                <div style={{
                                    padding: '12px 14px',
                                    borderRadius: '6px',
                                    backgroundColor: 'rgba(211, 47, 47, 0.05)',
                                    border: '1px solid rgba(211, 47, 47, 0.15)',
                                    fontSize: '12px',
                                    color: 'var(--text-secondary)',
                                    lineHeight: 1.5
                                }}>
                                    💡 <strong>Check-in Reminder:</strong> Please present a valid Government Photo ID (Aadhaar / Voter ID / Passport) at the front desk upon arrival. For front-desk support, call <strong>+91 98765 43210</strong>.
                                </div>
                            </div>

                            {/* Modal Footer */}
                            <div style={{
                                padding: '16px 24px',
                                borderTop: '1px solid var(--border-color)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                gap: '10px'
                            }}>
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="btn"
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        padding: '9px 18px',
                                        fontSize: '13.5px'
                                    }}
                                >
                                    <Printer size={15} /> Print Voucher
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSelectedBooking(null)}
                                    style={{
                                        padding: '9px 18px',
                                        borderRadius: '6px',
                                        border: '1px solid var(--border-color)',
                                        backgroundColor: 'transparent',
                                        color: 'var(--text-primary)',
                                        fontSize: '13.5px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Close
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Cancel Confirmation Modal */}
            <AnimatePresence>
                {cancelModalBooking && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setCancelModalBooking(null)}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            backgroundColor: 'rgba(0, 0, 0, 0.65)',
                            backdropFilter: 'blur(3px)',
                            zIndex: 1000,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '20px'
                        }}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            style={{
                                width: '100%',
                                maxWidth: '440px',
                                backgroundColor: 'var(--surface-color)',
                                borderRadius: '12px',
                                padding: '24px',
                                boxShadow: '0 16px 36px rgba(0,0,0,0.25)',
                                border: '1px solid var(--border-color)',
                                textAlign: 'center'
                            }}
                        >
                            <div style={{
                                width: '52px',
                                height: '52px',
                                borderRadius: '50%',
                                backgroundColor: '#ffebee',
                                color: '#c62828',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 16px'
                            }}>
                                <AlertTriangle size={26} />
                            </div>
                            <h3 style={{ margin: '0 0 8px', fontSize: '1.25rem', color: 'var(--text-primary)' }}>
                                Cancel Reservation?
                            </h3>
                            <p style={{ margin: '0 0 20px', fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                Are you sure you want to cancel booking <strong>{cancelModalBooking.bookingReference}</strong> for <strong>{cancelModalBooking.room?.roomNumber ? `Room ${cancelModalBooking.room.roomNumber}` : 'your selected room'}</strong> from {formatDate(cancelModalBooking.checkInDate)}?
                            </p>
                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                                <button
                                    type="button"
                                    onClick={() => setCancelModalBooking(null)}
                                    style={{
                                        padding: '10px 18px',
                                        borderRadius: '6px',
                                        border: '1px solid var(--border-color)',
                                        backgroundColor: 'transparent',
                                        color: 'var(--text-primary)',
                                        fontSize: '13.5px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Keep Reservation
                                </button>
                                <button
                                    type="button"
                                    onClick={handleConfirmCancel}
                                    disabled={cancellingBookingId !== null}
                                    style={{
                                        padding: '10px 18px',
                                        borderRadius: '6px',
                                        border: 'none',
                                        backgroundColor: '#c62828',
                                        color: '#fff',
                                        fontWeight: 600,
                                        fontSize: '13.5px',
                                        cursor: cancellingBookingId ? 'not-allowed' : 'pointer'
                                    }}
                                >
                                    {cancellingBookingId ? 'Cancelling...' : 'Yes, Cancel Stay'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default GuestDashboard;
