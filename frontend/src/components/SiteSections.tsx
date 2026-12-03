import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Phone, Mail, Camera as Instagram, Globe as Facebook, MessageCircle, ArrowRight, Quote, Search } from 'lucide-react';
import { BRAND } from '../config/brand';
export { RoomCard, type RoomCardProps, type RoomAvailabilityStatus } from './RoomCard';

/* ---------------- Reveal (fade-in on scroll) ---------------- */
export const Reveal: React.FC<{ children: React.ReactNode; className?: string; style?: React.CSSProperties }> = ({ children, className = '', style }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); io.disconnect(); } }, { threshold: 0.12 });
        io.observe(el);
        return () => io.disconnect();
    }, []);
    return <div ref={ref} className={`reveal ${visible ? 'visible' : ''} ${className}`} style={style}>{children}</div>;
};

/* ---------------- Footer ---------------- */
export const Footer: React.FC = () => (
    <footer className="footer" id="contact">
        <div className="container">
            <div className="footer-grid">
                <div>
                    <div className="brand-name" style={{ color: '#fff', marginBottom: 12 }}>{BRAND.name}</div>
                    <p style={{ fontSize: 14, lineHeight: 1.7, maxWidth: 300 }}>
                        Peaceful stays in Gokul, Mathura and Vrindavan. Rooms are allocated at check-in by our staff.
                    </p>
                    <div style={{ display: 'flex', gap: 12, marginTop: 18 }}>
                        <a href={BRAND.social.instagram} aria-label="Instagram" target="_blank" rel="noopener noreferrer"><Instagram size={18} /></a>
                        <a href={BRAND.social.facebook} aria-label="Facebook" target="_blank" rel="noopener noreferrer"><Facebook size={18} /></a>
                        <a href={BRAND.social.whatsapp} aria-label="WhatsApp" target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /></a>
                    </div>
                </div>
                <div>
                    <h4>Explore</h4>
                    <ul>
                        <li><Link to="/">Home</Link></li>
                        <li><a href="/#our-properties">Our Properties</a></li>
                        <li><Link to="/rooms">Rooms</Link></li>
                        <li><Link to="/login">Login</Link></li>
                    </ul>
                </div>
                <div>
                    <h4>Locations</h4>
                    <ul>
                        <li><Link to="/rooms?propertyId=7">Gokul</Link></li>
                        <li><Link to="/rooms?propertyId=2">Mathura</Link></li>
                        <li><Link to="/rooms?propertyId=3">Vrindavan</Link></li>
                    </ul>
                </div>
                <div>
                    <h4>Contact</h4>
                    <ul>
                        <li style={{ display: 'flex', gap: 8 }}><MapPin size={15} style={{ flexShrink: 0, marginTop: 4 }} /> {BRAND.address}</li>
                        <li><a href={BRAND.phoneHref} style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}><Phone size={15} /> {BRAND.phone}</a></li>
                        <li><a href={`mailto:${BRAND.email}`} style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}><Mail size={15} /> {BRAND.email}</a></li>
                        <li><a href={BRAND.mapUrl} target="_blank" rel="noopener noreferrer">View on map →</a></li>
                    </ul>
                </div>
            </div>
            <div className="footer-bottom">
                <span>© {new Date().getFullYear()} {BRAND.legalName}. All rights reserved.</span>
                <span>{BRAND.poweredBy}</span>
            </div>
        </div>
    </footer>
);

/* ---------------- SearchBar ---------------- */
export const SearchBar: React.FC = () => {
    const navigate = useNavigate();
    const today = new Date().toISOString().slice(0, 10);
    const [loc, setLoc] = useState('all');
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');
    const [guests, setGuests] = useState('2');
    const [type, setType] = useState('any');

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const p = new URLSearchParams();
        if (loc !== 'all') p.set('propertyId', loc);
        if (checkIn) p.set('checkIn', checkIn);
        if (checkOut) p.set('checkOut', checkOut);
        p.set('guests', guests);
        if (type !== 'any') p.set('category', type);
        navigate(`/rooms?${p.toString()}`);
    };

    return (
        <form className="search-bar" onSubmit={submit} aria-label="Check availability">
            <div className="search-field">
                <label htmlFor="sb-loc">Location</label>
                <select id="sb-loc" value={loc} onChange={(e) => setLoc(e.target.value)}>
                    <option value="all">All 3 locations</option>
                    <option value="7">Gokul</option>
                    <option value="2">Mathura</option>
                    <option value="3">Vrindavan</option>
                </select>
            </div>
            <div className="search-field">
                <label htmlFor="sb-in">Check-in</label>
                <input id="sb-in" type="date" min={today} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
            </div>
            <div className="search-field">
                <label htmlFor="sb-out">Check-out</label>
                <input id="sb-out" type="date" min={checkIn || today} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
            </div>
            <div className="search-field">
                <label htmlFor="sb-g">Guests</label>
                <select id="sb-g" value={guests} onChange={(e) => setGuests(e.target.value)}>
                    {[1, 2, 3, 4, 5, 6, 8, 10, 15].map(n => <option key={n} value={n}>{n} guest{n > 1 ? 's' : ''}</option>)}
                </select>
            </div>
            <div className="search-field">
                <label htmlFor="sb-t">Room type</label>
                <select id="sb-t" value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="any">Any category</option>
                    <option value="ac">AC Room</option>
                    <option value="non-ac">Non-AC Room</option>
                    <option value="hall">Hall / Dormitory</option>
                </select>
            </div>
            <button type="submit" className="btn" style={{ borderRadius: 'var(--radius)', padding: '12px 22px' }}>
                <Search size={15} /> Check availability
            </button>
        </form>
    );
};

/* ---------------- LocationCard ---------------- */
interface LocationCardProps { image: string; badge: string; name: string; description: string; to: string; }
export const LocationCard: React.FC<LocationCardProps> = ({ image, badge, name, description, to }) => (
    <article className="card lift" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ position: 'relative' }}>
            <img src={image} alt={`${name} exterior`} loading="lazy" width={600} height={400} className="img-cover" style={{ height: 260 }} />
            <span className="chip" style={{ position: 'absolute', top: 14, left: 14 }}>{badge}</span>
        </div>
        <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
            <h3 style={{ fontSize: '1.65rem' }}>{name}</h3>
            <p className="muted" style={{ fontSize: 15, lineHeight: 1.65, flex: 1 }}>{description}</p>
            <Link to={to} style={{ fontSize: 14.5, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 10 }}>
                View rooms <ArrowRight size={15} />
            </Link>
        </div>
    </article>
);

/* ---------------- TestimonialStrip ---------------- */
const TESTIMONIALS = [
    { quote: 'Clean rooms and a very peaceful stay, just a short walk from the ghats.', name: 'Guest review', city: 'Gokul' },
    { quote: 'Staff arranged temple transport for our family. Felt like home.', name: 'Guest review', city: 'Mathura' },
    { quote: 'Simple, calm and spotless. Perfect for a spiritual trip.', name: 'Guest review', city: 'Vrindavan' }
];
export const TestimonialStrip: React.FC = () => (
    <section className="section" style={{ background: 'var(--c-sand)' }} aria-labelledby="testimonials-title">
        <div className="container" style={{ textAlign: 'center' }}>
            <span className="eyebrow">Guest words</span>
            <h2 id="testimonials-title" className="section-title">What guests say</h2>
            <div className="grid-3" style={{ marginTop: 32, textAlign: 'left' }}>
                {TESTIMONIALS.map((t, i) => (
                    <Reveal key={i}>
                        <figure className="card" style={{ height: '100%' }}>
                            <Quote size={20} color="var(--c-gold)" />
                            <blockquote className="serif" style={{ fontSize: '1.25rem', margin: '10px 0 14px', lineHeight: 1.45 }}>{t.quote}</blockquote>
                            <figcaption className="muted" style={{ fontSize: 13 }}>{t.name} · {t.city}</figcaption>
                        </figure>
                    </Reveal>
                ))}
            </div>
        </div>
    </section>
);
