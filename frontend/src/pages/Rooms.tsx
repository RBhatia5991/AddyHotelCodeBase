import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, Check, Clock, KeyRound, MapPin, Phone, RefreshCw } from 'lucide-react';
import { roomApi, guestHouseApi, type ApiRoom, type ApiCategory, type ApiGuestHouse } from '../services/api';
import { readCachedSettings, resolveRoomImages, siteMediaApi } from '../services/siteMedia';
import { RoomCard, type RoomAvailabilityStatus } from '../components/RoomCard';
import { useLanguage } from '../i18n/LanguageContext';

interface CategoryTemplate {
    id: 'ac' | 'non-ac' | 'hall';
    title: string;
    subtitle: string;
    capacity: string;
    bedType: string;
    defaultRate: number;
    images: string[];
    amenities: string[];
}

const CATEGORY_TEMPLATES: CategoryTemplate[] = [
    {
        id: 'ac',
        title: 'AC Room',
        subtitle: 'Air-conditioned deluxe room',
        capacity: 'Up to 2–3 guests',
        bedType: 'King / double',
        defaultRate: 2200,
        images: [
            '/images/guest_house/img_8528.jpg',
            '/images/guest_house/img_8525.jpg',
            '/images/guest_house/img_8522.jpg'
        ],
        amenities: [
            'Split air conditioner',
            'Attached private bath',
            'Free high-speed Wi-Fi',
            '24/7 hot & cold water'
        ]
    },
    {
        id: 'non-ac',
        title: 'Non-AC Room',
        subtitle: 'Standard comfort room',
        capacity: 'Up to 2 guests',
        bedType: 'Double / twin',
        defaultRate: 1200,
        images: [
            '/images/guest_house/img_8512.jpg',
            '/images/guest_house/img_8515.jpg',
            '/images/guest_house/img_8526.jpg'
        ],
        amenities: [
            'Air cooler and fan',
            'Attached private bath',
            'Free high-speed Wi-Fi',
            'Daily housekeeping'
        ]
    },
    {
        id: 'hall',
        title: 'Hall / Dormitory',
        subtitle: 'Spacious group hall',
        capacity: 'Up to 8–15 guests',
        bedType: 'Bunk beds, mattresses',
        defaultRate: 500,
        images: [
            '/images/guest_house/img_8497.jpg',
            '/images/guest_house/img_8498.jpg',
            '/images/guest_house/img_8504.jpg'
        ],
        amenities: [
            'Individual bedding and pillows',
            'Personal storage lockers',
            'Free high-speed Wi-Fi',
            '24/7 CCTV security'
        ]
    }
];

const FALLBACK_PROPERTIES: ApiGuestHouse[] = [
    {
        id: 'prop-7',
        dbId: 7,
        hotel_name: 'MBAM Sheetla Mata Guest House - Gokul',
        name: 'MBAM Sheetla Mata Guest House - Gokul',
        property_type: 'Guest House',
        description: 'Peaceful spiritual guest house along the sacred Yamuna ghats in Gokul, ideal for yatris and families seeking tranquility.',
        address_line: 'Main Parikrama Marg, Near Gokul Temple',
        city: 'Gokul, Mathura',
        state: 'Uttar Pradesh',
        pincode: '281303',
        contact_phone: '+91 98765 43210',
        contact_email: 'gokul@addyhotel.com',
        check_in_time: '12:00 PM',
        check_out_time: '11:00 AM',
        amenities: ['WiFi', 'Parking', 'Power Backup', 'Hot Water'],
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
        description: 'A Rajasthani-style heritage hotel in the heart of Mathura, with spacious air-conditioned suites and rooftop dining.',
        address_line: 'Civil Lines, Near Mathura Junction',
        city: 'Mathura',
        state: 'Uttar Pradesh',
        pincode: '281001',
        contact_phone: '+91 98765 11223',
        contact_email: 'mathura@addyhotel.com',
        check_in_time: '01:00 PM',
        check_out_time: '11:00 AM',
        amenities: ['WiFi', 'Parking', 'Breakfast', 'Power Backup'],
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
        description: 'Charming boutique riverside retreat minutes from Prem Mandir and Banke Bihari Temple, offering serene spiritual ambience.',
        address_line: 'Kesi Ghat Road, Raman Reti',
        city: 'Vrindavan',
        state: 'Uttar Pradesh',
        pincode: '281121',
        contact_phone: '+91 98765 99887',
        contact_email: 'vrindavan@addyhotel.com',
        check_in_time: '12:00 PM',
        check_out_time: '10:00 AM',
        amenities: ['WiFi', 'Parking', 'Power Backup', 'Hot Water'],
        status: 'Active',
        cover_image_url: '/images/guest_house/img_8512.jpg',
        totalRooms: 9,
        availableRooms: 6
    }
];

const Rooms: React.FC = () => {
    const { t } = useLanguage();
    const [searchParams, setSearchParams] = useSearchParams();
    const [properties, setProperties] = useState<ApiGuestHouse[]>(FALLBACK_PROPERTIES);
    const [selectedPropertyId, setSelectedPropertyId] = useState<number | 'all'>('all');
    const [categories, setCategories] = useState<ApiCategory[]>([]);
    const [rooms, setRooms] = useState<ApiRoom[]>([]);
    const [siteSettings, setSiteSettings] = useState<Record<string, string>>(() => readCachedSettings());
    const [initialLoading, setInitialLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const selectedCategory = searchParams.get('category') || 'any';

    useEffect(() => {
        const paramPropId = searchParams.get('propertyId') || searchParams.get('property');
        const paramLoc = searchParams.get('location')?.toLowerCase();

        if (paramPropId) {
            const num = Number(paramPropId);
            if (!isNaN(num)) {
                setSelectedPropertyId(num);
                return;
            }
        }
        if (paramLoc) {
            if (paramLoc.includes('gokul')) setSelectedPropertyId(7);
            else if (paramLoc.includes('mathura')) setSelectedPropertyId(2);
            else if (paramLoc.includes('vrindavan')) setSelectedPropertyId(3);
            return;
        }
        setSelectedPropertyId('all');
    }, [searchParams]);

    const handleSelectLocation = (id: number | 'all') => {
        setSelectedPropertyId(id);
        const next = new URLSearchParams(searchParams);
        next.delete('property');
        next.delete('location');
        if (id === 'all') {
            next.delete('propertyId');
        } else {
            next.set('propertyId', String(id));
        }
        setSearchParams(next);
    };

    const loadAllData = useCallback(async () => {
        try {
            setError(null);
            const [propsData, catsData, roomsData, settingsData] = await Promise.all([
                guestHouseApi.getAll().catch(() => FALLBACK_PROPERTIES),
                roomApi.getCategories().catch(() => []),
                roomApi.getRooms().catch(() => []),
                siteMediaApi.getSettings().catch(() => readCachedSettings())
            ]);
            setSiteSettings(settingsData);

            if (propsData && propsData.length > 0) {
                const order: Record<number, number> = { 7: 1, 2: 2, 3: 3 };
                const sorted = [...propsData].sort(
                    (a, b) => (order[a.dbId || 0] || 99) - (order[b.dbId || 0] || 99)
                );
                setProperties(sorted);
            }
            setCategories(catsData);
            setRooms(roomsData);
        } catch (err) {
            console.error('Failed to load hotel data:', err);
            setError('Could not load latest property updates from backend. Showing standard inventory.');
        } finally {
            setInitialLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAllData();
    }, [loadAllData]);

    const displayedProperties = selectedPropertyId === 'all'
        ? properties
        : properties.filter(p => p.dbId === selectedPropertyId);

    const visibleTemplates = selectedCategory !== 'any' && ['ac', 'non-ac', 'hall'].includes(selectedCategory)
        ? CATEGORY_TEMPLATES.filter(c => c.id === selectedCategory)
        : CATEGORY_TEMPLATES;

    const getPropertyCategoryStats = (propertyId: number, catId: 'ac' | 'non-ac' | 'hall') => {
        const backendCat = categories.find(c => (c.name || '').toLowerCase() === catId);

        const propRooms = rooms.filter(r => {
            if (r.guest_house_id !== propertyId) return false;
            const name = (r.category?.name || '').toLowerCase();
            const roomCat = String(r.room_category || '').toLowerCase();
            const isDormOrHall = name === 'hall' || roomCat.includes('dorm') || (r.capacity && r.capacity >= 8) || String(r.roomNumber || '').toLowerCase().includes('hall');

            if (catId === 'hall') return isDormOrHall;
            if (isDormOrHall) return false;
            if (catId === 'ac') return name === 'ac' || r.has_ac === true;
            return name === 'non-ac' || !r.has_ac;
        });

        const availableCount = propRooms.filter(r => r.status === 'available').length;
        const totalCount = propRooms.length;
        const availableRooms = propRooms.filter(r => r.status === 'available');
        const candidatePool = availableRooms.length > 0 ? availableRooms : propRooms;
        const chosenRoom = candidatePool[0];

        const rate = chosenRoom?.price_per_night
            ? Number(chosenRoom.price_per_night)
            : (propRooms.length > 0 && propRooms[0].price_per_night
                ? Number(propRooms[0].price_per_night)
                : (backendCat?.baseRate ? Number(backendCat.baseRate) : (catId === 'ac' ? 2200 : catId === 'non-ac' ? 1200 : 500)));

        let availability: RoomAvailabilityStatus = 'available';
        if (totalCount > 0 && availableCount === 0) {
            availability = 'soldout';
        } else if (totalCount > 0 && availableCount <= 1) {
            availability = 'limited';
        }

        return { totalCount, availableCount, rate, availability };
    };

    const buildBookUrl = (catId: string, propertyId: number) => {
        const params = new URLSearchParams();
        params.set('propertyId', String(propertyId));
        const checkIn = searchParams.get('checkIn');
        const checkOut = searchParams.get('checkOut');
        const guests = searchParams.get('guests');
        if (checkIn) params.set('checkIn', checkIn);
        if (checkOut) params.set('checkOut', checkOut);
        if (guests) params.set('guests', guests);
        return `/book/${catId}?${params.toString()}`;
    };

    return (
        <div className="section" style={{ paddingTop: 48, paddingBottom: 80 }}>
            <div className="container">
                {/* 1. Page Header */}
                <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto 32px' }}>
                    <span className="eyebrow">{t.rooms.eyebrow}</span>
                    <h1 className="section-title" style={{ fontSize: 'clamp(2.2rem, 4.4vw, 3.2rem)' }}>
                        {t.rooms.title}
                    </h1>
                    <p className="muted" style={{ fontSize: 15, marginBottom: 24 }}>
                        {t.rooms.subtitle}
                    </p>

                    {/* Slim Front Desk Policy Info Bar */}
                    <div
                        className="card"
                        style={{
                            padding: '14px 20px',
                            borderRadius: 'var(--radius)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 14,
                            textAlign: 'left'
                        }}
                    >
                        <span
                            style={{
                                width: 36,
                                height: 36,
                                borderRadius: '50%',
                                background: 'var(--c-gold-soft)',
                                color: 'var(--c-gold)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                            }}
                        >
                            <KeyRound size={17} />
                        </span>
                        <p className="muted" style={{ fontSize: 13, lineHeight: 1.5, margin: 0 }}>
                            <strong style={{ color: 'var(--c-text)' }}>{t.rooms.policyTitle}</strong>{' '}
                            {t.rooms.policyBody}
                        </p>
                    </div>
                </div>

                {/* Error Notice */}
                {error && (
                    <div
                        className="card"
                        style={{
                            maxWidth: 740,
                            margin: '0 auto 24px',
                            padding: '12px 18px',
                            background: 'var(--c-warning-soft)',
                            borderColor: 'var(--c-warning)',
                            color: 'var(--c-warning)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 12,
                            fontSize: 13
                        }}
                    >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                            <AlertCircle size={16} />
                            {error}
                        </span>
                        <button type="button" onClick={loadAllData} className="btn-outline" style={{ padding: '5px 12px', fontSize: 12 }}>
                            <RefreshCw size={12} /> Retry
                        </button>
                    </div>
                )}

                {/* 2. Pill Location Filters */}
                <div
                    role="tablist"
                    aria-label="Filter by location"
                    style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                        gap: 10,
                        marginBottom: 40
                    }}
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={selectedPropertyId === 'all'}
                        onClick={() => handleSelectLocation('all')}
                        className={selectedPropertyId === 'all' ? 'btn' : 'btn-outline'}
                        style={{
                            padding: '9px 20px',
                            background: selectedPropertyId === 'all' ? undefined : 'var(--c-surface)'
                        }}
                    >
                        {t.rooms.allLocations}
                    </button>

                    {properties.map(prop => {
                        const isSelected = selectedPropertyId === prop.dbId;
                        const shortCity = prop.dbId === 7 ? t.search.gokul : prop.dbId === 2 ? t.search.mathura : prop.dbId === 3 ? t.search.vrindavan : (prop.city.includes(',') ? prop.city.split(',')[0].trim() : prop.city);
                        return (
                            <button
                                key={prop.dbId}
                                type="button"
                                role="tab"
                                aria-selected={isSelected}
                                onClick={() => handleSelectLocation(prop.dbId)}
                                className={isSelected ? 'btn' : 'btn-outline'}
                                style={{
                                    padding: '9px 20px',
                                    background: isSelected ? undefined : 'var(--c-surface)'
                                }}
                            >
                                {shortCity}
                            </button>
                        );
                    })}

                    {selectedCategory !== 'any' && (
                        <button
                            type="button"
                            onClick={() => {
                                const next = new URLSearchParams(searchParams);
                                next.delete('category');
                                setSearchParams(next);
                            }}
                            className="btn-outline"
                            style={{ padding: '9px 16px', fontSize: 13 }}
                        >
                            {t.rooms.clearFilter} ({selectedCategory.toUpperCase()}) ×
                        </button>
                    )}
                </div>

                {/* 3. Skeleton Loader or Location Sections */}
                {initialLoading ? (
                    <div className="card" style={{ padding: 32 }}>
                        <div className="skeleton" style={{ height: 14, width: 180, marginBottom: 12 }} />
                        <div className="skeleton" style={{ height: 32, width: 320, marginBottom: 12 }} />
                        <div className="skeleton" style={{ height: 16, width: '60%', marginBottom: 28 }} />
                        <div className="grid-3">
                            {[1, 2, 3].map(n => (
                                <div key={n} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                                    <div className="skeleton" style={{ height: 200, borderRadius: 0 }} />
                                    <div style={{ padding: 20, display: 'grid', gap: 12 }}>
                                        <div className="skeleton" style={{ height: 22, width: '55%' }} />
                                        <div className="skeleton" style={{ height: 38, width: '100%' }} />
                                        <div className="skeleton" style={{ height: 64, width: '100%' }} />
                                        <div className="skeleton" style={{ height: 36, width: '100%' }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
                        {displayedProperties.map((prop) => {
                            const orderIdx = properties.findIndex(p => p.dbId === prop.dbId);
                            const shortCity = prop.city.includes(',') ? prop.city.split(',')[0].trim() : prop.city;
                            const propertyName = prop.hotel_name || prop.name;

                            return (
                                <section
                                    key={prop.dbId}
                                    className="card"
                                    style={{ padding: '32px 28px' }}
                                    aria-labelledby={`location-${prop.dbId}`}
                                >
                                    {/* Location Header */}
                                    <div
                                        style={{
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            justifyContent: 'space-between',
                                            alignItems: 'flex-start',
                                            gap: 20,
                                            paddingBottom: 24,
                                            marginBottom: 28,
                                            borderBottom: '1px solid var(--c-border)'
                                        }}
                                    >
                                        <div style={{ flex: '1 1 420px' }}>
                                            <span className="eyebrow" style={{ color: 'var(--c-text-muted)', letterSpacing: '0.16em' }}>
                                                {t.rooms.locationOf} {orderIdx + 1} / {properties.length} · {prop.dbId === 7 ? t.search.gokul : prop.dbId === 2 ? t.search.mathura : prop.dbId === 3 ? t.search.vrindavan : shortCity}
                                            </span>
                                            <h2
                                                id={`location-${prop.dbId}`}
                                                style={{ fontSize: 'clamp(1.7rem, 3vw, 2.2rem)', color: 'var(--c-text)', margin: '6px 0 8px' }}
                                            >
                                                {propertyName}
                                            </h2>
                                            <p className="muted" style={{ fontSize: 14, maxWidth: 620, marginBottom: 14 }}>
                                                {prop.description}
                                            </p>
                                            <div
                                                className="muted"
                                                style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 18px', fontSize: 13 }}
                                            >
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                                    <MapPin size={14} color="var(--c-maroon)" />
                                                    {prop.address_line}
                                                </span>
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                                    <Clock size={14} color="var(--c-maroon)" />
                                                    {t.rooms.checkInLabel} {prop.check_in_time} · {t.rooms.checkOutLabel} {prop.check_out_time}
                                                </span>
                                                {prop.contact_phone && (
                                                    <a
                                                        href={`tel:${prop.contact_phone.replace(/\s+/g, '')}`}
                                                        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'inherit' }}
                                                    >
                                                        <Phone size={14} color="var(--c-maroon)" />
                                                        {prop.contact_phone}
                                                    </a>
                                                )}
                                            </div>
                                        </div>

                                        {/* Tidy Amenity Chips */}
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, maxWidth: 320, justifyContent: 'flex-end' }}>
                                            {(prop.amenities || ['WiFi', 'Parking', 'Breakfast', 'Power Backup']).slice(0, 4).map((amenity) => (
                                                <span key={amenity} className="chip" style={{ fontSize: 12 }}>
                                                    <Check size={12} color="var(--c-success)" />
                                                    {amenity}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* 3 Room Category Cards */}
                                    <div className="grid-3">
                                        {visibleTemplates.map(cat => {
                                            const stats = getPropertyCategoryStats(prop.dbId, cat.id);
                                            const localizedCat = t.rooms.categories[cat.id];
                                            const localizedCity = prop.dbId === 7 ? t.search.gokul : prop.dbId === 2 ? t.search.mathura : prop.dbId === 3 ? t.search.vrindavan : shortCity;
                                            return (
                                                <RoomCard
                                                    key={cat.id}
                                                    title={localizedCat.title}
                                                    subtitle={localizedCat.subtitle}
                                                    cityLabel={localizedCity}
                                                    propertyName={propertyName}
                                                    images={resolveRoomImages(siteSettings, prop.dbId, cat.id, cat.images)}
                                                    availability={stats.availability}
                                                    capacity={localizedCat.capacity}
                                                    bedType={localizedCat.bedType}
                                                    amenities={localizedCat.amenities}
                                                    rate={stats.rate}
                                                    rateUnit={cat.id === 'hall' ? t.rooms.perBedNight : t.rooms.perNight}
                                                    bookUrl={buildBookUrl(cat.id, prop.dbId)}
                                                />
                                            );
                                        })}
                                    </div>
                                </section>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Rooms;
