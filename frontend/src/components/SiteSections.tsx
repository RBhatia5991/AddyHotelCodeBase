import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Phone, Mail, Camera as Instagram, Globe as Facebook, MessageCircle, ArrowRight, Quote, Search } from 'lucide-react';
import { BRAND } from '../config/brand';
import { useLanguage } from '../i18n/LanguageContext';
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
export const Footer: React.FC = () => {
    const { t } = useLanguage();
    return (
        <footer className="footer" id="contact">
            <div className="container">
                <div className="footer-grid">
                    <div>
                        <div className="brand-name" style={{ color: '#fff', marginBottom: 12 }}>{t.brand.name}</div>
                        <p style={{ fontSize: 14, lineHeight: 1.7, maxWidth: 300 }}>
                            {t.brand.footerSummary}
                        </p>
                        <div style={{ display: 'flex', gap: 12, marginTop: 18 }}>
                            <a href={BRAND.social.instagram} aria-label="Instagram" target="_blank" rel="noopener noreferrer"><Instagram size={18} /></a>
                            <a href={BRAND.social.facebook} aria-label="Facebook" target="_blank" rel="noopener noreferrer"><Facebook size={18} /></a>
                            <a href={BRAND.social.whatsapp} aria-label="WhatsApp" target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /></a>
                        </div>
                    </div>
                    <div>
                        <h4>{t.footer.explore}</h4>
                        <ul>
                            <li><Link to="/">{t.nav.home}</Link></li>
                            <li><a href="/#our-properties">{t.nav.ourProperties}</a></li>
                            <li><Link to="/rooms">{t.nav.rooms}</Link></li>
                            <li><Link to="/contact">{t.nav.contact}</Link></li>
                            <li><Link to="/login">{t.nav.login}</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4>{t.footer.locations}</h4>
                        <ul>
                            <li><Link to="/rooms?propertyId=7">{t.search.gokul}</Link></li>
                            <li><Link to="/rooms?propertyId=2">{t.search.mathura}</Link></li>
                            <li><Link to="/rooms?propertyId=3">{t.search.vrindavan}</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4>{t.footer.contact}</h4>
                        <ul>
                            <li style={{ display: 'flex', gap: 8 }}><MapPin size={15} style={{ flexShrink: 0, marginTop: 4 }} /> {BRAND.address}</li>
                            <li><a href={BRAND.phoneHref} style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}><Phone size={15} /> {BRAND.phone}</a></li>
                            <li><a href={`mailto:${BRAND.email}`} style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}><Mail size={15} /> {BRAND.email}</a></li>
                            <li><a href={BRAND.mapUrl} target="_blank" rel="noopener noreferrer">{t.footer.viewOnMap}</a></li>
                        </ul>
                    </div>
                </div>
                <div className="footer-bottom">
                    <span>© {new Date().getFullYear()} {t.brand.name}. {t.brand.allRights}</span>
                    <span>{t.brand.poweredBy}</span>
                </div>
            </div>
        </footer>
    );
};

/* ---------------- SearchBar ---------------- */
export const SearchBar: React.FC = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();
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
        <form className="search-bar" onSubmit={submit} aria-label={t.search.checkAvailability}>
            <div className="search-field">
                <label htmlFor="sb-loc">{t.search.location}</label>
                <select id="sb-loc" value={loc} onChange={(e) => setLoc(e.target.value)}>
                    <option value="all">{t.search.allLocations}</option>
                    <option value="7">{t.search.gokul}</option>
                    <option value="2">{t.search.mathura}</option>
                    <option value="3">{t.search.vrindavan}</option>
                </select>
            </div>
            <div className="search-field">
                <label htmlFor="sb-in">{t.search.checkIn}</label>
                <input id="sb-in" type="date" min={today} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
            </div>
            <div className="search-field">
                <label htmlFor="sb-out">{t.search.checkOut}</label>
                <input id="sb-out" type="date" min={checkIn || today} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
            </div>
            <div className="search-field">
                <label htmlFor="sb-g">{t.search.guests}</label>
                <select id="sb-g" value={guests} onChange={(e) => setGuests(e.target.value)}>
                    {[1, 2, 3, 4, 5, 6, 8, 10, 15].map(n => (
                        <option key={n} value={n}>
                            {n} {n > 1 ? t.search.guestPlural : t.search.guestSingular}
                        </option>
                    ))}
                </select>
            </div>
            <div className="search-field">
                <label htmlFor="sb-t">{t.search.roomType}</label>
                <select id="sb-t" value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="any">{t.search.anyCategory}</option>
                    <option value="ac">{t.search.acRoom}</option>
                    <option value="non-ac">{t.search.nonAcRoom}</option>
                    <option value="hall">{t.search.hallDorm}</option>
                </select>
            </div>
            <button type="submit" className="btn" style={{ borderRadius: 'var(--radius)', padding: '12px 22px' }}>
                <Search size={15} /> {t.search.checkAvailability}
            </button>
        </form>
    );
};

/* ---------------- LocationCard ---------------- */
interface LocationCardProps { image: string; badge: string; name: string; description: string; to: string; }
export const LocationCard: React.FC<LocationCardProps> = ({ image, badge, name, description, to }) => {
    const { t } = useLanguage();
    return (
        <article className="card lift" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div style={{ position: 'relative' }}>
                <img src={image} alt={`${name} exterior`} loading="lazy" width={600} height={400} className="img-cover" style={{ height: 260 }} />
                <span className="chip" style={{ position: 'absolute', top: 14, left: 14 }}>{badge}</span>
            </div>
            <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                <h3 style={{ fontSize: '1.65rem' }}>{name}</h3>
                <p className="muted" style={{ fontSize: 15, lineHeight: 1.65, flex: 1 }}>{description}</p>
                <Link to={to} style={{ fontSize: 14.5, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 10 }}>
                    {t.home.viewRooms} <ArrowRight size={15} />
                </Link>
            </div>
        </article>
    );
};

/* ---------------- TestimonialStrip ---------------- */
export const TestimonialStrip: React.FC = () => {
    const { t } = useLanguage();
    return (
        <section className="section" style={{ background: 'var(--c-sand)' }} aria-labelledby="testimonials-title">
            <div className="container" style={{ textAlign: 'center' }}>
                <span className="eyebrow">{t.home.testimonialsEyebrow}</span>
                <h2 id="testimonials-title" className="section-title">{t.home.testimonialsTitle}</h2>
                <div className="grid-3" style={{ marginTop: 32, textAlign: 'left' }}>
                    {t.home.testimonials.map((item, i) => (
                        <Reveal key={i}>
                            <figure className="card" style={{ height: '100%' }}>
                                <Quote size={20} color="var(--c-gold)" />
                                <blockquote className="serif" style={{ fontSize: '1.25rem', margin: '10px 0 14px', lineHeight: 1.45 }}>{item.quote}</blockquote>
                                <figcaption className="muted" style={{ fontSize: 13 }}>{item.name} · {item.city}</figcaption>
                            </figure>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
};
