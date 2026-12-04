import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Moon, Sun, Phone, Flower2, ShieldCheck, CalendarCheck, Globe } from 'lucide-react';
import { BRAND } from '../config/brand';
import { LANGUAGES, useLanguage, type Language } from '../i18n/LanguageContext';

export const AnnouncementBar: React.FC = () => {
    const { t } = useLanguage();
    const [open, setOpen] = useState(() => sessionStorage.getItem('announce-closed') !== '1');
    if (!open) return null;
    return (
        <div className="announcement" role="region" aria-label="Announcement">
            {t.brand.announcement}
            <button aria-label="Dismiss announcement" onClick={() => { sessionStorage.setItem('announce-closed', '1'); setOpen(false); }}>
                <X size={14} />
            </button>
        </div>
    );
};

export interface HeaderUser { firstName?: string; email: string; role: string; }

interface SiteHeaderProps {
    user: HeaderUser | null;
    isAdmin: boolean;
    isDarkMode: boolean;
    onToggleTheme: () => void;
    onLogout: () => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({ user, isAdmin, isDarkMode, onToggleTheme, onLogout }) => {
    const location = useLocation();
    const { language, setLanguage, t } = useLanguage();
    const isHome = location.pathname === '/';
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    const links = [
        { to: '/', label: t.nav.home, end: true },
        { to: '/#our-properties', label: t.nav.ourProperties, hash: true },
        { to: '/rooms', label: t.nav.rooms },
        { to: '/contact', label: t.nav.contact }
    ];

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 40);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => setMenuOpen(false), [location.pathname, location.hash]);

    const transparent = isHome && !scrolled;
    const cls = `site-header ${transparent ? 'transparent overlay' : 'frosted'}${isHome && scrolled ? ' overlay' : ''}`;

    const renderLink = (l: typeof links[number]) => l.hash ? (
        <a key={l.to} href={l.to} className={location.hash && l.to.endsWith(location.hash) ? 'active' : ''}>{l.label}</a>
    ) : (
        <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive && !location.hash ? 'active' : '')}>{l.label}</NavLink>
    );

    return (
        <>
            <header className={cls}>
                <div className="site-header-inner">
                    <Link to="/" className="brand" aria-label={`${t.brand.name} home`}>
                        <span className="brand-mark"><Flower2 size={18} /></span>
                        <span>
                            <span className="brand-name" style={{ display: 'block' }}>{t.brand.name}</span>
                            <span className="brand-tagline">{t.brand.tagline}</span>
                        </span>
                    </Link>

                    <nav className="nav-main" aria-label="Primary">{links.map(renderLink)}</nav>

                    <div className="nav-actions">
                        <a href={BRAND.phoneHref} className="phone desktop-only"><Phone size={14} /> {BRAND.phone}</a>
                        {user && !isAdmin && (
                            <Link to="/guest-dashboard" className="text-link desktop-only"><CalendarCheck size={14} /> {t.nav.myBookings}</Link>
                        )}
                        {isAdmin && (
                            <Link to="/admin" className="text-link desktop-only"><ShieldCheck size={14} /> {t.nav.admin}</Link>
                        )}
                        {user ? (
                            <span className="desktop-only" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                                <span className="role-badge">{user.role.replace('_', ' ')}</span>
                                <button onClick={onLogout} className="text-link" style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: 13.5 }}>{t.nav.logout}</button>
                            </span>
                        ) : (
                            <Link to="/login" className="text-link desktop-only">{t.nav.login}</Link>
                        )}
                        <Link to="/rooms" className="btn desktop-only" style={{ padding: '9px 20px' }}>{t.nav.bookNow}</Link>

                        {/* Language Switcher */}
                        <label
                            aria-label={t.nav.language}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                                padding: '5px 10px',
                                borderRadius: 'var(--radius-pill)',
                                border: transparent ? '1px solid rgba(255,255,255,0.45)' : '1px solid var(--c-border)',
                                background: transparent ? 'rgba(28, 22, 18, 0.25)' : 'var(--c-surface)',
                                color: transparent ? '#fff' : 'var(--c-text)',
                                fontSize: 12.5,
                                cursor: 'pointer'
                            }}
                        >
                            <Globe size={13} />
                            <select
                                aria-label={t.nav.language}
                                value={language}
                                onChange={(e) => setLanguage(e.target.value as Language)}
                                style={{
                                    border: 'none',
                                    background: 'transparent',
                                    color: 'inherit',
                                    fontSize: 12.5,
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                    outline: 'none'
                                }}
                            >
                                {LANGUAGES.map((l) => (
                                    <option key={l.code} value={l.code} style={{ color: '#2B2623', background: '#FFFFFF' }}>
                                        {l.native}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <button className="icon-btn" onClick={onToggleTheme} aria-label="Toggle dark mode">
                            {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
                        </button>
                        <button className="icon-btn hamburger" onClick={() => setMenuOpen(true)} aria-label="Open menu">
                            <Menu size={18} />
                        </button>
                    </div>
                </div>
            </header>

            {menuOpen && (
                <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                        <span className="brand-name">{t.brand.name}</span>
                        <button className="icon-btn" style={{ borderColor: 'var(--c-border)' }} onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={18} /></button>
                    </div>
                    {links.map(renderLink)}
                    {user && !isAdmin && <Link to="/guest-dashboard">{t.nav.myBookings}</Link>}
                    {isAdmin && <Link to="/admin">{t.nav.admin}</Link>}
                    {user ? <a href="#" onClick={(e) => { e.preventDefault(); onLogout(); }}>{t.nav.logout}</a> : <Link to="/login">{t.nav.login}</Link>}

                    <div style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {LANGUAGES.map((l) => (
                            <button
                                key={l.code}
                                type="button"
                                onClick={() => setLanguage(l.code)}
                                className={language === l.code ? 'btn' : 'btn-outline'}
                                style={{ padding: '6px 14px', fontSize: 13 }}
                            >
                                {l.native}
                            </button>
                        ))}
                    </div>

                    <a href={BRAND.phoneHref} style={{ fontFamily: 'var(--font-sans)', fontSize: 16, border: 'none', marginTop: 16 }}><Phone size={14} /> {BRAND.phone}</a>
                </div>
            )}

            <div className="mobile-cta">
                <Link to="/rooms" className="btn">{t.nav.bookNow}</Link>
                <a href={BRAND.phoneHref} className="btn-outline" style={{ justifyContent: 'center' }}><Phone size={14} /> {t.nav.call}</a>
            </div>
        </>
    );
};
