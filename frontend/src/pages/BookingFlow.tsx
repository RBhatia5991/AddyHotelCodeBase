import { useState, useEffect, type FormEvent } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { 
    Snowflake, Fan, Users, CheckCircle, ArrowLeft, 
    User, Mail, Phone, IdCard, UserPlus, Trash2, AlertCircle, ShieldCheck, Calendar,
    Clock, Lock, Eye, EyeOff, LogIn, MapPin
} from 'lucide-react';
import { roomApi, bookingApi, type ApiRoom, type CreateBookingPayload } from '../services/api';
import { readCachedSettings, resolveRoomImages, siteMediaApi } from '../services/siteMedia';
import { useLanguage } from '../i18n/LanguageContext';

export interface GuestInfo {
    id: string;
    fullName: string;
    email?: string;
    phone?: string;
    idType: string;
    idNumber: string;
}

const ID_TYPES = [
    'Aadhaar Card',
    'Passport',
    'Voter ID',
    'Driving License',
    'PAN Card',
    'Government ID'
];

const BookingFlow: React.FC = () => {
    const { t } = useLanguage();
    const { roomId, categoryType } = useParams();
    const [searchParams] = useSearchParams();
    const propertyId = searchParams.get('propertyId') || searchParams.get('guestHouseId');
    const targetRoomOrCategory = categoryType || roomId || 'ac';
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [roomData, setRoomData] = useState<ApiRoom | null>(null);
    const [validationError, setValidationError] = useState<string | null>(null);
    const [bookingRef, setBookingRef] = useState<string>('');

    // Dynamic current user state listening to storage and auth-change events
    const [currentUser, setCurrentUser] = useState<any>(() => {
        try {
            const stored = localStorage.getItem('user');
            return stored ? JSON.parse(stored) : null;
        } catch {
            return null;
        }
    });

    useEffect(() => {
        const syncUser = () => {
            try {
                const stored = localStorage.getItem('user');
                setCurrentUser(stored ? JSON.parse(stored) : null);
            } catch {
                setCurrentUser(null);
            }
        };
        window.addEventListener('storage', syncUser);
        window.addEventListener('auth-change', syncUser);
        return () => {
            window.removeEventListener('storage', syncUser);
            window.removeEventListener('auth-change', syncUser);
        };
    }, []);

    const isAdmin = ['admin', 'super_admin'].includes(currentUser?.role || '');
    const [adminPaymentStatus, setAdminPaymentStatus] = useState<'paid' | 'pending'>('paid');
    const [confirmedPaymentStatus, setConfirmedPaymentStatus] = useState<'paid' | 'pending'>('pending');

    // Registration / Login form state for unauthenticated guests
    const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
    const [regFirstName, setRegFirstName] = useState('');
    const [regLastName, setRegLastName] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPhone, setRegPhone] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [regConfirmPassword, setRegConfirmPassword] = useState('');
    const [showRegPassword, setShowRegPassword] = useState(false);
    const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);

    const [loginIdentifier, setLoginIdentifier] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [showLoginPassword, setShowLoginPassword] = useState(false);

    const [authLoading, setAuthLoading] = useState(false);
    const [authError, setAuthError] = useState<string | null>(null);
    const [authSuccessMsg, setAuthSuccessMsg] = useState<string | null>(null);

    // Default dates: today and tomorrow
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const [checkIn, setCheckIn] = useState(today);
    const [checkOut, setCheckOut] = useState(tomorrow);

    // Primary Guest Details (Guest 1)
    const [primaryGuest, setPrimaryGuest] = useState<GuestInfo>({
        id: 'primary',
        fullName: '',
        email: '',
        phone: '',
        idType: 'Aadhaar Card',
        idNumber: ''
    });

    // Additional Guests
    const [additionalGuests, setAdditionalGuests] = useState<GuestInfo[]>([]);

    // Automatically sync lead guest details from authenticated user
    useEffect(() => {
        if (currentUser) {
            const fullName = [currentUser.firstName, currentUser.lastName].filter(Boolean).join(' ') || currentUser.fullName || '';
            setPrimaryGuest(prev => ({
                ...prev,
                fullName: prev.fullName || fullName,
                email: prev.email || currentUser.email || '',
                phone: prev.phone || currentUser.phone || '',
                idType: prev.idType || currentUser.idType || 'Aadhaar Card',
                idNumber: prev.idNumber || currentUser.idNumber || ''
            }));
        }
    }, [currentUser]);

    useEffect(() => {
        if (!targetRoomOrCategory) return;
        roomApi.getRoomById(targetRoomOrCategory, propertyId || undefined)
            .then(data => setRoomData(data))
            .catch(err => {
                console.error("Failed to fetch room from backend:", err);
            });
    }, [targetRoomOrCategory, propertyId]);

    const [siteMediaSettings, setSiteMediaSettings] = useState<Record<string, string>>(() => readCachedSettings());
    useEffect(() => {
        siteMediaApi.getSettings().then(setSiteMediaSettings);
    }, []);

    const isHall = targetRoomOrCategory === 'hall' || roomData?.category?.name === 'hall' || (roomData?.room_category && String(roomData.room_category).toLowerCase().includes('dorm'));
    const isAc = targetRoomOrCategory === 'ac' || roomData?.category?.name === 'ac' || roomData?.has_ac === true;
    const categoryName = isHall ? 'Hall / Dormitory' : isAc ? 'AC Room' : 'Non-AC Room';
    const roomName = categoryName;
    const baseRate = roomData?.price_per_night || roomData?.category?.baseRate || (isHall ? 500 : isAc ? 2200 : 1200);
    const capacity = roomData?.capacity || roomData?.category?.capacity || (isHall ? 8 : 2);
    const catId: 'ac' | 'non-ac' | 'hall' = isHall ? 'hall' : isAc ? 'ac' : 'non-ac';
    const rawCatImg = roomData?.category?.images && roomData.category.images.length > 0 ? roomData.category.images[0] : '';
    const safeCatImg = rawCatImg && !rawCatImg.includes('img_8486') && !rawCatImg.includes('img_8487') ? rawCatImg : '';
    const defaultCatImg = safeCatImg || (isHall ? '/images/guest_house/img_8497.jpg' : isAc ? '/images/guest_house/img_8528.jpg' : '/images/guest_house/img_8512.jpg');
    const resolvedPropId = Number(searchParams.get('propertyId') || roomData?.guest_house_id || 7);
    const image = resolveRoomImages(siteMediaSettings, resolvedPropId, catId, [defaultCatImg])[0];

    const totalGuestsCount = 1 + additionalGuests.length;
    const canAddMoreGuests = totalGuestsCount < capacity;

    // Calculate nights
    const nights = Math.max(
        1, 
        Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 3600 * 24))
    );
    const totalAmount = baseRate * nights;

    // Add Additional Guest
    const handleAddGuest = () => {
        if (!canAddMoreGuests) return;
        const newGuest: GuestInfo = {
            id: `guest-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            fullName: '',
            phone: '',
            idType: 'Aadhaar Card',
            idNumber: ''
        };
        setAdditionalGuests(prev => [...prev, newGuest]);
    };

    // Remove Additional Guest
    const handleRemoveGuest = (guestId: string) => {
        setAdditionalGuests(prev => prev.filter(g => g.id !== guestId));
    };

    // Update Additional Guest field
    const handleAdditionalGuestChange = (id: string, field: keyof GuestInfo, value: string) => {
        setAdditionalGuests(prev => prev.map(g => {
            if (g.id === id) {
                return { ...g, [field]: value };
            }
            return g;
        }));
    };

    // Handle inline registration for booking
    const handleRegisterGuest = async (e?: FormEvent) => {
        if (e) e.preventDefault();
        setAuthError(null);
        setAuthSuccessMsg(null);

        const fName = regFirstName.trim();
        const lName = regLastName.trim();
        const mail = regEmail.trim();
        const ph = regPhone.trim();
        const pass = regPassword.trim();
        const confPass = regConfirmPassword.trim();

        if (!fName) {
            setAuthError('Please enter your First Name.');
            return;
        }
        if (!mail || !mail.includes('@')) {
            setAuthError('Please enter a valid email address for booking confirmation.');
            return;
        }
        if (!ph || ph.length < 10) {
            setAuthError('Please enter a valid 10-digit mobile number.');
            return;
        }
        if (pass.length < 6) {
            setAuthError('Password must be at least 6 characters long.');
            return;
        }
        if (pass !== confPass) {
            setAuthError('Passwords do not match. Please re-enter.');
            return;
        }

        setAuthLoading(true);
        try {
            const res = await axios.post('http://localhost:5002/api/auth/register', {
                firstName: fName,
                lastName: lName,
                email: mail,
                phone: ph,
                password: pass,
                role: 'guest'
            });

            if (res.data?.token) {
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('user', JSON.stringify(res.data.user));
                window.dispatchEvent(new Event('auth-change'));
                setCurrentUser(res.data.user);

                const fullName = [res.data.user.firstName, res.data.user.lastName].filter(Boolean).join(' ');
                setPrimaryGuest(prev => ({
                    ...prev,
                    fullName: fullName || fName,
                    email: res.data.user.email || mail,
                    phone: res.data.user.phone || ph
                }));

                setAuthSuccessMsg(`Account created successfully! Welcome, ${fName}. Enter your ID proof below to complete your reservation.`);
                setValidationError(null);
            } else {
                setAuthError('Failed to create account. Please try again.');
            }
        } catch (err: any) {
            const msg = err?.response?.data?.message || err?.message || 'Failed to create guest account. Please try again.';
            setAuthError(msg);
        } finally {
            setAuthLoading(false);
        }
    };

    // Handle inline login for booking
    const handleLoginGuest = async (e?: FormEvent) => {
        if (e) e.preventDefault();
        setAuthError(null);
        setAuthSuccessMsg(null);

        const idn = loginIdentifier.trim();
        const pass = loginPassword.trim();

        if (!idn) {
            setAuthError('Please enter your email address or mobile number.');
            return;
        }
        if (!pass) {
            setAuthError('Please enter your password.');
            return;
        }

        setAuthLoading(true);
        try {
            const res = await axios.post('http://localhost:5002/api/auth/login', {
                identifier: idn,
                password: pass
            });

            if (res.data?.token) {
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('user', JSON.stringify(res.data.user));
                window.dispatchEvent(new Event('auth-change'));
                setCurrentUser(res.data.user);

                const fullName = [res.data.user.firstName, res.data.user.lastName].filter(Boolean).join(' ');
                setPrimaryGuest(prev => ({
                    ...prev,
                    fullName: fullName || prev.fullName,
                    email: res.data.user.email || prev.email,
                    phone: res.data.user.phone || prev.phone
                }));

                setAuthSuccessMsg(`Welcome back, ${res.data.user.firstName || 'Guest'}! Proceed with your reservation below.`);
                setValidationError(null);
            } else {
                setAuthError('Invalid credentials. Please try again.');
            }
        } catch (err: any) {
            const msg = err?.response?.data?.message || 'Login failed. Please verify your email/phone and password.';
            setAuthError(msg);
        } finally {
            setAuthLoading(false);
        }
    };

    // Switch account / logout
    const handleSwitchAccount = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setCurrentUser(null);
        window.dispatchEvent(new Event('auth-change'));
        setAuthSuccessMsg(null);
        setAuthError(null);
    };

    // Form Validation for Step 1
    const handleProceedToReview = (e: FormEvent) => {
        e.preventDefault();
        setValidationError(null);

        // Enforce guest registration & account requirement
        if (!currentUser) {
            setValidationError("A registered guest account is required. Please create an account or sign in above before proceeding.");
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        // Date validation
        if (new Date(checkOut) <= new Date(checkIn)) {
            setValidationError("Check-out date must be after check-in date.");
            return;
        }

        // Primary guest validation
        if (!primaryGuest.fullName.trim()) {
            setValidationError("Please enter the Primary Guest's full name.");
            return;
        }
        if (!primaryGuest.phone?.trim() || primaryGuest.phone.trim().length < 10) {
            setValidationError("Please enter a valid 10-digit mobile number for the primary guest.");
            return;
        }
        if (!primaryGuest.email?.trim() || !primaryGuest.email.includes('@')) {
            setValidationError("Please enter a valid email address for booking confirmation.");
            return;
        }
        // Additional guests validation
        for (let i = 0; i < additionalGuests.length; i++) {
            const guest = additionalGuests[i];
            const guestNum = i + 2;
            if (!guest.fullName.trim()) {
                setValidationError(`Please enter the full name for Guest ${guestNum}.`);
                return;
            }
        }

        setStep(2);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Call Backend API to confirm booking and save lead guest + guests info
    const handlePayment = async () => {
        if (!currentUser) {
            setValidationError("Authentication required. Please sign in or create an account to complete your reservation.");
            setStep(1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
        setLoading(true);
        setValidationError(null);
        try {
            const chosenPaymentStatus: 'paid' | 'pending' = isAdmin ? adminPaymentStatus : 'pending';

            const payload: CreateBookingPayload = {
                roomId: roomData?.id,
                category: catId,
                guestHouseId: propertyId ? Number(propertyId) : (roomData?.guest_house_id ? Number(roomData.guest_house_id) : (roomData?.guestHouse?.dbId ? Number(roomData.guestHouse.dbId) : undefined)),
                checkInDate: checkIn,
                checkOutDate: checkOut,
                guests: totalGuestsCount,
                totalAmount: totalAmount,
                paymentStatus: chosenPaymentStatus,
                leadGuest: {
                    fullName: primaryGuest.fullName,
                    email: primaryGuest.email || '',
                    phone: primaryGuest.phone || '',
                    idType: primaryGuest.idType,
                    idNumber: primaryGuest.idNumber
                },
                additionalGuests: additionalGuests.map(g => ({
                    fullName: g.fullName,
                    phone: g.phone || undefined,
                    email: g.email || undefined,
                    idType: g.idType,
                    idNumber: g.idNumber
                }))
            };

            const response = await bookingApi.createBooking(payload);
            const generatedRef = response?.data?.bookingReference || `BKG-${Date.now().toString().slice(-8)}`;
            const finalStatus = response?.data?.paymentStatus || chosenPaymentStatus;
            setBookingRef(generatedRef);
            setConfirmedPaymentStatus(finalStatus);
            setStep(3); // Success
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (err: any) {
            console.error("Booking error:", err);
            const serverMsg = err?.response?.data?.message || err?.message;
            if (serverMsg) {
                setValidationError(serverMsg);
                setStep(1); // Return to step 1 to allow changing dates or choosing another room
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }
            const fallbackRef = `BKG-${Date.now().toString().slice(-8)}`;
            setBookingRef(fallbackRef);
            setConfirmedPaymentStatus(isAdmin ? adminPaymentStatus : 'pending');
            setStep(3);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } finally {
            setLoading(false);
        }
    };

    const getCategoryIcon = (categoryKey: string) => {
        switch (categoryKey.toLowerCase()) {
            case 'ac': return <Snowflake size={14} />;
            case 'non-ac': return <Fan size={14} />;
            case 'hall': return <Users size={14} />;
            default: return null;
        }
    };

    return (
        <motion.div 
            className="container" 
            style={{ padding: '40px 20px 80px', maxWidth: '720px' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
        >
            <Link 
                to="/rooms" 
                style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: '6px', 
                    marginBottom: '20px',
                    color: 'var(--text-secondary)',
                    fontSize: '14px',
                    fontWeight: 500
                }}
            >
                <ArrowLeft size={16} /> Back to all rooms
            </Link>

            <div className="card" style={{ padding: '32px', borderRadius: '12px' }}>
                {/* Room summary header */}
                <div style={{
                    display: 'flex',
                    gap: '18px',
                    alignItems: 'center',
                    paddingBottom: '22px',
                    marginBottom: '26px',
                    borderBottom: '1px solid var(--border-color)'
                }}>
                    <img 
                        src={image} 
                        alt={roomName} 
                        style={{ width: '90px', height: '90px', borderRadius: '8px', objectFit: 'cover' }} 
                    />
                    <div style={{ flexGrow: 1 }}>
                        <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '12px',
                            fontWeight: 600,
                            color: 'var(--primary-color)',
                            marginBottom: '4px'
                        }}>
                            {getCategoryIcon(catId)}
                            <span>{categoryName}</span>
                        </div>
                        <h2 style={{ margin: '0 0 4px', fontSize: '1.4rem' }}>{categoryName}</h2>
                        {roomData?.guestHouse && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                                <MapPin size={13} style={{ color: 'var(--primary-color)' }} />
                                <span><strong>{roomData.guestHouse.hotel_name}</strong> ({roomData.guestHouse.city})</span>
                            </div>
                        )}
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                            <span style={{
                                fontSize: '12px',
                                padding: '3px 10px',
                                borderRadius: '12px',
                                backgroundColor: 'var(--surface-color)',
                                border: '1px solid var(--border-color)',
                                color: 'var(--text-secondary)',
                                fontWeight: 500,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px'
                            }}>
                                <span>🛎️</span> Room number assigned at check-in by hotel staff
                            </span>
                        </div>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '13.5px' }}>
                            ₹{baseRate} / night • Max Capacity: {capacity} Guests
                        </p>
                    </div>
                </div>

                {/* Step Heading */}
                <div style={{ marginBottom: '25px' }}>
                    <h3 style={{ color: 'var(--primary-color)', margin: '0 0 6px', fontSize: '1.35rem' }}>
                        {step === 1 ? `1. ${t.booking.stayDetails} & ${t.booking.guestDetails}` : step === 2 ? `2. ${t.booking.paymentSummary}` : `3. ${t.booking.completeBooking}`}
                    </h3>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '13.5px' }}>
                        {step === 1 && 'Enter your travel dates and mandatory guest verification details.'}
                        {step === 2 && 'Review your reservation summary before proceeding to payment.'}
                        {step === 3 && 'Your room reservation is confirmed. See details below.'}
                    </p>
                </div>

                {/* Validation Error Alert */}
                {validationError && (
                    <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{
                            padding: '12px 16px',
                            borderRadius: '6px',
                            backgroundColor: '#ffebee',
                            border: '1px solid #ffcdd2',
                            color: '#c62828',
                            marginBottom: '22px',
                            fontSize: '13.5px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        <AlertCircle size={18} />
                        <span>{validationError}</span>
                    </motion.div>
                )}

                <AnimatePresence mode="wait">
                {step === 1 && (
                    <motion.form
                        key="step1"
                        onSubmit={handleProceedToReview}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ duration: 0.25 }}
                    >
                        {/* Section A: Dates */}
                        <div style={{ marginBottom: '28px' }}>
                            <h4 style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '8px', 
                                margin: '0 0 14px', 
                                fontSize: '15px', 
                                color: 'var(--text-primary)' 
                            }}>
                                <Calendar size={18} style={{ color: 'var(--primary-color)' }} />
                                {t.booking.stayDetails}
                            </h4>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '13px' }}>
                                        {t.search.checkIn} *
                                    </label>
                                    <input 
                                        type="date" 
                                        required
                                        value={checkIn}
                                        min={today}
                                        onChange={(e) => setCheckIn(e.target.value)}
                                        style={{ 
                                            width: '100%', 
                                            padding: '11px 12px', 
                                            borderRadius: '6px', 
                                            border: '1px solid var(--border-color)',
                                            backgroundColor: 'var(--surface-color)',
                                            color: 'var(--text-primary)',
                                            fontSize: '14px'
                                        }} 
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '13px' }}>
                                        Check-out Date *
                                    </label>
                                    <input 
                                        type="date" 
                                        required
                                        value={checkOut}
                                        min={checkIn || today}
                                        onChange={(e) => setCheckOut(e.target.value)}
                                        style={{ 
                                            width: '100%', 
                                            padding: '11px 12px', 
                                            borderRadius: '6px', 
                                            border: '1px solid var(--border-color)',
                                            backgroundColor: 'var(--surface-color)',
                                            color: 'var(--text-primary)',
                                            fontSize: '14px'
                                        }} 
                                    />
                                </div>
                            </div>

                            <div style={{ 
                                padding: '12px 16px', 
                                backgroundColor: 'var(--background-color)', 
                                borderRadius: '6px',
                                marginTop: '14px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                fontSize: '13.5px'
                            }}>
                                <span>{t.booking.stayDetails}: <strong>{nights} {t.booking.nights}</strong></span>
                                <span>{t.booking.totalAmount}: <strong style={{ color: 'var(--primary-color)' }}>₹{totalAmount}</strong></span>
                            </div>
                        </div>

                        {/* Auth Success Banner */}
                        {authSuccessMsg && (
                            <motion.div 
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                style={{
                                    padding: '12px 16px',
                                    borderRadius: '6px',
                                    backgroundColor: '#e8f5e9',
                                    border: '1px solid #c8e6c9',
                                    color: '#2e7d32',
                                    marginBottom: '20px',
                                    fontSize: '13.5px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                <CheckCircle size={18} />
                                <span>{authSuccessMsg}</span>
                            </motion.div>
                        )}

                        {/* CASE 1: GUEST IS NOT LOGGED IN -> REQUIRE ACCOUNT REGISTRATION OR SIGN IN */}
                        {!currentUser ? (
                            <div style={{ 
                                marginBottom: '28px', 
                                padding: '24px', 
                                borderRadius: '10px', 
                                backgroundColor: 'var(--background-color)',
                                border: '2px solid var(--primary-color)',
                                boxShadow: '0 4px 18px rgba(211, 47, 47, 0.08)'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '8px',
                                        backgroundColor: 'rgba(211, 47, 47, 0.12)',
                                        color: 'var(--primary-color)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0
                                    }}>
                                        <Lock size={20} />
                                    </div>
                                    <div>
                                        <h4 style={{ margin: 0, fontSize: '16px', color: 'var(--text-primary)', fontWeight: 700 }}>
                                            Guest Account Required to Book
                                        </h4>
                                        <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                                            Please create an account or sign in to reserve your room and access check-in verification.
                                        </p>
                                    </div>
                                </div>

                                {/* Mode Switcher Tabs */}
                                <div style={{
                                    display: 'flex',
                                    gap: '8px',
                                    marginTop: '16px',
                                    marginBottom: '18px',
                                    borderBottom: '1px solid var(--border-color)',
                                    paddingBottom: '10px'
                                }}>
                                    <button
                                        type="button"
                                        onClick={() => { setAuthMode('register'); setAuthError(null); }}
                                        style={{
                                            padding: '8px 16px',
                                            borderRadius: '6px',
                                            border: 'none',
                                            backgroundColor: authMode === 'register' ? 'var(--primary-color)' : 'transparent',
                                            color: authMode === 'register' ? '#fff' : 'var(--text-secondary)',
                                            fontWeight: 600,
                                            fontSize: '13.5px',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            transition: 'all 0.2s ease'
                                        }}
                                    >
                                        <UserPlus size={15} /> Create Guest Account
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => { setAuthMode('login'); setAuthError(null); }}
                                        style={{
                                            padding: '8px 16px',
                                            borderRadius: '6px',
                                            border: 'none',
                                            backgroundColor: authMode === 'login' ? 'var(--primary-color)' : 'transparent',
                                            color: authMode === 'login' ? '#fff' : 'var(--text-secondary)',
                                            fontWeight: 600,
                                            fontSize: '13.5px',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            transition: 'all 0.2s ease'
                                        }}
                                    >
                                        <LogIn size={15} /> Sign In (Existing Guest)
                                    </button>
                                </div>

                                {/* Auth Error message */}
                                {authError && (
                                    <div style={{
                                        padding: '10px 14px',
                                        borderRadius: '6px',
                                        backgroundColor: '#ffebee',
                                        border: '1px solid #ffcdd2',
                                        color: '#c62828',
                                        marginBottom: '16px',
                                        fontSize: '13px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}>
                                        <AlertCircle size={16} />
                                        <span>{authError}</span>
                                    </div>
                                )}

                                {authMode === 'register' ? (
                                    /* Tab 1: Registration */
                                    <div>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '12px' }}>
                                            <div>
                                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '12.5px', fontWeight: 600 }}>
                                                    First Name *
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    placeholder="e.g. Rahul"
                                                    value={regFirstName}
                                                    onChange={(e) => setRegFirstName(e.target.value)}
                                                    style={{
                                                        width: '100%',
                                                        padding: '10px 12px',
                                                        borderRadius: '6px',
                                                        border: '1px solid var(--border-color)',
                                                        backgroundColor: 'var(--surface-color)',
                                                        color: 'var(--text-primary)',
                                                        fontSize: '13.5px'
                                                    }}
                                                />
                                            </div>
                                            <div>
                                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '12.5px', fontWeight: 600 }}>
                                                    Last Name
                                                </label>
                                                <input
                                                    type="text"
                                                    placeholder="e.g. Sharma"
                                                    value={regLastName}
                                                    onChange={(e) => setRegLastName(e.target.value)}
                                                    style={{
                                                        width: '100%',
                                                        padding: '10px 12px',
                                                        borderRadius: '6px',
                                                        border: '1px solid var(--border-color)',
                                                        backgroundColor: 'var(--surface-color)',
                                                        color: 'var(--text-primary)',
                                                        fontSize: '13.5px'
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '12px' }}>
                                            <div>
                                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '12.5px', fontWeight: 600 }}>
                                                    Mobile Number * (10 Digits)
                                                </label>
                                                <input
                                                    type="tel"
                                                    required
                                                    placeholder="e.g. 9876543210"
                                                    value={regPhone}
                                                    onChange={(e) => setRegPhone(e.target.value)}
                                                    style={{
                                                        width: '100%',
                                                        padding: '10px 12px',
                                                        borderRadius: '6px',
                                                        border: '1px solid var(--border-color)',
                                                        backgroundColor: 'var(--surface-color)',
                                                        color: 'var(--text-primary)',
                                                        fontSize: '13.5px'
                                                    }}
                                                />
                                            </div>
                                            <div>
                                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '12.5px', fontWeight: 600 }}>
                                                    Email Address *
                                                </label>
                                                <input
                                                    type="email"
                                                    required
                                                    placeholder="e.g. rahul.sharma@example.com"
                                                    value={regEmail}
                                                    onChange={(e) => setRegEmail(e.target.value)}
                                                    style={{
                                                        width: '100%',
                                                        padding: '10px 12px',
                                                        borderRadius: '6px',
                                                        border: '1px solid var(--border-color)',
                                                        backgroundColor: 'var(--surface-color)',
                                                        color: 'var(--text-primary)',
                                                        fontSize: '13.5px'
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                                            <div>
                                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '12.5px', fontWeight: 600 }}>
                                                    Create Password * (min 6 chars)
                                                </label>
                                                <div style={{ position: 'relative' }}>
                                                    <input
                                                        type={showRegPassword ? 'text' : 'password'}
                                                        required
                                                        placeholder="••••••••"
                                                        value={regPassword}
                                                        onChange={(e) => setRegPassword(e.target.value)}
                                                        style={{
                                                            width: '100%',
                                                            padding: '10px 38px 10px 12px',
                                                            borderRadius: '6px',
                                                            border: '1px solid var(--border-color)',
                                                            backgroundColor: 'var(--surface-color)',
                                                            color: 'var(--text-primary)',
                                                            fontSize: '13.5px'
                                                        }}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowRegPassword(!showRegPassword)}
                                                        style={{
                                                            position: 'absolute',
                                                            right: '10px',
                                                            top: '50%',
                                                            transform: 'translateY(-50%)',
                                                            background: 'none',
                                                            border: 'none',
                                                            color: 'var(--text-secondary)',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        {showRegPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                                    </button>
                                                </div>
                                            </div>
                                            <div>
                                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '12.5px', fontWeight: 600 }}>
                                                    Confirm Password *
                                                </label>
                                                <div style={{ position: 'relative' }}>
                                                    <input
                                                        type={showRegConfirmPassword ? 'text' : 'password'}
                                                        required
                                                        placeholder="••••••••"
                                                        value={regConfirmPassword}
                                                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                                                        style={{
                                                            width: '100%',
                                                            padding: '10px 38px 10px 12px',
                                                            borderRadius: '6px',
                                                            border: '1px solid var(--border-color)',
                                                            backgroundColor: 'var(--surface-color)',
                                                            color: 'var(--text-primary)',
                                                            fontSize: '13.5px'
                                                        }}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                                                        style={{
                                                            position: 'absolute',
                                                            right: '10px',
                                                            top: '50%',
                                                            transform: 'translateY(-50%)',
                                                            background: 'none',
                                                            border: 'none',
                                                            color: 'var(--text-secondary)',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        {showRegConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={handleRegisterGuest}
                                            disabled={authLoading}
                                            className="btn"
                                            style={{
                                                width: '100%',
                                                padding: '12px',
                                                fontSize: '14.5px',
                                                fontWeight: 600,
                                                borderRadius: '6px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '8px',
                                                cursor: authLoading ? 'not-allowed' : 'pointer'
                                            }}
                                        >
                                            {authLoading ? 'Creating Guest Account...' : <><UserPlus size={16} /> Create Account & Continue Booking</>}
                                        </button>
                                    </div>
                                ) : (
                                    /* Tab 2: Sign In */
                                    <div>
                                        <div style={{ marginBottom: '12px' }}>
                                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '12.5px', fontWeight: 600 }}>
                                                Email Address or Mobile Number *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                placeholder="e.g. rahul.sharma@example.com or 9876543210"
                                                value={loginIdentifier}
                                                onChange={(e) => setLoginIdentifier(e.target.value)}
                                                style={{
                                                    width: '100%',
                                                    padding: '10px 12px',
                                                    borderRadius: '6px',
                                                    border: '1px solid var(--border-color)',
                                                    backgroundColor: 'var(--surface-color)',
                                                    color: 'var(--text-primary)',
                                                    fontSize: '13.5px'
                                                }}
                                            />
                                        </div>

                                        <div style={{ marginBottom: '16px' }}>
                                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '12.5px', fontWeight: 600 }}>
                                                Password *
                                            </label>
                                            <div style={{ position: 'relative' }}>
                                                <input
                                                    type={showLoginPassword ? 'text' : 'password'}
                                                    required
                                                    placeholder="••••••••"
                                                    value={loginPassword}
                                                    onChange={(e) => setLoginPassword(e.target.value)}
                                                    style={{
                                                        width: '100%',
                                                        padding: '10px 38px 10px 12px',
                                                        borderRadius: '6px',
                                                        border: '1px solid var(--border-color)',
                                                        backgroundColor: 'var(--surface-color)',
                                                        color: 'var(--text-primary)',
                                                        fontSize: '13.5px'
                                                    }}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                                                    style={{
                                                        position: 'absolute',
                                                        right: '10px',
                                                        top: '50%',
                                                        transform: 'translateY(-50%)',
                                                        background: 'none',
                                                        border: 'none',
                                                        color: 'var(--text-secondary)',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                                </button>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={handleLoginGuest}
                                            disabled={authLoading}
                                            className="btn"
                                            style={{
                                                width: '100%',
                                                padding: '12px',
                                                fontSize: '14.5px',
                                                fontWeight: 600,
                                                borderRadius: '6px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '8px',
                                                cursor: authLoading ? 'not-allowed' : 'pointer'
                                            }}
                                        >
                                            {authLoading ? 'Signing In...' : <><LogIn size={16} /> Sign In & Continue Booking</>}
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            /* CASE 2: GUEST IS LOGGED IN -> DISPLAY VERIFIED ACCOUNT BADGE & PRIMARY GUEST DETAILS */
                            <>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '14px 18px',
                                    backgroundColor: 'rgba(46, 125, 50, 0.08)',
                                    border: '1px solid #c8e6c9',
                                    borderRadius: '8px',
                                    marginBottom: '24px'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{
                                            width: '38px',
                                            height: '38px',
                                            borderRadius: '50%',
                                            backgroundColor: '#2e7d32',
                                            color: '#fff',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: 700,
                                            fontSize: '16px'
                                        }}>
                                            {(currentUser.firstName?.[0] || currentUser.email?.[0] || 'G').toUpperCase()}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 600, fontSize: '14px', color: '#1b5e20', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <ShieldCheck size={16} style={{ color: '#2e7d32' }} />
                                                Booking under: {currentUser.firstName} {currentUser.lastName || ''}
                                            </div>
                                            <div style={{ fontSize: '12.5px', color: '#2e7d32' }}>
                                                {currentUser.email} • {currentUser.phone || 'Phone verified'}
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleSwitchAccount}
                                        style={{
                                            background: 'none',
                                            border: '1px solid #81c784',
                                            color: '#2e7d32',
                                            borderRadius: '6px',
                                            padding: '6px 12px',
                                            fontSize: '12px',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '4px'
                                        }}
                                    >
                                        Switch Account
                                    </button>
                                </div>

                                {/* Section B: Primary Guest Details */}
                                <div style={{ 
                                    marginBottom: '28px', 
                                    padding: '20px', 
                                    borderRadius: '8px', 
                                    backgroundColor: 'var(--background-color)',
                                    border: '1px solid var(--border-color)'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                        <h4 style={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: '8px', 
                                            margin: 0, 
                                            fontSize: '15px', 
                                            color: 'var(--text-primary)' 
                                        }}>
                                            <User size={18} style={{ color: 'var(--primary-color)' }} />
                                            Primary Guest Details (Lead Guest)
                                        </h4>
                                        <span style={{
                                            fontSize: '11px',
                                            fontWeight: 600,
                                            padding: '2px 8px',
                                            borderRadius: '10px',
                                            backgroundColor: 'rgba(211, 47, 47, 0.1)',
                                            color: 'var(--primary-color)'
                                        }}>
                                            Guest 1 (Required)
                                        </span>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '14px' }}>
                                        <div>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', fontWeight: 600, fontSize: '13px' }}>
                                                <User size={14} style={{ color: 'var(--primary-color)' }} />
                                                Full Name *
                                            </label>
                                            <input 
                                                type="text" 
                                                required
                                                placeholder="e.g. Ramesh Kumar"
                                                value={primaryGuest.fullName}
                                                onChange={(e) => setPrimaryGuest({ ...primaryGuest, fullName: e.target.value })}
                                                style={{ 
                                                    width: '100%', 
                                                    padding: '10px 12px', 
                                                    borderRadius: '6px', 
                                                    border: '1px solid var(--border-color)',
                                                    backgroundColor: 'var(--surface-color)',
                                                    color: 'var(--text-primary)',
                                                    fontSize: '14px'
                                                }} 
                                            />
                                        </div>
                                        <div>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', fontWeight: 600, fontSize: '13px' }}>
                                                <Phone size={14} style={{ color: 'var(--primary-color)' }} />
                                                Phone Number *
                                            </label>
                                            <input 
                                                type="tel" 
                                                required
                                                placeholder="e.g. +91 98765 43210"
                                                value={primaryGuest.phone}
                                                onChange={(e) => setPrimaryGuest({ ...primaryGuest, phone: e.target.value })}
                                                style={{ 
                                                    width: '100%', 
                                                    padding: '10px 12px', 
                                                    borderRadius: '6px', 
                                                    border: '1px solid var(--border-color)',
                                                    backgroundColor: 'var(--surface-color)',
                                                    color: 'var(--text-primary)',
                                                    fontSize: '14px'
                                                }} 
                                            />
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: '14px' }}>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', fontWeight: 600, fontSize: '13px' }}>
                                            <Mail size={14} style={{ color: 'var(--primary-color)' }} />
                                            Email Address (for booking confirmation & receipts) *
                                        </label>
                                        <input 
                                            type="email" 
                                            required
                                            placeholder="e.g. ramesh.kumar@example.com"
                                            value={primaryGuest.email}
                                            onChange={(e) => setPrimaryGuest({ ...primaryGuest, email: e.target.value })}
                                            style={{ 
                                                width: '100%', 
                                                padding: '10px 12px', 
                                                borderRadius: '6px', 
                                                border: '1px solid var(--border-color)',
                                                backgroundColor: 'var(--surface-color)',
                                                color: 'var(--text-primary)',
                                                fontSize: '14px'
                                            }} 
                                        />
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                                        <div>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', fontWeight: 600, fontSize: '13px' }}>
                                                <IdCard size={14} style={{ color: 'var(--primary-color)' }} />
                                                Govt ID Proof Type (Optional)
                                            </label>
                                            <select 
                                                value={primaryGuest.idType}
                                                onChange={(e) => setPrimaryGuest({ ...primaryGuest, idType: e.target.value })}
                                                style={{ 
                                                    width: '100%', 
                                                    padding: '10px 12px', 
                                                    borderRadius: '6px', 
                                                    border: '1px solid var(--border-color)',
                                                    backgroundColor: 'var(--surface-color)',
                                                    color: 'var(--text-primary)',
                                                    fontSize: '14px'
                                                }} 
                                            >
                                                {ID_TYPES.map(type => (
                                                    <option key={type} value={type}>{type}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', fontWeight: 600, fontSize: '13px' }}>
                                                <IdCard size={14} style={{ color: 'var(--primary-color)' }} />
                                                ID Number (Optional)
                                            </label>
                                            <input 
                                                type="text" 
                                                placeholder={`e.g. ${primaryGuest.idType === 'Aadhaar Card' ? 'XXXX-XXXX-XXXX (Optional)' : 'ID Number (Optional)'}`}
                                                value={primaryGuest.idNumber}
                                                onChange={(e) => setPrimaryGuest({ ...primaryGuest, idNumber: e.target.value })}
                                                style={{ 
                                                    width: '100%', 
                                                    padding: '10px 12px', 
                                                    borderRadius: '6px', 
                                                    border: '1px solid var(--border-color)',
                                                    backgroundColor: 'var(--surface-color)',
                                                    color: 'var(--text-primary)',
                                                    fontSize: '14px'
                                                }} 
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Section C: Additional Guests */}
                                <div style={{ marginBottom: '28px' }}>
                                    <div style={{ 
                                        display: 'flex', 
                                        justifyContent: 'space-between', 
                                        alignItems: 'center', 
                                        marginBottom: '14px' 
                                    }}>
                                        <div>
                                            <h4 style={{ 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                gap: '8px', 
                                                margin: '0 0 2px', 
                                                fontSize: '15px', 
                                                color: 'var(--text-primary)' 
                                            }}>
                                                <Users size={18} style={{ color: 'var(--primary-color)' }} />
                                                Additional Guests ({additionalGuests.length})
                                            </h4>
                                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                                Total Guests: {totalGuestsCount} / {capacity} max
                                            </span>
                                        </div>

                                        {canAddMoreGuests ? (
                                            <button
                                                type="button"
                                                onClick={handleAddGuest}
                                                style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    padding: '8px 14px',
                                                    borderRadius: '6px',
                                                    border: '1px solid var(--primary-color)',
                                                    backgroundColor: 'rgba(211, 47, 47, 0.08)',
                                                    color: 'var(--primary-color)',
                                                    fontWeight: 600,
                                                    fontSize: '13px',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.2s ease'
                                                }}
                                            >
                                                <UserPlus size={15} /> + Add Guest
                                            </button>
                                        ) : (
                                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                                Max Room Capacity Reached
                                            </span>
                                        )}
                                    </div>

                                    {/* Additional Guests List */}
                                    <AnimatePresence>
                                        {additionalGuests.map((guest, idx) => (
                                            <motion.div
                                                key={guest.id}
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                transition={{ duration: 0.25 }}
                                                style={{
                                                    padding: '18px',
                                                    borderRadius: '8px',
                                                    backgroundColor: 'var(--background-color)',
                                                    border: '1px solid var(--border-color)',
                                                    marginBottom: '14px'
                                                }}
                                            >
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                                    <span style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                                                        Guest {idx + 2} Details
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveGuest(guest.id)}
                                                        style={{
                                                            background: 'none',
                                                            border: 'none',
                                                            color: '#d32f2f',
                                                            cursor: 'pointer',
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '4px',
                                                            fontSize: '12px',
                                                            fontWeight: 500
                                                        }}
                                                    >
                                                        <Trash2 size={14} /> Remove
                                                    </button>
                                                </div>

                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '12px' }}>
                                                    <div>
                                                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '12.5px', fontWeight: 600 }}>
                                                            Guest Name *
                                                        </label>
                                                        <input 
                                                            type="text" 
                                                            required
                                                            placeholder="Full Name"
                                                            value={guest.fullName}
                                                            onChange={(e) => handleAdditionalGuestChange(guest.id, 'fullName', e.target.value)}
                                                            style={{ 
                                                                width: '100%', 
                                                                padding: '9px 12px', 
                                                                borderRadius: '6px', 
                                                                border: '1px solid var(--border-color)',
                                                                backgroundColor: 'var(--surface-color)',
                                                                color: 'var(--text-primary)',
                                                                fontSize: '13.5px'
                                                            }} 
                                                        />
                                                    </div>
                                                    <div>
                                                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '12.5px', fontWeight: 600 }}>
                                                            Phone Number (Optional)
                                                        </label>
                                                        <input 
                                                            type="tel" 
                                                            placeholder="Mobile Number"
                                                            value={guest.phone || ''}
                                                            onChange={(e) => handleAdditionalGuestChange(guest.id, 'phone', e.target.value)}
                                                            style={{ 
                                                                width: '100%', 
                                                                padding: '9px 12px', 
                                                                borderRadius: '6px', 
                                                                border: '1px solid var(--border-color)',
                                                                backgroundColor: 'var(--surface-color)',
                                                                color: 'var(--text-primary)',
                                                                fontSize: '13.5px'
                                                            }} 
                                                        />
                                                    </div>
                                                </div>

                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                                                    <div>
                                                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '12.5px', fontWeight: 600 }}>
                                                            ID Proof Type (Optional)
                                                        </label>
                                                        <select 
                                                            value={guest.idType}
                                                            onChange={(e) => handleAdditionalGuestChange(guest.id, 'idType', e.target.value)}
                                                            style={{ 
                                                                width: '100%', 
                                                                padding: '9px 12px', 
                                                                borderRadius: '6px', 
                                                                border: '1px solid var(--border-color)',
                                                                backgroundColor: 'var(--surface-color)',
                                                                color: 'var(--text-primary)',
                                                                fontSize: '13.5px'
                                                            }} 
                                                        >
                                                            {ID_TYPES.map(type => (
                                                                <option key={type} value={type}>{type}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '12.5px', fontWeight: 600 }}>
                                                            ID Proof Number (Optional)
                                                        </label>
                                                        <input 
                                                            type="text" 
                                                            placeholder="ID Number (Optional)"
                                                            value={guest.idNumber}
                                                            onChange={(e) => handleAdditionalGuestChange(guest.id, 'idNumber', e.target.value)}
                                                            style={{ 
                                                                width: '100%', 
                                                                padding: '9px 12px', 
                                                                borderRadius: '6px', 
                                                                border: '1px solid var(--border-color)',
                                                                backgroundColor: 'var(--surface-color)',
                                                                color: 'var(--text-primary)',
                                                                fontSize: '13.5px'
                                                            }} 
                                                        />
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>

                                    {additionalGuests.length === 0 && (
                                        <div style={{ 
                                            padding: '14px', 
                                            borderRadius: '6px', 
                                            border: '1px dashed var(--border-color)', 
                                            textAlign: 'center',
                                            color: 'var(--text-secondary)',
                                            fontSize: '13px'
                                        }}>
                                            Traveling with more people? Click <strong>+ Add Guest</strong> above to record their details (Up to {capacity} guests total).
                                        </div>
                                    )}
                                </div>

                                {/* Submit button */}
                                <button 
                                    type="submit"
                                    className="btn" 
                                    style={{ 
                                        width: '100%', 
                                        padding: '14px', 
                                        fontSize: '16px',
                                        fontWeight: 600,
                                        borderRadius: '6px'
                                    }}
                                >
                                    Proceed to Review & Pay
                                </button>
                            </>
                        )}
                    </motion.form>
                )}

                {step === 2 && (
                    <motion.div
                        key="step2"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ duration: 0.25 }}
                    >
                        {/* Booking Summary */}
                        <div style={{ 
                            padding: '20px', 
                            backgroundColor: 'var(--background-color)', 
                            borderRadius: '8px', 
                            marginBottom: '20px',
                            border: '1px solid var(--border-color)'
                        }}>
                            <h4 style={{ margin: '0 0 14px', fontSize: '15px', color: 'var(--text-primary)' }}>
                                Stay & Room Summary
                            </h4>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13.5px' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>Room Category:</span>
                                <strong>{categoryName}</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13.5px' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>Room Number:</span>
                                <span style={{ color: '#2e7d32', fontWeight: 600 }}>Assigned at check-in by hotel staff</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13.5px' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>Dates:</span>
                                <span>{checkIn} to {checkOut} ({nights} night{nights > 1 ? 's' : ''})</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13.5px' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>Total Guests:</span>
                                <span>{totalGuestsCount} Guest{totalGuestsCount > 1 ? 's' : ''}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13.5px' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>Nightly Rate:</span>
                                <span>₹{baseRate} × {nights}</span>
                            </div>
                            <div style={{ 
                                borderTop: '1px solid var(--border-color)', 
                                paddingTop: '10px', 
                                marginTop: '12px',
                                display: 'flex', 
                                justifyContent: 'space-between', 
                                fontSize: '16px' 
                            }}>
                                <strong>Total Amount Due:</strong>
                                <strong style={{ color: 'var(--primary-color)', fontSize: '1.25rem' }}>₹{totalAmount}</strong>
                            </div>
                        </div>

                        {/* Guest Details Verification Card */}
                        <div style={{ 
                            padding: '20px', 
                            backgroundColor: 'var(--background-color)', 
                            borderRadius: '8px', 
                            marginBottom: '24px',
                            border: '1px solid var(--border-color)'
                        }}>
                            <h4 style={{ margin: '0 0 14px', fontSize: '15px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <ShieldCheck size={18} style={{ color: '#2e7d32' }} />
                                Registered Guest Identification
                            </h4>

                            {/* Primary Guest */}
                            <div style={{
                                padding: '12px 14px',
                                backgroundColor: 'var(--surface-color)',
                                borderRadius: '6px',
                                border: '1px solid var(--border-color)',
                                marginBottom: '10px'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                    <span style={{ fontWeight: 600, fontSize: '14px' }}>
                                        {primaryGuest.fullName}
                                    </span>
                                    <span style={{ fontSize: '11px', color: 'var(--primary-color)', fontWeight: 600 }}>
                                        Lead Guest
                                    </span>
                                </div>
                                <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                                    <div>📞 {primaryGuest.phone} • ✉️ {primaryGuest.email}</div>
                                    <div style={{ marginTop: '2px' }}>
                                        {primaryGuest.idNumber?.trim() ? (
                                            <span>🪪 {primaryGuest.idType}: <strong>{primaryGuest.idNumber.trim()}</strong></span>
                                        ) : (
                                            <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: '12px' }}>
                                                🪪 ID Proof: Optional (present at check-in)
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Additional Guests */}
                            {additionalGuests.map((g, idx) => (
                                <div key={g.id} style={{
                                    padding: '10px 14px',
                                    backgroundColor: 'var(--surface-color)',
                                    borderRadius: '6px',
                                    border: '1px solid var(--border-color)',
                                    marginBottom: '8px'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                                        <span style={{ fontWeight: 600, fontSize: '13.5px' }}>
                                            {g.fullName}
                                        </span>
                                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                                            Guest {idx + 2}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                        {g.phone && <span>📞 {g.phone} • </span>}
                                        {g.idNumber?.trim() ? (
                                            <span>🪪 {g.idType}: <strong>{g.idNumber.trim()}</strong></span>
                                        ) : (
                                            <span style={{ fontStyle: 'italic', color: 'var(--text-secondary)' }}>🪪 ID Proof: Optional</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* PAYMENT DECISION SECTION (ADMIN DECIDES IF PAID OR PENDING) */}
                        {isAdmin ? (
                            <div style={{
                                padding: '18px 20px',
                                backgroundColor: 'var(--background-color)',
                                borderRadius: '8px',
                                marginBottom: '22px',
                                border: '2px solid var(--primary-color)'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{
                                            backgroundColor: 'var(--primary-color)',
                                            color: '#fff',
                                            fontSize: '10.5px',
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            padding: '2px 8px',
                                            borderRadius: '4px',
                                            letterSpacing: '0.5px'
                                        }}>
                                            Admin Action
                                        </span>
                                        <h4 style={{ margin: 0, fontSize: '15px', color: 'var(--text-primary)' }}>
                                            Payment Decision
                                        </h4>
                                    </div>
                                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                        Total: <strong style={{ color: 'var(--primary-color)' }}>₹{totalAmount}</strong>
                                    </span>
                                </div>
                                <p style={{ margin: '0 0 14px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                                    As administrator, specify if the guest's payment of <strong>₹{totalAmount}</strong> is already collected or pending:
                                </p>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                                    {/* Option 1: Paid */}
                                    <div 
                                        onClick={() => setAdminPaymentStatus('paid')}
                                        style={{
                                            padding: '12px 14px',
                                            borderRadius: '8px',
                                            border: `2px solid ${adminPaymentStatus === 'paid' ? '#2e7d32' : 'var(--border-color)'}`,
                                            backgroundColor: adminPaymentStatus === 'paid' ? 'rgba(46, 125, 50, 0.08)' : 'var(--surface-color)',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease',
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: '10px'
                                        }}
                                    >
                                        <input 
                                            type="radio" 
                                            name="adminPaymentDecision" 
                                            id="admin-pay-paid" 
                                            checked={adminPaymentStatus === 'paid'} 
                                            onChange={() => setAdminPaymentStatus('paid')}
                                            style={{ marginTop: '3px', cursor: 'pointer' }}
                                        />
                                        <div>
                                            <label htmlFor="admin-pay-paid" style={{ fontWeight: 700, fontSize: '13.5px', color: '#2e7d32', cursor: 'pointer', display: 'block' }}>
                                                Mark as Paid
                                            </label>
                                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>
                                                Amount collected in full (Cash / UPI / Card).
                                            </span>
                                        </div>
                                    </div>

                                    {/* Option 2: Pending */}
                                    <div 
                                        onClick={() => setAdminPaymentStatus('pending')}
                                        style={{
                                            padding: '12px 14px',
                                            borderRadius: '8px',
                                            border: `2px solid ${adminPaymentStatus === 'pending' ? '#e65100' : 'var(--border-color)'}`,
                                            backgroundColor: adminPaymentStatus === 'pending' ? 'rgba(230, 81, 0, 0.08)' : 'var(--surface-color)',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease',
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: '10px'
                                        }}
                                    >
                                        <input 
                                            type="radio" 
                                            name="adminPaymentDecision" 
                                            id="admin-pay-pending" 
                                            checked={adminPaymentStatus === 'pending'} 
                                            onChange={() => setAdminPaymentStatus('pending')}
                                            style={{ marginTop: '3px', cursor: 'pointer' }}
                                        />
                                        <div>
                                            <label htmlFor="admin-pay-pending" style={{ fontWeight: 700, fontSize: '13.5px', color: '#e65100', cursor: 'pointer', display: 'block' }}>
                                                Mark as Pending
                                            </label>
                                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>
                                                Payment due upon check-in / arrival.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div style={{
                                padding: '16px 18px',
                                backgroundColor: 'var(--background-color)',
                                borderRadius: '8px',
                                marginBottom: '22px',
                                border: '1px solid var(--border-color)',
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '12px'
                            }}>
                                <Clock size={20} style={{ color: '#e65100', marginTop: '2px', flexShrink: 0 }} />
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)', marginBottom: '3px' }}>
                                        Payment Decided by Hotel Administration
                                    </div>
                                    <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                                        This booking will be created with status <strong>Pending</strong>. Hotel administration verifies and marks payment upon check-in or via front-desk collection.
                                    </p>
                                </div>
                            </div>
                        )}

                        <button 
                            className="btn" 
                            onClick={handlePayment} 
                            disabled={loading} 
                            style={{ 
                                width: '100%', 
                                padding: '14px', 
                                fontSize: '16px', 
                                fontWeight: 600,
                                marginBottom: '12px',
                                borderRadius: '6px'
                            }}
                        >
                            {loading 
                                ? 'Processing Reservation...' 
                                : isAdmin 
                                    ? (adminPaymentStatus === 'paid' 
                                        ? `Confirm Booking & Mark as Paid (₹${totalAmount})` 
                                        : `Confirm Booking & Mark as Pending (₹${totalAmount})`)
                                    : `Confirm Reservation (Pay on Arrival ₹${totalAmount})`
                            }
                        </button>

                        <button 
                            onClick={() => setStep(1)}
                            style={{
                                width: '100%',
                                background: 'none',
                                border: 'none',
                                color: 'var(--text-secondary)',
                                padding: '8px',
                                cursor: 'pointer',
                                fontSize: '13.5px',
                                fontWeight: 500
                            }}
                        >
                            ← Edit Guest Details or Dates
                        </button>
                    </motion.div>
                )}

                {step === 3 && (
                    <motion.div 
                        key="step3"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4, type: 'spring' }}
                        style={{ textAlign: 'center', padding: '15px 0' }}
                    >
                        <CheckCircle size={56} style={{ color: '#4caf50', margin: '0 auto 16px' }} />
                        <h3 style={{ fontSize: '24px', marginBottom: '8px', color: 'var(--text-primary)' }}>
                            Booking Confirmed!
                        </h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '20px', fontSize: '14.5px' }}>
                            Thank you, <strong>{primaryGuest.fullName}</strong>! Your reservation for <strong>{categoryName}</strong> is successfully confirmed for {totalGuestsCount} guest{totalGuestsCount > 1 ? 's' : ''}.
                        </p>
                        
                        <div style={{
                            padding: '16px 24px',
                            backgroundColor: 'var(--background-color)',
                            borderRadius: '8px',
                            display: 'inline-block',
                            margin: '0 auto 24px',
                            border: '1px dashed var(--border-color)',
                            textAlign: 'left'
                        }}>
                            <div style={{ marginBottom: '8px' }}>
                                <span style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', textTransform: 'uppercase' }}>
                                    Booking Reference
                                </span>
                                <span style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--primary-color)', letterSpacing: '1px' }}>
                                    {bookingRef || `BKG-${Date.now().toString().slice(-8)}`}
                                </span>
                            </div>
                            <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <div><strong>Category:</strong> {categoryName}</div>
                                <div><strong>Room Allocation:</strong> <span style={{ color: '#2e7d32', fontWeight: 600 }}>Assigned at check-in by hotel staff</span></div>
                                <div><strong>Check-in:</strong> {checkIn} • <strong>Check-out:</strong> {checkOut}</div>
                                <div><strong>Primary Guest:</strong> {primaryGuest.fullName} ({primaryGuest.phone})</div>
                                <div><strong>Total Guests:</strong> {totalGuestsCount}</div>
                            </div>
                            <div style={{ 
                                marginTop: '10px', 
                                paddingTop: '8px', 
                                borderTop: '1px solid var(--border-color)',
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'space-between'
                            }}>
                                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Payment Status:</span>
                                <span style={{
                                    fontSize: '11.5px',
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    padding: '2px 8px',
                                    borderRadius: '10px',
                                    backgroundColor: confirmedPaymentStatus === 'paid' ? '#e8f5e9' : '#fff3e0',
                                    color: confirmedPaymentStatus === 'paid' ? '#2e7d32' : '#e65100',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                }}>
                                    {confirmedPaymentStatus === 'paid' ? '✓ Paid' : '⏱ Pending'}
                                </span>
                            </div>
                        </div>

                        <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginBottom: '30px' }}>
                            A confirmation invoice and WhatsApp check-in guide have been sent to <strong>{primaryGuest.email}</strong> and <strong>{primaryGuest.phone}</strong>.
                        </p>

                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <Link to="/guest-dashboard" className="btn" style={{ padding: '10px 20px' }}>
                                {t.nav.myBookings}
                            </Link>
                            <Link to="/rooms" style={{ 
                                padding: '10px 20px', 
                                border: '1px solid var(--border-color)', 
                                borderRadius: '4px',
                                color: 'var(--text-primary)',
                                fontWeight: 500
                            }}>
                                Browse More Rooms
                            </Link>
                            <Link to="/" style={{ 
                                padding: '10px 20px', 
                                border: '1px solid var(--border-color)', 
                                borderRadius: '4px',
                                color: 'var(--text-primary)',
                                fontWeight: 500
                            }}>
                                Back to Home
                            </Link>
                        </div>
                    </motion.div>
                )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
};

export default BookingFlow;
