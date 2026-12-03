import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Moon, Sun, Phone, Flower2, ShieldCheck, CalendarCheck } from 'lucide-react';
import { BRAND } from '../config/brand';

export const AnnouncementBar: React.FC = () => {
    const [open, setOpen] = useState(() => sessionStorage.getItem('announce-closed') !== '1');
    if (!open) return null;
    return (
        <div className="announcement" role="region" aria-label="Announcement">
            {BRAND.announcement}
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

const links = [
    { to: '/', label: 'Home', end: true },
    { to: '/#our-properties', label: 'Our Properties', hash: true },
    { to: '/rooms', label: 'Rooms' },
    { to: '/#contact', label: 'Contact', hash: true }
];

export const SiteHeader: React.FC<SiteHeaderProps> = ({ user, isAdmin, isDarkMode, onToggleTheme, onLogout }) => {
    const location = useLocation();
    const isHome = location.pathname === '/';
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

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
        <a key={l.label} href={l.to} className={location.hash && l.to.endsWith(location.hash) ? 'active' : ''}>{l.label}</a>
    ) : (
        <NavLink key={l.label} to={l.to} end={l.end} className={({ isActive }) => (isActive && !location.hash ? 'active' : '')}>{l.label}</NavLink>
    );

    return (
        <>
            <header className={cls}>
                <div className="site-header-inner">
                    <Link to="/" className="brand" aria-label={`${BRAND.name} home`}>
                        <span className="brand-mark"><Flower2 size={18} /></span>
                        <span>
                            <span className="brand-name" style={{ display: 'block' }}>{BRAND.name}</span>
                            <span className="brand-tagline">{BRAND.tagline}</span>
                        </span>
                    </Link>

                    <nav className="nav-main" aria-label="Primary">{links.map(renderLink)}</nav>

                    <div className="nav-actions">
                        <a href={BRAND.phoneHref} className="phone desktop-only"><Phone size={14} /> {BRAND.phone}</a>
                        {user && !isAdmin && (
                            <Link to="/guest-dashboard" className="text-link desktop-only"><CalendarCheck size={14} /> My Bookings</Link>
                        )}
                        {isAdmin && (
                            <Link to="/admin" className="text-link desktop-only"><ShieldCheck size={14} /> Admin</Link>
                        )}
                        {user ? (
                            <span className="desktop-only" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                                <span className="role-badge">{user.role.replace('_', ' ')}</span>
                                <button onClick={onLogout} className="text-link" style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: 13.5 }}>Logout</button>
                            </span>
                        ) : (
                            <Link to="/login" className="text-link desktop-only">Login</Link>
                        )}
                        <Link to="/rooms" className="btn desktop-only" style={{ padding: '9px 20px' }}>Book Now</Link>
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
                        <span className="brand-name">{BRAND.name}</span>
                        <button className="icon-btn" style={{ borderColor: 'var(--c-border)' }} onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={18} /></button>
                    </div>
                    {links.map(renderLink)}
                    {user && !isAdmin && <Link to="/guest-dashboard">My Bookings</Link>}
                    {isAdmin && <Link to="/admin">Admin Dashboard</Link>}
                    {user ? <a href="#" onClick={(e) => { e.preventDefault(); onLogout(); }}>Logout</a> : <Link to="/login">Login</Link>}
                    <a href={BRAND.phoneHref} style={{ fontFamily: 'var(--font-sans)', fontSize: 16, border: 'none', marginTop: 16 }}><Phone size={14} /> {BRAND.phone}</a>
                </div>
            )}

            <div className="mobile-cta">
                <Link to="/rooms" className="btn">Book Now</Link>
                <a href={BRAND.phoneHref} className="btn-outline" style={{ justifyContent: 'center' }}><Phone size={14} /> Call</a>
            </div>
        </>
    );
};
