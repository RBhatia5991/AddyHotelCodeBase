import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export type RoomAvailabilityStatus = 'available' | 'limited' | 'soldout';

export interface RoomCardProps {
    title: string;
    subtitle: string;
    cityLabel: string;
    propertyName: string;
    images: string[];
    fallbackImage?: string;
    availability: RoomAvailabilityStatus;
    capacity: string;
    bedType: string;
    amenities: string[];
    rate: number;
    rateUnit: string;
    bookUrl: string;
}

const AVAILABILITY_META: Record<RoomAvailabilityStatus, { label: string; className: string }> = {
    available: { label: 'Available', className: 'badge badge-success' },
    limited: { label: 'Limited', className: 'badge badge-warning' },
    soldout: { label: 'Sold out', className: 'badge badge-slate' }
};

export const RoomCard: React.FC<RoomCardProps> = ({
    title,
    subtitle,
    cityLabel,
    propertyName,
    images,
    fallbackImage = '/images/guest_house/img_8528.jpg',
    availability,
    capacity,
    bedType,
    amenities,
    rate,
    rateUnit,
    bookUrl
}) => {
    const { t } = useLanguage();
    const [activeIdx, setActiveIdx] = useState(0);
    const safeImages = images.length > 0 ? images : [fallbackImage];
    const currentImg = safeImages[activeIdx] || safeImages[0];
    const badgeLabel = availability === 'available' ? t.rooms.available : availability === 'limited' ? t.rooms.limited : t.rooms.soldOut;
    const badgeClass = AVAILABILITY_META[availability].className;

    return (
        <article
            className="card lift"
            style={{
                padding: 0,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                height: '100%'
            }}
        >
            {/* Calm photo carousel */}
            <div style={{ position: 'relative', height: 240, background: 'var(--c-sand)', overflow: 'hidden' }}>
                <img
                    src={currentImg}
                    alt={`${title} at ${propertyName}`}
                    loading="lazy"
                    decoding="async"
                    width={600}
                    height={400}
                    className="img-cover"
                    style={{ height: '100%' }}
                    onError={(e) => {
                        const target = e.currentTarget;
                        if (target.src !== fallbackImage) {
                            target.src = fallbackImage;
                        }
                    }}
                />

                {/* Top-left category chip */}
                <span
                    className="chip"
                    style={{
                        position: 'absolute',
                        top: 12,
                        left: 12,
                        fontSize: 11.5,
                        fontWeight: 600,
                        background: 'color-mix(in srgb, var(--c-surface) 92%, transparent)',
                        backdropFilter: 'blur(6px)'
                    }}
                >
                    {title}
                </span>

                {/* Top-right muted availability badge */}
                <span
                    className={badgeClass}
                    style={{ position: 'absolute', top: 12, right: 12 }}
                >
                    {badgeLabel}
                </span>

                {/* Small carousel dots */}
                {safeImages.length > 1 && (
                    <div
                        role="tablist"
                        aria-label={`${title} photos`}
                        style={{
                            position: 'absolute',
                            bottom: 10,
                            right: 12,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '5px 8px',
                            borderRadius: 'var(--radius-pill)',
                            background: 'rgba(28, 22, 18, 0.45)',
                            backdropFilter: 'blur(4px)'
                        }}
                    >
                        {safeImages.map((_, idx) => {
                            const active = idx === activeIdx;
                            return (
                                <button
                                    key={idx}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    aria-label={`View photo ${idx + 1} of ${safeImages.length}`}
                                    onClick={() => setActiveIdx(idx)}
                                    style={{
                                        width: active ? 8 : 6,
                                        height: active ? 8 : 6,
                                        borderRadius: '50%',
                                        border: 'none',
                                        padding: 0,
                                        cursor: 'pointer',
                                        background: active ? '#fff' : 'rgba(255,255,255,0.45)',
                                        transition: 'all var(--ease)'
                                    }}
                                />
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Card body */}
            <div style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 15, flex: 1 }}>
                <div>
                    <h3 style={{ fontSize: '1.6rem', color: 'var(--c-text)', marginBottom: 4 }}>
                        {title}
                    </h3>
                    <p className="muted" style={{ fontSize: 14 }}>{subtitle}</p>
                </div>

                {/* Subtle room allocation note */}
                <div
                    style={{
                        background: 'var(--c-sand)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '9px 12px',
                        fontSize: 12.5,
                        color: 'var(--c-text-muted)',
                        lineHeight: 1.45
                    }}
                >
                    {t.rooms.allocatedAtCheckIn} ({cityLabel})
                </div>

                {/* Capacity & Bed Type two-column block */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                        <span className="muted" style={{ display: 'block', fontSize: 11.5 }}>{t.rooms.capacity}</span>
                        <strong style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--c-text)' }}>{capacity}</strong>
                    </div>
                    <div>
                        <span className="muted" style={{ display: 'block', fontSize: 11.5 }}>{t.rooms.bedType}</span>
                        <strong style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--c-text)' }}>{bedType}</strong>
                    </div>
                </div>

                {/* Amenities list */}
                <ul style={{ listStyle: 'none', display: 'grid', gap: 6, margin: 0, padding: 0 }}>
                    {amenities.slice(0, 4).map((amenity) => (
                        <li
                            key={amenity}
                            className="muted"
                            style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}
                        >
                            <Check size={13} color="var(--c-maroon)" style={{ flexShrink: 0 }} />
                            <span>{amenity}</span>
                        </li>
                    ))}
                </ul>

                {/* Price & Book CTA */}
                <div
                    style={{
                        borderTop: '1px solid var(--c-border)',
                        paddingTop: 16,
                        marginTop: 'auto',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                        <span className="serif" style={{ fontSize: '1.75rem', fontWeight: 600, color: 'var(--c-text)' }}>
                            ₹{rate.toLocaleString('en-IN')}
                        </span>
                        <span className="muted" style={{ fontSize: 12.5 }}>{rateUnit}</span>
                    </div>

                    {availability === 'soldout' ? (
                        <button type="button" className="btn" disabled style={{ padding: '9px 20px' }}>
                            {t.rooms.soldOut}
                        </button>
                    ) : (
                        <Link to={bookUrl} className="btn" style={{ padding: '9px 22px', whiteSpace: 'nowrap' }}>
                            {t.rooms.book}
                        </Link>
                    )}
                </div>
            </div>
        </article>
    );
};
