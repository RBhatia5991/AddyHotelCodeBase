import React, { useEffect, useState, type FormEvent } from 'react';
import {
    Phone, Mail, MapPin, Clock, MessageCircle,
    UserRound, Navigation, Send, CheckCircle2, Compass, Languages, Award
} from 'lucide-react';
import { BRAND } from '../config/brand';
import { useLanguage } from '../i18n/LanguageContext';
import { guestHouseApi, type ApiGuestHouse } from '../services/api';
import { parseSiteGuides, readCachedSettings, siteMediaApi } from '../services/siteMedia';

const FALLBACK_DESKS: ApiGuestHouse[] = [
    {
        id: 'prop-7',
        dbId: 7,
        hotel_name: 'MBAM Sheetla Mata Guest House - Gokul',
        name: 'MBAM Sheetla Mata Guest House - Gokul',
        property_type: 'Guest House',
        description: 'Near Sheetla Mata Temple & Holy Yamuna Ghats.',
        address_line: 'Main Parikrama Marg, Near Gokul Temple',
        city: 'Gokul, Mathura',
        state: 'Uttar Pradesh',
        pincode: '281303',
        contact_phone: '+91 98765 43210',
        contact_email: 'gokul@maabandiguesthouse.com',
        check_in_time: '12:00 PM',
        check_out_time: '11:00 AM',
        amenities: [],
        status: 'Active',
        cover_image_url: '/images/guest_house/img_8480.jpg',
        totalRooms: 10,
        availableRooms: 8
    },
    {
        id: 'prop-2',
        dbId: 2,
        hotel_name: 'Mathura Heritage Haveli',
        name: 'Mathura Heritage Haveli',
        property_type: 'Hotel',
        description: 'Civil Lines, 2 mins from Mathura Junction.',
        address_line: 'Civil Lines, Near Mathura Junction',
        city: 'Mathura',
        state: 'Uttar Pradesh',
        pincode: '281001',
        contact_phone: '+91 98765 11223',
        contact_email: 'mathura@maabandiguesthouse.com',
        check_in_time: '01:00 PM',
        check_out_time: '11:00 AM',
        amenities: [],
        status: 'Active',
        cover_image_url: '/images/guest_house/img_8525.jpg',
        totalRooms: 9,
        availableRooms: 5
    },
    {
        id: 'prop-3',
        dbId: 3,
        hotel_name: 'Vrindavan Riverside Inn',
        name: 'Vrindavan Riverside Inn',
        property_type: 'Guest House',
        description: 'Minutes from Prem Mandir & Banke Bihari Temple.',
        address_line: 'Kesi Ghat Road, Raman Reti',
        city: 'Vrindavan',
        state: 'Uttar Pradesh',
        pincode: '281121',
        contact_phone: '+91 98765 99887',
        contact_email: 'vrindavan@maabandiguesthouse.com',
        check_in_time: '12:00 PM',
        check_out_time: '10:00 AM',
        amenities: [],
        status: 'Active',
        cover_image_url: '/images/guest_house/img_8512.jpg',
        totalRooms: 9,
        availableRooms: 6
    }
];

const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '11px 14px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--c-border)',
    backgroundColor: 'var(--c-surface)',
    color: 'var(--c-text)',
    fontSize: 14
};

const Contact: React.FC = () => {
    const { language, t } = useLanguage();
    const [settings, setSettings] = useState<Record<string, string>>(() => readCachedSettings());
    const [properties, setProperties] = useState<ApiGuestHouse[]>(FALLBACK_DESKS);

    // Inquiry form state
    const [guestName, setGuestName] = useState('');
    const [guestPhone, setGuestPhone] = useState('');
    const [location, setLocation] = useState('Gokul');
    const [message, setMessage] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [photoFailed, setPhotoFailed] = useState(false);
    const [failedGuidePhotos, setFailedGuidePhotos] = useState<Record<string, boolean>>({});

    useEffect(() => {
        siteMediaApi.getSettings().then(setSettings);

        const onMediaUpdated = (e: Event) => {
            const detail = (e as CustomEvent<Record<string, string>>).detail;
            if (detail) {
                setSettings(detail);
                setPhotoFailed(false);
                setFailedGuidePhotos({});
            }
        };
        window.addEventListener('site-media-updated', onMediaUpdated);

        guestHouseApi.getAll()
            .then(data => {
                if (data && data.length > 0) {
                    const order: Record<number, number> = { 7: 1, 2: 2, 3: 3 };
                    const sorted = [...data].sort(
                        (a, b) => (order[a.dbId || 0] || 99) - (order[b.dbId || 0] || 99)
                    );
                    setProperties(sorted);
                }
            })
            .catch(() => {
                // Keep fallback desks
            });

        return () => window.removeEventListener('site-media-updated', onMediaUpdated);
    }, []);

    const manager = {
        name: settings.managerName || BRAND.manager.name,
        title: language === 'en' ? (settings.managerTitle || t.contact.managerTitleDefault) : t.contact.managerTitleDefault,
        photo: settings.managerPhoto || BRAND.manager.photo,
        phone: settings.managerPhone || BRAND.manager.phone,
        email: settings.managerEmail || BRAND.manager.email,
        hours: settings.managerHours || BRAND.manager.hours,
        office: settings.managerOffice || BRAND.manager.office,
        note: language === 'en' ? (settings.managerNote || t.contact.managerNoteDefault) : t.contact.managerNoteDefault
    };

    const managerPhoneDigits = manager.phone.replace(/[^\d]/g, '');
    const managerPhoneHref = `tel:${manager.phone.replace(/\s+/g, '')}`;
    const managerWhatsAppHref = managerPhoneDigits
        ? `https://wa.me/${managerPhoneDigits}`
        : BRAND.manager.whatsapp;

    const guides = parseSiteGuides(settings);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setSubmitted(true);
    };

    const buildWhatsAppMessageUrl = () => {
        const text = `Namaste ${manager.name}, I am ${guestName || 'a guest'} (${guestPhone || 'N/A'}). Inquiry for ${location}: ${message || 'Room availability & booking details'}`;
        return `${managerWhatsAppHref}?text=${encodeURIComponent(text)}`;
    };

    return (
        <div className="section" style={{ paddingTop: 48, paddingBottom: 80 }}>
            <div className="container">
                {/* Page Header */}
                <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto 40px' }}>
                    <span className="eyebrow">{t.contact.eyebrow}</span>
                    <h1 className="section-title" style={{ fontSize: 'clamp(2.2rem, 4.4vw, 3.2rem)' }}>
                        {t.contact.title}
                    </h1>
                    <p className="muted" style={{ fontSize: 15, marginBottom: 18 }}>
                        {t.contact.subtitle}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <a href="#our-guides" className="btn-outline" style={{ padding: '7px 16px', fontSize: 13, background: 'var(--c-surface)' }}>
                            <Compass size={14} color="var(--c-maroon)" /> {t.contact.ourGuidesBtn}
                        </a>
                        <a href="#front-desks" className="btn-outline" style={{ padding: '7px 16px', fontSize: 13, background: 'var(--c-surface)' }}>
                            <MapPin size={14} color="var(--c-maroon)" /> {t.contact.threeLocationsBtn}
                        </a>
                    </div>
                </div>

                {/* Manager Information + Inquiry Form Grid */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
                        gap: 28,
                        marginBottom: 48
                    }}
                >
                    {/* Manager Information Card */}
                    <section className="card" style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 22 }} aria-labelledby="manager-heading">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
                            <div style={{ minWidth: 0 }}>
                                <span className="eyebrow" style={{ display: 'block', marginBottom: 4 }}>
                                    {t.contact.managerEyebrow}
                                </span>
                                <h2 id="manager-heading" style={{ fontSize: '2rem', color: 'var(--c-text)', margin: 0 }}>
                                    {manager.name}
                                </h2>
                                <p className="muted" style={{ fontSize: 14.5, margin: '4px 0 0' }}>{manager.title}</p>
                            </div>
                            {manager.photo && !photoFailed ? (
                                <img
                                    src={manager.photo}
                                    alt={`${manager.name} — ${manager.title}`}
                                    width={124}
                                    height={124}
                                    onError={() => setPhotoFailed(true)}
                                    style={{
                                        width: 124,
                                        height: 124,
                                        borderRadius: 16,
                                        objectFit: 'cover',
                                        objectPosition: 'center top',
                                        flexShrink: 0,
                                        border: '2px solid var(--c-gold)',
                                        boxShadow: 'var(--shadow)'
                                    }}
                                />
                            ) : (
                                <div
                                    style={{
                                        width: 124,
                                        height: 124,
                                        borderRadius: 16,
                                        background: 'var(--c-maroon-soft)',
                                        color: 'var(--c-maroon)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0,
                                        border: '1px solid var(--c-border)'
                                    }}
                                >
                                    <UserRound size={42} />
                                </div>
                            )}
                        </div>

                        <p className="muted" style={{ fontSize: 14.5, lineHeight: 1.7, margin: 0 }}>
                            {manager.note}
                        </p>

                        <div
                            style={{
                                display: 'grid',
                                gap: 14,
                                padding: 20,
                                borderRadius: 'var(--radius)',
                                background: 'var(--c-sand)',
                                border: '1px solid var(--c-border)'
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <Phone size={17} color="var(--c-maroon)" style={{ flexShrink: 0 }} />
                                <div>
                                    <span className="muted" style={{ display: 'block', fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                        {t.contact.directPhone}
                                    </span>
                                    <a href={managerPhoneHref} style={{ fontSize: 15, fontWeight: 600, color: 'var(--c-text)' }}>
                                        {manager.phone}
                                    </a>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <Mail size={17} color="var(--c-maroon)" style={{ flexShrink: 0 }} />
                                <div>
                                    <span className="muted" style={{ display: 'block', fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                        {t.contact.email}
                                    </span>
                                    <a href={`mailto:${manager.email}`} style={{ fontSize: 15, fontWeight: 600, color: 'var(--c-text)' }}>
                                        {manager.email}
                                    </a>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                                <Clock size={17} color="var(--c-maroon)" style={{ flexShrink: 0, marginTop: 3 }} />
                                <div>
                                    <span className="muted" style={{ display: 'block', fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                        {t.contact.availability}
                                    </span>
                                    <span style={{ fontSize: 14, color: 'var(--c-text)' }}>{manager.hours}</span>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                                <MapPin size={17} color="var(--c-maroon)" style={{ flexShrink: 0, marginTop: 3 }} />
                                <div>
                                    <span className="muted" style={{ display: 'block', fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                        {t.contact.mainDeskAddress}
                                    </span>
                                    <span style={{ fontSize: 14, color: 'var(--c-text)' }}>{manager.office}</span>
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 'auto' }}>
                            <a href={managerPhoneHref} className="btn" style={{ padding: '11px 22px' }}>
                                <Phone size={15} /> {t.contact.callManager}
                            </a>
                            <a
                                href={managerWhatsAppHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-outline"
                                style={{ padding: '10px 20px' }}
                            >
                                <MessageCircle size={15} /> {t.contact.whatsapp}
                            </a>
                            <a
                                href={BRAND.mapUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-outline"
                                style={{ padding: '10px 18px' }}
                            >
                                <Navigation size={14} /> {t.contact.directions}
                            </a>
                        </div>
                    </section>

                    {/* Direct Message Card */}
                    <section className="card" style={{ padding: 32 }} aria-labelledby="inquiry-heading">
                        <span className="eyebrow" style={{ display: 'block', marginBottom: 4 }}>
                            {t.contact.sendMsgEyebrow}
                        </span>
                        <h2 id="inquiry-heading" style={{ fontSize: '1.85rem', color: 'var(--c-text)', margin: '0 0 8px' }}>
                            {t.contact.writeToDesk}
                        </h2>
                        <p className="muted" style={{ fontSize: 14, marginBottom: 22 }}>
                            {t.contact.writeSubtitle}
                        </p>

                        {submitted ? (
                            <div
                                style={{
                                    padding: 24,
                                    borderRadius: 'var(--radius)',
                                    background: 'var(--c-success-soft)',
                                    border: '1px solid var(--c-border)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 12
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--c-success)', fontWeight: 600 }}>
                                    <CheckCircle2 size={20} />
                                    {t.contact.inquiryPrepared} {manager.name}
                                </div>
                                <p className="muted" style={{ fontSize: 13.5, margin: 0 }}>
                                    {t.contact.inquiryThankYou} ({manager.phone})
                                </p>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 6 }}>
                                    <a
                                        href={buildWhatsAppMessageUrl()}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn"
                                        style={{ padding: '9px 18px', fontSize: 13.5 }}
                                    >
                                        <MessageCircle size={15} /> {t.contact.sendViaWhatsapp}
                                    </a>
                                    <button
                                        type="button"
                                        className="btn-outline"
                                        onClick={() => {
                                            setSubmitted(false);
                                            setGuestName('');
                                            setGuestPhone('');
                                            setMessage('');
                                        }}
                                        style={{ padding: '8px 16px', fontSize: 13.5 }}
                                    >
                                        {t.contact.sendAnother}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
                                    <div>
                                        <label htmlFor="contact-name" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                                            {t.contact.yourName}
                                        </label>
                                        <input
                                            id="contact-name"
                                            type="text"
                                            required
                                            value={guestName}
                                            onChange={(e) => setGuestName(e.target.value)}
                                            placeholder={t.contact.yourName.replace(' *', '')}
                                            style={inputStyle}
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="contact-phone" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                                            {t.contact.phoneNumber}
                                        </label>
                                        <input
                                            id="contact-phone"
                                            type="tel"
                                            required
                                            value={guestPhone}
                                            onChange={(e) => setGuestPhone(e.target.value)}
                                            placeholder="+91 98765 43210"
                                            style={inputStyle}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="contact-location" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                                        {t.contact.locationLabel}
                                    </label>
                                    <select
                                        id="contact-location"
                                        value={location}
                                        onChange={(e) => setLocation(e.target.value)}
                                        style={inputStyle}
                                    >
                                        <option value="Gokul">{t.search.gokul} — {t.brand.name}</option>
                                        <option value="Mathura">{t.search.mathura} — Mathura Heritage Haveli</option>
                                        <option value="Vrindavan">{t.search.vrindavan} — Vrindavan Riverside Inn</option>
                                        <option value="All Locations">{t.search.allLocations}</option>
                                    </select>
                                </div>

                                <div>
                                    <label htmlFor="contact-msg" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                                        {t.contact.messageLabel}
                                    </label>
                                    <textarea
                                        id="contact-msg"
                                        required
                                        rows={4}
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder={t.contact.messagePlaceholder}
                                        style={{ ...inputStyle, resize: 'vertical' }}
                                    />
                                </div>

                                <button type="submit" className="btn" style={{ padding: '12px 22px', width: '100%', borderRadius: 'var(--radius-sm)' }}>
                                    <Send size={15} /> {t.contact.sendInquiry}
                                </button>
                            </form>
                        )}
                    </section>
                </div>

                {/* Our Guides Section */}
                <section id="our-guides" style={{ marginBottom: 56, scrollMarginTop: 88 }} aria-labelledby="guides-heading">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
                        <div>
                            <span className="eyebrow">{t.contact.guidesEyebrow}</span>
                            <h2 id="guides-heading" className="section-title" style={{ marginBottom: 4 }}>
                                {t.contact.guidesTitle}
                            </h2>
                            <p className="muted" style={{ fontSize: 14.5, margin: 0 }}>
                                {t.contact.guidesSubtitle}
                            </p>
                        </div>
                    </div>

                    {guides.length === 0 ? (
                        <div className="card" style={{ padding: 28, textAlign: 'center' }}>
                            <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                                Guide details will be updated soon. Call our front desk at{' '}
                                <a href={managerPhoneHref} style={{ fontWeight: 600 }}>{manager.phone}</a> to arrange a local temple guide.
                            </p>
                        </div>
                    ) : (
                        <div className="grid-3">
                            {guides.map((guide) => {
                                const guideDigits = (guide.phone || '').replace(/[^\d]/g, '');
                                const guideTel = guide.phone ? `tel:${guide.phone.replace(/\s+/g, '')}` : managerPhoneHref;
                                const guideWa = guideDigits ? `https://wa.me/${guideDigits}` : managerWhatsAppHref;
                                const hasPhoto = Boolean(guide.photo && !failedGuidePhotos[guide.id]);

                                return (
                                    <article
                                        key={guide.id}
                                        className="card lift"
                                        style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 16, height: '100%' }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                                            <div style={{ minWidth: 0 }}>
                                                {guide.city && (
                                                    <span className="chip" style={{ fontSize: 11.5, marginBottom: 8 }}>
                                                        {guide.city}
                                                    </span>
                                                )}
                                                <h3 style={{ fontSize: '1.55rem', margin: 0, color: 'var(--c-text)' }}>
                                                    {guide.name}
                                                </h3>
                                                {guide.role && (
                                                    <p className="muted" style={{ fontSize: 13.5, margin: '4px 0 0' }}>
                                                        {guide.role}
                                                    </p>
                                                )}
                                            </div>
                                            {hasPhoto ? (
                                                <img
                                                    src={guide.photo}
                                                    alt={`${guide.name} — ${guide.role}`}
                                                    width={110}
                                                    height={110}
                                                    loading="lazy"
                                                    onError={() => setFailedGuidePhotos(prev => ({ ...prev, [guide.id]: true }))}
                                                    style={{
                                                        width: 110,
                                                        height: 110,
                                                        borderRadius: 14,
                                                        objectFit: 'cover',
                                                        objectPosition: 'center top',
                                                        flexShrink: 0,
                                                        border: '2px solid var(--c-gold)',
                                                        boxShadow: 'var(--shadow)'
                                                    }}
                                                />
                                            ) : (
                                                <div
                                                    style={{
                                                        width: 110,
                                                        height: 110,
                                                        borderRadius: 14,
                                                        background: 'var(--c-maroon-soft)',
                                                        color: 'var(--c-maroon)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        flexShrink: 0,
                                                        border: '1px solid var(--c-border)'
                                                    }}
                                                >
                                                    <UserRound size={38} />
                                                </div>
                                            )}
                                        </div>

                                        {guide.bio && (
                                            <p className="muted" style={{ fontSize: 14, lineHeight: 1.65, margin: 0, flex: 1 }}>
                                                {guide.bio}
                                            </p>
                                        )}

                                        {(guide.languages || guide.experience) && (
                                            <div
                                                style={{
                                                    display: 'flex',
                                                    flexWrap: 'wrap',
                                                    gap: '8px 16px',
                                                    padding: '10px 14px',
                                                    borderRadius: 'var(--radius-sm)',
                                                    background: 'var(--c-sand)',
                                                    fontSize: 12.5,
                                                    color: 'var(--c-text-muted)'
                                                }}
                                            >
                                                {guide.languages && (
                                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                                        <Languages size={13} color="var(--c-maroon)" />
                                                        {guide.languages}
                                                    </span>
                                                )}
                                                {guide.experience && (
                                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                                        <Award size={13} color="var(--c-gold)" />
                                                        {guide.experience}
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                        <div style={{ borderTop: '1px solid var(--c-border)', paddingTop: 14, marginTop: 'auto', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                                            {guide.phone && (
                                                <a href={guideTel} className="btn" style={{ padding: '8px 16px', fontSize: 13 }}>
                                                    <Phone size={13} /> {t.contact.call}
                                                </a>
                                            )}
                                            <a
                                                href={guideWa}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="btn-outline"
                                                style={{ padding: '7px 14px', fontSize: 13 }}
                                            >
                                                <MessageCircle size={13} /> {t.contact.whatsapp}
                                            </a>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Property-Wise Front Desks */}
                <div id="front-desks" style={{ scrollMarginTop: 88 }}>
                    <div style={{ marginBottom: 24 }}>
                        <span className="eyebrow">{t.contact.frontDesksEyebrow}</span>
                        <h2 className="section-title" style={{ marginBottom: 0 }}>{t.contact.frontDesksTitle}</h2>
                    </div>

                    <div className="grid-3">
                        {properties.map((prop) => {
                            const shortCity = prop.city.includes(',') ? prop.city.split(',')[0].trim() : prop.city;
                            const phone = prop.contact_phone || BRAND.phone;
                            return (
                                <article key={prop.dbId || prop.id} className="card" style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 12 }}>
                                    <span className="chip" style={{ alignSelf: 'flex-start', fontSize: 12 }}>{shortCity}</span>
                                    <h3 style={{ fontSize: '1.5rem', margin: 0 }}>{prop.hotel_name || prop.name}</h3>
                                    <div className="muted" style={{ display: 'grid', gap: 8, fontSize: 13.5, flex: 1 }}>
                                        <span style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                                            <MapPin size={15} color="var(--c-maroon)" style={{ flexShrink: 0, marginTop: 3 }} />
                                            <span>{prop.address_line}, {prop.city}{prop.pincode ? ` - ${prop.pincode}` : ''}</span>
                                        </span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <Clock size={15} color="var(--c-maroon)" style={{ flexShrink: 0 }} />
                                            <span>Check-in {prop.check_in_time} · Check-out {prop.check_out_time}</span>
                                        </span>
                                    </div>
                                    <div style={{ borderTop: '1px solid var(--c-border)', paddingTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                                        <a href={`tel:${phone.replace(/\s+/g, '')}`} className="btn-outline" style={{ padding: '7px 14px', fontSize: 13 }}>
                                            <Phone size={13} /> {phone}
                                        </a>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Contact;
