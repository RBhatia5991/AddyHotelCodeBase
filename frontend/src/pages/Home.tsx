import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BedDouble, Check, ChevronDown, Clock, Compass, HeartHandshake, MapPin, Phone } from 'lucide-react';
import { BRAND } from '../config/brand';
import { guestHouseApi, type ApiGuestHouse } from '../services/api';
import { SITE_MEDIA_DEFAULTS, readCachedSettings, resolveLocationCover, siteMediaApi } from '../services/siteMedia';
import { LocationCard, Reveal, SearchBar, TestimonialStrip } from '../components/SiteSections';

const HIGHLIGHTS = [
    {
        icon: BedDouble,
        image: '/images/guest_house/img_8528.jpg',
        title: 'Comfortable rooms',
        description: 'Clean, calm AC, Non-AC and group rooms designed for a restful stay.'
    },
    {
        icon: MapPin,
        image: '/images/guest_house/img_8480.jpg',
        title: 'Prime location',
        description: 'Steps away from the sacred ghats and major temples of Braj.'
    },
    {
        icon: HeartHandshake,
        image: '/images/guest_house/img_8522.jpg',
        title: 'Warm service',
        description: '24/7 front-desk assistance and temple transport for families and yatris.'
    }
];

interface LocationDisplay {
    dbId: number;
    badge: string;
    name: string;
    description: string;
    image: string;
}

const DEFAULT_LOCATIONS: LocationDisplay[] = [
    {
        dbId: 7,
        badge: 'Gokul',
        name: 'Maa Bandi Guest House',
        description: 'Divine serenity and warm hospitality in the sacred heart of Gokul.',
        image: '/images/guest_house/img_8480.jpg'
    },
    {
        dbId: 2,
        badge: 'Mathura',
        name: 'Mathura Heritage Haveli',
        description: 'A Rajasthani-style heritage stay with air-conditioned suites and rooftop dining.',
        image: '/images/guest_house/img_8525.jpg'
    },
    {
        dbId: 3,
        badge: 'Vrindavan',
        name: 'Vrindavan Riverside Inn',
        description: "A calm guest house stay in Vrindavan, close to the town's temples.",
        image: '/images/guest_house/img_8512.jpg'
    }
];

const BADGE_BY_ID: Record<number, string> = {
    7: 'Gokul',
    2: 'Mathura',
    3: 'Vrindavan'
};

const NEARBY_TEMPLES = [
    {
        city: 'Gokul',
        name: 'Sheetla Mata Temple & Yamuna Ghats',
        distance: '5 min walk',
        note: 'Quiet morning darshan and evening Yamuna aarti along the ghats.'
    },
    {
        city: 'Gokul',
        name: 'Raman Reti & Chaurasi Khamba',
        distance: '10 min drive',
        note: 'Sacred sandy courtyard and ancient pillared shrine in Mahavan.'
    },
    {
        city: 'Mathura',
        name: 'Sri Krishna Janmabhoomi',
        distance: '10 min drive',
        note: 'The revered birthplace temple complex in the heart of Mathura.'
    },
    {
        city: 'Mathura',
        name: 'Dwarkadhish Temple & Vishram Ghat',
        distance: '12 min drive',
        note: 'Historic riverside ghat and vibrant temple festivities.'
    },
    {
        city: 'Vrindavan',
        name: 'Banke Bihari Temple',
        distance: '5 min walk',
        note: 'Beloved shrine nestled in the serene lanes of old Vrindavan.'
    },
    {
        city: 'Vrindavan',
        name: 'Prem Mandir & ISKCON Vrindavan',
        distance: '7 min drive',
        note: 'Illuminated white marble temple and peaceful evening kirtan.'
    }
];

const FAQS = [
    {
        q: 'How are specific room numbers assigned?',
        a: 'Bookings are confirmed by room category (AC Room, Non-AC Room, or Hall / Dormitory) at your chosen location. Our front desk allocates your exact room number upon check-in so every room is freshly prepared.'
    },
    {
        q: 'What are the check-in and check-out timings?',
        a: 'Standard check-in is 12:00 PM (1:00 PM in Mathura) and check-out is 11:00 AM (10:00 AM in Vrindavan). Our reception desk is open 24 hours for late train or bus arrivals.'
    },
    {
        q: 'How do I avail the complimentary breakfast offer?',
        a: 'Guests who book at least 3 months before their check-in date receive complimentary breakfast during their stay. You can also call our front desk directly for early-booking packages and temple transport.'
    },
    {
        q: 'Are large pilgrimage groups and families accommodated?',
        a: 'Yes. In addition to private AC and Non-AC rooms, each property offers spacious Hall / Dormitory stays suitable for 8 to 15 guests, with extra bedding and secure storage.'
    }
];

const Home: React.FC = () => {
    const [settings, setSettings] = useState<Record<string, string>>(() => readCachedSettings());
    const [rawProperties, setRawProperties] = useState<ApiGuestHouse[]>([]);
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    useEffect(() => {
        siteMediaApi.getSettings().then(setSettings);

        const onMediaUpdated = (e: Event) => {
            const detail = (e as CustomEvent<Record<string, string>>).detail;
            if (detail) setSettings(detail);
        };
        window.addEventListener('site-media-updated', onMediaUpdated);

        guestHouseApi.getAll()
            .then((data: ApiGuestHouse[]) => {
                if (!data || data.length === 0) return;
                const order: Record<number, number> = { 7: 1, 2: 2, 3: 3 };
                const sorted = [...data].sort(
                    (a, b) => (order[a.dbId || 0] || 99) - (order[b.dbId || 0] || 99)
                );
                setRawProperties(sorted);
            })
            .catch(() => {
                // Keep default locations when offline
            });

        return () => window.removeEventListener('site-media-updated', onMediaUpdated);
    }, []);

    const locations: LocationDisplay[] = rawProperties.length > 0
        ? rawProperties.map((prop, idx) => {
            const fallback = DEFAULT_LOCATIONS.find(d => d.dbId === prop.dbId) || DEFAULT_LOCATIONS[idx % DEFAULT_LOCATIONS.length];
            const dbId = prop.dbId || fallback.dbId;
            const shortCity = BADGE_BY_ID[dbId] || (prop.city?.split(',')[0]?.trim()) || fallback.badge;
            return {
                dbId,
                badge: shortCity,
                name: prop.hotel_name || prop.name || fallback.name,
                description: prop.description || fallback.description,
                image: resolveLocationCover(settings, dbId, prop.cover_image_url, fallback.image)
            };
        })
        : DEFAULT_LOCATIONS.map(loc => ({
            ...loc,
            image: resolveLocationCover(settings, loc.dbId, loc.image, loc.image)
        }));

    const heroImage = settings.heroBgImage || SITE_MEDIA_DEFAULTS.heroBgImage;
    const highlightsWithMedia = HIGHLIGHTS.map((item, idx) => {
        const settingKey = idx === 0 ? 'highlight1Image' : idx === 1 ? 'highlight2Image' : 'highlight3Image';
        return {
            ...item,
            image: settings[settingKey] || item.image
        };
    });

    const offer1 = settings['offer1Details'] || 'Free breakfast for early bookings';
    const offer2 = settings['offer2Details'] || 'Complimentary transport to local temples';

    return (
        <div className="home">
            {/* Hero */}
            <section className="hero" aria-label="Welcome">
                <img
                    src={heroImage}
                    alt={`${BRAND.name} exterior in Gokul, Mathura`}
                    width={1600}
                    height={1067}
                    className="hero-bg"
                />
                <div className="hero-content">
                    <span className="eyebrow">Stay in the heart of Braj</span>
                    <h1>Rest peacefully, close to the temples</h1>
                    <p>
                        Clean, comfortable rooms and warm hospitality across Gokul, Mathura and Vrindavan.
                    </p>
                </div>
            </section>

            {/* Floating Availability Search Bar */}
            <SearchBar />

            {/* Direct Booking Offers */}
            <div className="container">
                <div className="offers-banner">
                    <div>
                        <h3 style={{ fontSize: '1.3rem', color: 'var(--c-maroon)', marginBottom: 4 }}>
                            Direct booking offers
                        </h3>
                        <div className="offers-list">
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                <Check size={14} color="var(--c-maroon)" /> {offer1}
                            </span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                <Check size={14} color="var(--c-maroon)" /> {offer2}
                            </span>
                        </div>
                    </div>
                    <a
                        href={BRAND.phoneHref}
                        className="btn-outline"
                        style={{ background: 'var(--c-surface)', whiteSpace: 'nowrap' }}
                    >
                        <Phone size={14} /> Call to book · {BRAND.phone}
                    </a>
                </div>
            </div>

            {/* Why Stay With Us */}
            <section className="section" aria-labelledby="why-stay-title">
                <div className="container" style={{ textAlign: 'center' }}>
                    <span className="eyebrow">Why stay with us</span>
                    <h2 id="why-stay-title" className="section-title">A simple, restful stay</h2>
                    <div className="grid-3" style={{ marginTop: 32, textAlign: 'left' }}>
                        {highlightsWithMedia.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Reveal key={item.title} style={{ height: '100%' }}>
                                    <article className="card lift" style={{ padding: 0, overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}>
                                        <img
                                            src={item.image}
                                            alt={item.title}
                                            loading="lazy"
                                            width={600}
                                            height={400}
                                            className="img-cover"
                                            style={{ height: 250 }}
                                        />
                                        <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                <span style={{
                                                    width: 36, height: 36, borderRadius: '50%',
                                                    background: 'var(--c-maroon-soft)', color: 'var(--c-maroon)',
                                                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                                                }}>
                                                    <Icon size={18} />
                                                </span>
                                                <h3 style={{ fontSize: '1.6rem' }}>{item.title}</h3>
                                            </div>
                                            <p className="muted" style={{ fontSize: 15, lineHeight: 1.65 }}>{item.description}</p>
                                        </div>
                                    </article>
                                </Reveal>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Our Properties */}
            <section
                id="our-properties"
                className="section"
                style={{ paddingTop: 16, scrollMarginTop: 84 }}
                aria-labelledby="properties-title"
            >
                <div className="container">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 32 }}>
                        <div>
                            <span className="eyebrow">Our properties</span>
                            <h2 id="properties-title" className="section-title" style={{ marginBottom: 0 }}>
                                Three holy locations
                            </h2>
                        </div>
                        <Link
                            to="/rooms"
                            style={{ fontSize: 14, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}
                        >
                            View all rooms <ArrowRight size={15} />
                        </Link>
                    </div>

                    <div className="grid-3">
                        {locations.map((loc) => (
                            <Reveal key={loc.dbId} style={{ height: '100%' }}>
                                <LocationCard
                                    image={loc.image}
                                    badge={loc.badge}
                                    name={loc.name}
                                    description={loc.description}
                                    to={`/rooms?propertyId=${loc.dbId}`}
                                />
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* Guest Words / Testimonials */}
            <TestimonialStrip />

            {/* Nearby Temples & Attractions */}
            <section className="section" aria-labelledby="nearby-title">
                <div className="container">
                    <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto 36px' }}>
                        <span className="eyebrow">Nearby temples &amp; attractions</span>
                        <h2 id="nearby-title" className="section-title">Minutes from sacred darshan</h2>
                        <p className="muted" style={{ fontSize: 14.5 }}>
                            Each guest house is located close to key temples and ghats across Gokul, Mathura and Vrindavan.
                        </p>
                    </div>

                    <div className="grid-3">
                        {NEARBY_TEMPLES.map((spot) => (
                            <Reveal key={spot.name} style={{ height: '100%' }}>
                                <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                                        <span className="chip" style={{ fontSize: 11.5 }}>{spot.city}</span>
                                        <span className="muted" style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                            <Clock size={12} color="var(--c-gold)" /> {spot.distance}
                                        </span>
                                    </div>
                                    <h3 style={{ fontSize: '1.3rem', marginTop: 4 }}>{spot.name}</h3>
                                    <p className="muted" style={{ fontSize: 13.5, flex: 1 }}>{spot.note}</p>
                                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--c-maroon)', fontWeight: 500, marginTop: 4 }}>
                                        <Compass size={13} /> Easy e-rickshaw &amp; shuttle access
                                    </div>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ Accordion */}
            <section className="section" style={{ paddingTop: 16 }} aria-labelledby="faq-title">
                <div className="container" style={{ maxWidth: 820 }}>
                    <div style={{ textAlign: 'center', marginBottom: 32 }}>
                        <span className="eyebrow">Good to know</span>
                        <h2 id="faq-title" className="section-title">Frequently asked questions</h2>
                    </div>

                    <div className="card" style={{ padding: '8px 28px' }}>
                        {FAQS.map((item, idx) => {
                            const isOpen = openFaq === idx;
                            return (
                                <div key={item.q} className="faq-item" style={idx === FAQS.length - 1 ? { borderBottom: 'none' } : undefined}>
                                    <button
                                        type="button"
                                        aria-expanded={isOpen}
                                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                                    >
                                        <span>{item.q}</span>
                                        <ChevronDown
                                            size={18}
                                            style={{
                                                flexShrink: 0,
                                                color: 'var(--c-text-muted)',
                                                transform: isOpen ? 'rotate(180deg)' : 'none',
                                                transition: 'transform var(--ease)'
                                            }}
                                        />
                                    </button>
                                    {isOpen && <p>{item.a}</p>}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
