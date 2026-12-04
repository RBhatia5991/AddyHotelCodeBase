import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BedDouble, Check, ChevronDown, Clock, Compass, HeartHandshake, MapPin, Phone } from 'lucide-react';
import { BRAND } from '../config/brand';
import { useLanguage } from '../i18n/LanguageContext';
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
        name: 'MBAM Sheetla Mata Guest House',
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

const Home: React.FC = () => {
    const { language, t } = useLanguage();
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

    const cityLabelById = (dbId: number, fallbackCity: string) => {
        if (dbId === 7) return t.search.gokul;
        if (dbId === 2) return t.search.mathura;
        if (dbId === 3) return t.search.vrindavan;
        return fallbackCity;
    };

    const locations: LocationDisplay[] = rawProperties.length > 0
        ? rawProperties.map((prop, idx) => {
            const fallback = DEFAULT_LOCATIONS.find(d => d.dbId === prop.dbId) || DEFAULT_LOCATIONS[idx % DEFAULT_LOCATIONS.length];
            const dbId = prop.dbId || fallback.dbId;
            const shortCity = cityLabelById(dbId, BADGE_BY_ID[dbId] || (prop.city?.split(',')[0]?.trim()) || fallback.badge);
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
            badge: cityLabelById(loc.dbId, loc.badge),
            image: resolveLocationCover(settings, loc.dbId, loc.image, loc.image)
        }));

    const heroImage = settings.heroBgImage || SITE_MEDIA_DEFAULTS.heroBgImage;
    const highlightsWithMedia = HIGHLIGHTS.map((item, idx) => {
        const settingKey = idx === 0 ? 'highlight1Image' : idx === 1 ? 'highlight2Image' : 'highlight3Image';
        const tr = t.home.highlights[idx];
        return {
            ...item,
            title: tr ? tr.title : item.title,
            description: tr ? tr.description : item.description,
            image: settings[settingKey] || item.image
        };
    });

    const offer1 = language === 'en' ? (settings['offer1Details'] || t.home.offer1) : t.home.offer1;
    const offer2 = language === 'en' ? (settings['offer2Details'] || t.home.offer2) : t.home.offer2;

    return (
        <div className="home">
            {/* Hero */}
            <section className="hero" aria-label="Welcome">
                <img
                    src={heroImage}
                    alt={`${t.brand.name} exterior in Gokul, Mathura`}
                    width={1600}
                    height={1067}
                    className="hero-bg"
                />
                <div className="hero-content">
                    <span className="eyebrow">{t.home.heroEyebrow}</span>
                    <h1>{t.home.heroTitle}</h1>
                    <p>{t.home.heroSubtitle}</p>
                </div>
            </section>

            {/* Floating Availability Search Bar */}
            <SearchBar />

            {/* Direct Booking Offers */}
            <div className="container">
                <div className="offers-banner">
                    <div>
                        <h3 style={{ fontSize: '1.3rem', color: 'var(--c-maroon)', marginBottom: 4 }}>
                            {t.home.offersTitle}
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
                        <Phone size={14} /> {t.home.callToBook} · {BRAND.phone}
                    </a>
                </div>
            </div>

            {/* Why Stay With Us */}
            <section className="section" aria-labelledby="why-stay-title">
                <div className="container" style={{ textAlign: 'center' }}>
                    <span className="eyebrow">{t.home.whyEyebrow}</span>
                    <h2 id="why-stay-title" className="section-title">{t.home.whyTitle}</h2>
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
                            <span className="eyebrow">{t.home.propertiesEyebrow}</span>
                            <h2 id="properties-title" className="section-title" style={{ marginBottom: 0 }}>
                                {t.home.propertiesTitle}
                            </h2>
                        </div>
                        <Link
                            to="/rooms"
                            style={{ fontSize: 14, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}
                        >
                            {t.home.viewAllRooms} <ArrowRight size={15} />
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
                        <span className="eyebrow">{t.home.nearbyEyebrow}</span>
                        <h2 id="nearby-title" className="section-title">{t.home.nearbyTitle}</h2>
                        <p className="muted" style={{ fontSize: 14.5 }}>
                            {t.home.nearbySubtitle}
                        </p>
                    </div>

                    <div className="grid-3">
                        {t.home.nearbySpots.map((spot) => (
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
                                        <Compass size={13} /> {t.home.easyAccess}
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
                        <span className="eyebrow">{t.home.faqEyebrow}</span>
                        <h2 id="faq-title" className="section-title">{t.home.faqTitle}</h2>
                    </div>

                    <div className="card" style={{ padding: '8px 28px' }}>
                        {t.home.faqs.map((item, idx) => {
                            const isOpen = openFaq === idx;
                            return (
                                <div key={item.q} className="faq-item" style={idx === t.home.faqs.length - 1 ? { borderBottom: 'none' } : undefined}>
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
