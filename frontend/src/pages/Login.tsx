import { useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';
import { Eye, EyeOff, Flower2, ShieldCheck } from 'lucide-react';
import { BRAND, SHOW_DEV_TOOLS } from '../config/brand';
import { SITE_MEDIA_DEFAULTS, readCachedSettings, siteMediaApi } from '../services/siteMedia';

const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '11px 14px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--c-border)',
    backgroundColor: 'var(--c-surface)',
    color: 'var(--c-text)',
    fontSize: 14,
    transition: 'border-color var(--ease)'
};

const Login = () => {
    const [mode, setMode] = useState<'login' | 'register'>('login');

    // Login state
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    // Register state
    const [regFirstName, setRegFirstName] = useState('');
    const [regLastName, setRegLastName] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPhone, setRegPhone] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [showRegPassword, setShowRegPassword] = useState(false);

    // Feedback state
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [forgotHint, setForgotHint] = useState(false);
    const [loginBgImage, setLoginBgImage] = useState(() => readCachedSettings().loginBgImage || SITE_MEDIA_DEFAULTS.loginBgImage);

    useEffect(() => {
        siteMediaApi.getSettings().then(s => {
            if (s.loginBgImage) setLoginBgImage(s.loginBgImage);
        });
    }, []);

    const handleLogin = async (e: FormEvent) => {
        e.preventDefault();
        const cleanIdentifier = identifier.trim();
        const cleanPassword = password.trim();

        if (!cleanIdentifier) {
            setError('Please enter your email address or mobile number.');
            return;
        }
        if (!cleanPassword) {
            setError('Please enter your password.');
            return;
        }

        setLoading(true);
        setError('');
        setSuccessMsg('');
        setForgotHint(false);

        try {
            const res = await axios.post('http://localhost:5002/api/auth/login', {
                identifier: cleanIdentifier,
                password: cleanPassword
            });

            if (res.data?.token) {
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('user', JSON.stringify(res.data.user));
                window.dispatchEvent(new Event('auth-change'));
                setSuccessMsg('Signed in successfully. Redirecting…');

                setTimeout(() => {
                    const userRole = res.data.user?.role;
                    const redirectUrl = new URLSearchParams(window.location.search).get('redirect');
                    if (redirectUrl) {
                        window.location.href = redirectUrl;
                    } else if (['admin', 'super_admin', 'sub_admin'].includes(userRole)) {
                        window.location.href = '/admin';
                    } else {
                        window.location.href = '/guest-dashboard';
                    }
                }, 400);
            } else {
                setError('Unexpected response from server. Please try again.');
            }
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Login failed. Please verify your email/mobile and password.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e: FormEvent) => {
        e.preventDefault();
        const fName = regFirstName.trim();
        const lName = regLastName.trim();
        const mail = regEmail.trim();
        const ph = regPhone.trim();
        const pass = regPassword.trim();

        if (!fName || !mail || !ph || !pass) {
            setError('Please fill in all required fields.');
            return;
        }
        if (pass.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        setLoading(true);
        setError('');
        setSuccessMsg('');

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
                setSuccessMsg('Account created successfully. Redirecting…');

                setTimeout(() => {
                    const redirectUrl = new URLSearchParams(window.location.search).get('redirect');
                    window.location.href = redirectUrl || '/guest-dashboard';
                }, 500);
            } else {
                setSuccessMsg('Registration successful. Please sign in with your password.');
                setMode('login');
                setIdentifier(mail);
            }
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Registration failed. Please check your details and try again.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleFillAdminCredentials = () => {
        setMode('login');
        setIdentifier('admin@addyhotel.com');
        setPassword('admin123');
        setError('');
    };

    const handleInstantAdminLogin = () => {
        localStorage.setItem('token', 'mock-admin-token-direct');
        localStorage.setItem('user', JSON.stringify({
            id: 1,
            email: 'admin@addyhotel.com',
            role: 'admin',
            firstName: 'Super',
            lastName: 'Admin'
        }));
        window.dispatchEvent(new Event('auth-change'));
        window.location.href = '/admin';
    };

    return (
        <section className="auth-split" aria-label="Account access">
            {/* Left calm temple visual panel */}
            <div className="auth-visual">
                <img
                    src={loginBgImage}
                    alt={`${BRAND.name} sacred Braj temple view`}
                    width={1200}
                    height={900}
                />

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className="brand-mark" style={{ color: 'var(--c-gold)', borderColor: 'rgba(200, 162, 74, 0.55)' }}>
                        <Flower2 size={18} />
                    </span>
                    <span className="brand-name" style={{ color: '#fff', fontSize: 22 }}>{BRAND.name}</span>
                </div>

                <div style={{ maxWidth: 440, margin: 'auto 0' }}>
                    <h1 style={{ fontSize: 'clamp(2.2rem, 4vw, 3.2rem)', color: '#fff', marginBottom: 14 }}>
                        {mode === 'login' ? 'Welcome back to the front desk' : `Join ${BRAND.name}`}
                    </h1>
                    <p style={{ fontSize: 15, opacity: 0.88, lineHeight: 1.65 }}>
                        {mode === 'login'
                            ? 'Manage bookings, rooms and payments across Gokul, Mathura and Vrindavan.'
                            : 'Create a guest account to view upcoming stays, download receipts and book faster.'}
                    </p>
                </div>

                <div style={{ fontSize: 12, letterSpacing: '0.18em', textTransform: 'uppercase', opacity: 0.7 }}>
                    {BRAND.tagline}
                </div>
            </div>

            {/* Right form panel */}
            <div className="auth-panel">
                <div className="card" style={{ width: '100%', maxWidth: 430, padding: '36px 32px', boxShadow: 'var(--shadow)' }}>
                    <h2 style={{ fontSize: '2rem', color: 'var(--c-text)', marginBottom: 6 }}>
                        {mode === 'login' ? 'Sign in' : 'Create account'}
                    </h2>
                    <p className="muted" style={{ fontSize: 13.5, marginBottom: 24 }}>
                        {mode === 'login'
                            ? 'Enter your registered email or phone number and password.'
                            : `Register as a guest at ${BRAND.name}.`}
                    </p>

                    {/* Segmented Mode Tabs */}
                    <div
                        role="tablist"
                        aria-label="Authentication mode"
                        style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: 4,
                            background: 'var(--c-sand)',
                            padding: 4,
                            borderRadius: 'var(--radius-sm)',
                            marginBottom: 24
                        }}
                    >
                        <button
                            type="button"
                            role="tab"
                            aria-selected={mode === 'login'}
                            onClick={() => { setMode('login'); setError(''); setSuccessMsg(''); setForgotHint(false); }}
                            style={{
                                padding: '9px 12px',
                                borderRadius: 6,
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: 13.5,
                                fontWeight: mode === 'login' ? 600 : 500,
                                background: mode === 'login' ? 'var(--c-surface)' : 'transparent',
                                color: mode === 'login' ? 'var(--c-maroon)' : 'var(--c-text-muted)',
                                boxShadow: mode === 'login' ? 'var(--shadow-sm)' : 'none',
                                transition: 'all var(--ease)'
                            }}
                        >
                            Sign in
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={mode === 'register'}
                            onClick={() => { setMode('register'); setError(''); setSuccessMsg(''); setForgotHint(false); }}
                            style={{
                                padding: '9px 12px',
                                borderRadius: 6,
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: 13.5,
                                fontWeight: mode === 'register' ? 600 : 500,
                                background: mode === 'register' ? 'var(--c-surface)' : 'transparent',
                                color: mode === 'register' ? 'var(--c-maroon)' : 'var(--c-text-muted)',
                                boxShadow: mode === 'register' ? 'var(--shadow-sm)' : 'none',
                                transition: 'all var(--ease)'
                            }}
                        >
                            Register
                        </button>
                    </div>

                    {/* Feedback Alerts */}
                    {error && (
                        <div
                            role="alert"
                            style={{
                                background: 'var(--c-danger-soft)',
                                color: 'var(--c-danger)',
                                border: '1px solid var(--c-border)',
                                borderRadius: 'var(--radius-sm)',
                                padding: '10px 14px',
                                fontSize: 13,
                                marginBottom: 18
                            }}
                        >
                            {error}
                        </div>
                    )}

                    {successMsg && (
                        <div
                            role="status"
                            style={{
                                background: 'var(--c-success-soft)',
                                color: 'var(--c-success)',
                                border: '1px solid var(--c-border)',
                                borderRadius: 'var(--radius-sm)',
                                padding: '10px 14px',
                                fontSize: 13,
                                marginBottom: 18
                            }}
                        >
                            {successMsg}
                        </div>
                    )}

                    {forgotHint && (
                        <div
                            style={{
                                background: 'var(--c-gold-soft)',
                                color: 'var(--c-text)',
                                border: '1px solid var(--c-border)',
                                borderRadius: 'var(--radius-sm)',
                                padding: '10px 14px',
                                fontSize: 12.5,
                                marginBottom: 18,
                                lineHeight: 1.5
                            }}
                        >
                            To reset your password, contact our front desk at{' '}
                            <a href={BRAND.phoneHref} style={{ fontWeight: 600 }}>{BRAND.phone}</a> or ask your property&apos;s super admin.
                        </div>
                    )}

                    {mode === 'login' ? (
                        <form onSubmit={handleLogin}>
                            <div style={{ marginBottom: 16 }}>
                                <label htmlFor="login-identifier" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                                    Email or mobile number
                                </label>
                                <input
                                    id="login-identifier"
                                    type="text"
                                    required
                                    autoFocus
                                    autoComplete="username"
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    placeholder="you@example.com"
                                    style={inputStyle}
                                />
                            </div>

                            <div style={{ marginBottom: 22 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                                    <label htmlFor="login-password" style={{ fontSize: 13, fontWeight: 600 }}>
                                        Password
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => setForgotHint(prev => !prev)}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            padding: 0,
                                            fontSize: 12.5,
                                            fontWeight: 500,
                                            color: 'var(--c-maroon)',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        Forgot password?
                                    </button>
                                </div>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        id="login-password"
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        autoComplete="current-password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        style={{ ...inputStyle, paddingRight: 42 }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(s => !s)}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        style={{
                                            position: 'absolute',
                                            right: 12,
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            background: 'none',
                                            border: 'none',
                                            color: 'var(--c-text-muted)',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            padding: 4
                                        }}
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="btn"
                                style={{ width: '100%', padding: '12px 18px', borderRadius: 'var(--radius-sm)' }}
                            >
                                {loading ? 'Signing in…' : 'Sign in'}
                            </button>

                            <p className="muted" style={{ textAlign: 'center', fontSize: 12.5, marginTop: 18 }}>
                                Need access? Ask your property&apos;s super admin to add you.
                            </p>

                            {/* Development-only shortcuts — stripped from production builds */}
                            {SHOW_DEV_TOOLS && (
                                <details
                                    style={{
                                        marginTop: 22,
                                        padding: '12px 14px',
                                        borderRadius: 'var(--radius-sm)',
                                        background: 'var(--c-sand)',
                                        border: '1px dashed var(--c-border)',
                                        fontSize: 12
                                    }}
                                >
                                    <summary style={{ cursor: 'pointer', fontWeight: 600, color: 'var(--c-text)', display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <ShieldCheck size={14} color="var(--c-maroon)" />
                                        Dev-only admin shortcuts
                                    </summary>
                                    <div className="muted" style={{ marginTop: 10, display: 'grid', gap: 8 }}>
                                        <div>
                                            Demo email: <code>admin@addyhotel.com</code> · Pass: <code>admin123</code>
                                        </div>
                                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                            <button type="button" onClick={handleFillAdminCredentials} className="btn-outline" style={{ padding: '5px 12px', fontSize: 12 }}>
                                                Fill admin demo
                                            </button>
                                            <button type="button" onClick={handleInstantAdminLogin} className="btn-outline" style={{ padding: '5px 12px', fontSize: 12 }}>
                                                Direct super admin login
                                            </button>
                                        </div>
                                    </div>
                                </details>
                            )}
                        </form>
                    ) : (
                        <form onSubmit={handleRegister}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                                <div>
                                    <label htmlFor="reg-first" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                                        First name *
                                    </label>
                                    <input
                                        id="reg-first"
                                        type="text"
                                        required
                                        value={regFirstName}
                                        onChange={(e) => setRegFirstName(e.target.value)}
                                        placeholder="Ramesh"
                                        style={inputStyle}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="reg-last" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                                        Last name
                                    </label>
                                    <input
                                        id="reg-last"
                                        type="text"
                                        value={regLastName}
                                        onChange={(e) => setRegLastName(e.target.value)}
                                        placeholder="Sharma"
                                        style={inputStyle}
                                    />
                                </div>
                            </div>

                            <div style={{ marginBottom: 14 }}>
                                <label htmlFor="reg-email" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                                    Email address *
                                </label>
                                <input
                                    id="reg-email"
                                    type="email"
                                    required
                                    autoComplete="email"
                                    value={regEmail}
                                    onChange={(e) => setRegEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    style={inputStyle}
                                />
                            </div>

                            <div style={{ marginBottom: 14 }}>
                                <label htmlFor="reg-phone" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                                    Mobile number *
                                </label>
                                <input
                                    id="reg-phone"
                                    type="tel"
                                    required
                                    autoComplete="tel"
                                    value={regPhone}
                                    onChange={(e) => setRegPhone(e.target.value)}
                                    placeholder="10-digit mobile number"
                                    style={inputStyle}
                                />
                            </div>

                            <div style={{ marginBottom: 22 }}>
                                <label htmlFor="reg-password" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                                    Password (min. 6 characters) *
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        id="reg-password"
                                        type={showRegPassword ? 'text' : 'password'}
                                        required
                                        minLength={6}
                                        autoComplete="new-password"
                                        value={regPassword}
                                        onChange={(e) => setRegPassword(e.target.value)}
                                        placeholder="Create a password"
                                        style={{ ...inputStyle, paddingRight: 42 }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowRegPassword(s => !s)}
                                        aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                                        style={{
                                            position: 'absolute',
                                            right: 12,
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            background: 'none',
                                            border: 'none',
                                            color: 'var(--c-text-muted)',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            padding: 4
                                        }}
                                    >
                                        {showRegPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="btn"
                                style={{ width: '100%', padding: '12px 18px', borderRadius: 'var(--radius-sm)' }}
                            >
                                {loading ? 'Creating account…' : 'Create account'}
                            </button>

                            <p className="muted" style={{ textAlign: 'center', fontSize: 12.5, marginTop: 18 }}>
                                Already have an account?{' '}
                                <button
                                    type="button"
                                    onClick={() => { setMode('login'); setError(''); setSuccessMsg(''); }}
                                    style={{ background: 'none', border: 'none', color: 'var(--c-maroon)', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                                >
                                    Sign in
                                </button>
                            </p>
                        </form>
                    )}
                </div>
            </div>
        </section>
    );
};

export default Login;
