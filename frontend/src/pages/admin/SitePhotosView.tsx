import React, { useEffect, useRef, useState } from 'react';
import {
    Building2, BedDouble, Image as ImageIcon, Upload, RotateCcw,
    Save, Check, Sparkles, ChevronDown, ChevronUp, Loader2
} from 'lucide-react';
import { useAdminData } from '../../context/AdminDataContext';
import { GUEST_HOUSE_PHOTOS } from '../../data/drivePhotos';
import { SITE_MEDIA_DEFAULTS, isBlockedPortrait, siteMediaApi } from '../../services/siteMedia';

type MediaTab = 'locations' | 'rooms' | 'hero';

const GALLERY_CHOICES = [
    { label: 'Prem Mandir Temple', url: '/images/temple_bg_clean.jpg' },
    ...GUEST_HOUSE_PHOTOS
        .filter(p => !isBlockedPortrait(p.url))
        .map(p => ({ label: p.filename, url: p.url }))
];

interface PhotoSlotCardProps {
    title: string;
    subtitle: string;
    value: string;
    defaultValue: string;
    onChange: (url: string) => void;
    onUpload: (file: File) => Promise<void>;
    isUploading: boolean;
}

const PhotoSlotCard: React.FC<PhotoSlotCardProps> = ({
    title,
    subtitle,
    value,
    defaultValue,
    onChange,
    onUpload,
    isUploading
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [galleryOpen, setGalleryOpen] = useState(false);
    const previewSrc = value || defaultValue;

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        await onUpload(file);
        e.target.value = '';
    };

    return (
        <div className="card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            {/* Live Preview */}
            <div style={{ position: 'relative', height: 210, background: 'var(--c-sand)', overflow: 'hidden' }}>
                <img
                    src={previewSrc}
                    alt={title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    onError={(e) => {
                        const target = e.currentTarget;
                        if (target.src !== defaultValue) target.src = defaultValue;
                    }}
                />
                {value && value !== defaultValue && (
                    <span
                        className="badge badge-success"
                        style={{ position: 'absolute', top: 12, right: 12 }}
                    >
                        Custom photo
                    </span>
                )}
            </div>

            {/* Controls */}
            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
                <div>
                    <h3 style={{ fontSize: '1.35rem', color: 'var(--c-text)', margin: '0 0 2px' }}>{title}</h3>
                    <p className="muted" style={{ fontSize: 12.5, margin: 0 }}>{subtitle}</p>
                </div>

                {/* Action buttons */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        style={{ display: 'none' }}
                        onChange={handleFileSelect}
                    />
                    <button
                        type="button"
                        disabled={isUploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="btn"
                        style={{ padding: '7px 14px', fontSize: 12.5 }}
                    >
                        {isUploading ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Upload size={14} />}
                        {isUploading ? 'Uploading…' : 'Upload Photo'}
                    </button>

                    <button
                        type="button"
                        onClick={() => setGalleryOpen(o => !o)}
                        className="btn-outline"
                        style={{ padding: '7px 13px', fontSize: 12.5 }}
                    >
                        <ImageIcon size={14} />
                        Gallery
                        {galleryOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </button>

                    <button
                        type="button"
                        onClick={() => onChange(defaultValue)}
                        title="Reset to default photo"
                        className="btn-outline"
                        style={{ padding: '7px 10px', fontSize: 12.5 }}
                    >
                        <RotateCcw size={13} />
                    </button>
                </div>

                {/* URL Input */}
                <input
                    type="text"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="Or paste an image URL (/images/... or https://...)"
                    style={{
                        width: '100%',
                        padding: '8px 11px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--c-border)',
                        background: 'var(--c-bg)',
                        color: 'var(--c-text)',
                        fontSize: 12.5
                    }}
                />

                {/* Inline Gallery Picker */}
                {galleryOpen && (
                    <div
                        style={{
                            border: '1px solid var(--c-border)',
                            borderRadius: 'var(--radius-sm)',
                            padding: 10,
                            background: 'var(--c-bg)',
                            maxHeight: 210,
                            overflowY: 'auto'
                        }}
                    >
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(76px, 1fr))', gap: 8 }}>
                            {GALLERY_CHOICES.map((photo) => {
                                const selected = previewSrc === photo.url;
                                return (
                                    <button
                                        key={photo.url}
                                        type="button"
                                        onClick={() => {
                                            onChange(photo.url);
                                            setGalleryOpen(false);
                                        }}
                                        title={photo.label}
                                        style={{
                                            position: 'relative',
                                            padding: 0,
                                            height: 60,
                                            borderRadius: 6,
                                            overflow: 'hidden',
                                            cursor: 'pointer',
                                            border: selected ? '2px solid var(--c-maroon)' : '1px solid var(--c-border)',
                                            background: 'var(--c-surface)'
                                        }}
                                    >
                                        <img
                                            src={photo.url}
                                            alt={photo.label}
                                            loading="lazy"
                                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                        />
                                        {selected && (
                                            <span
                                                style={{
                                                    position: 'absolute',
                                                    top: 3,
                                                    right: 3,
                                                    width: 18,
                                                    height: 18,
                                                    borderRadius: '50%',
                                                    background: 'var(--c-maroon)',
                                                    color: '#fff',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center'
                                                }}
                                            >
                                                <Check size={11} />
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export const SitePhotosView: React.FC = () => {
    const { properties, updatePropertyAPI, showToast } = useAdminData();
    const [activeTab, setActiveTab] = useState<MediaTab>('locations');
    const [roomScope, setRoomScope] = useState<'all' | number>('all');
    const [settings, setSettings] = useState<Record<string, string>>({});
    const [propertyCovers, setPropertyCovers] = useState<Record<number, string>>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingKey, setUploadingKey] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;
        siteMediaApi.getSettings().then(data => {
            if (!mounted) return;
            setSettings(data);
            setLoading(false);
        });
        return () => { mounted = false; };
    }, []);

    useEffect(() => {
        const nextCovers: Record<number, string> = {};
        properties.forEach(p => {
            const dbId = p.dbId || Number(String(p.id).replace(/\D/g, ''));
            if (dbId) {
                nextCovers[dbId] = settings[`locationCover_${dbId}`] || p.cover_image_url || SITE_MEDIA_DEFAULTS.heroBgImage;
            }
        });
        setPropertyCovers(nextCovers);
    }, [properties, settings]);

    const handleUploadForKey = async (slotKey: string, file: File, applyFn: (url: string) => void) => {
        if (file.size > 10 * 1024 * 1024) {
            showToast('Please select an image smaller than 10 MB.', 'error');
            return;
        }
        setUploadingKey(slotKey);
        try {
            const uploadedUrl = await siteMediaApi.uploadImageFile(file);
            applyFn(uploadedUrl);
            showToast('Photo uploaded! Click "Save All Changes" to publish.', 'success');
        } catch (err: any) {
            showToast(err?.response?.data?.message || 'Failed to upload image.', 'error');
        } finally {
            setUploadingKey(null);
        }
    };

    const setSettingField = (key: string, val: string) => {
        setSettings(prev => ({ ...prev, [key]: val }));
    };

    const handleSaveAll = async () => {
        setSaving(true);
        try {
            // 1. Build settings payload including location cover keys
            const payload: Record<string, string> = { ...settings };
            Object.entries(propertyCovers).forEach(([dbIdStr, coverUrl]) => {
                if (coverUrl) {
                    payload[`locationCover_${dbIdStr}`] = coverUrl;
                }
            });

            await siteMediaApi.saveSettings(payload);

            // 2. Also update cover_image_url on each modified property in GuestHouse table
            for (const prop of properties) {
                const dbId = prop.dbId || Number(String(prop.id).replace(/\D/g, ''));
                if (!dbId) continue;
                const newCover = propertyCovers[dbId];
                if (newCover && newCover !== prop.cover_image_url) {
                    await updatePropertyAPI(dbId, { cover_image_url: newCover }).catch(() => {
                        // Setting fallback still saved
                    });
                }
            }

            showToast('All cover photos saved and live on the website!', 'success');
        } catch (err: any) {
            showToast(err?.response?.data?.message || 'Failed to save cover photos.', 'error');
        } finally {
            setSaving(false);
        }
    };

    const roomKey = (catId: 'ac' | 'non-ac' | 'hall') =>
        roomScope === 'all' ? `roomCover_${catId}` : `roomCover_${roomScope}_${catId}`;

    const roomDefault = (catId: 'ac' | 'non-ac' | 'hall') => {
        if (roomScope !== 'all' && settings[`roomCover_${catId}`]) {
            return settings[`roomCover_${catId}`];
        }
        return SITE_MEDIA_DEFAULTS[`roomCover_${catId}`];
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Header & Save Bar */}
            <div
                className="card"
                style={{
                    padding: '22px 26px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16
                }}
            >
                <div>
                    <h2 style={{ fontSize: '1.6rem', color: 'var(--c-text)', margin: '0 0 4px' }}>
                        Site Photos &amp; Cover Images
                    </h2>
                    <p className="muted" style={{ fontSize: 13.5, margin: 0 }}>
                        Update your property / location cards, room category covers, homepage hero banner, and highlight cards in one place.
                    </p>
                </div>

                <button
                    type="button"
                    disabled={saving || loading}
                    onClick={handleSaveAll}
                    className="btn"
                    style={{ padding: '10px 24px' }}
                >
                    {saving ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={15} />}
                    {saving ? 'Saving…' : 'Save All Changes'}
                </button>
            </div>

            {/* Section Tabs */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button
                    type="button"
                    onClick={() => setActiveTab('locations')}
                    className={activeTab === 'locations' ? 'btn' : 'btn-outline'}
                    style={{ background: activeTab === 'locations' ? undefined : 'var(--c-surface)' }}
                >
                    <Building2 size={15} /> Property &amp; Location Cards
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('rooms')}
                    className={activeTab === 'rooms' ? 'btn' : 'btn-outline'}
                    style={{ background: activeTab === 'rooms' ? undefined : 'var(--c-surface)' }}
                >
                    <BedDouble size={15} /> Room Card Covers
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('hero')}
                    className={activeTab === 'hero' ? 'btn' : 'btn-outline'}
                    style={{ background: activeTab === 'hero' ? undefined : 'var(--c-surface)' }}
                >
                    <Sparkles size={15} /> Hero &amp; Highlight Cards
                </button>
            </div>

            {loading ? (
                <div className="grid-3">
                    {[1, 2, 3].map(n => (
                        <div key={n} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                            <div className="skeleton" style={{ height: 210, borderRadius: 0 }} />
                            <div style={{ padding: 20, display: 'grid', gap: 10 }}>
                                <div className="skeleton" style={{ height: 20, width: '60%' }} />
                                <div className="skeleton" style={{ height: 34, width: '100%' }} />
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <>
                    {/* TAB 1: PROPERTY & LOCATION CARD COVERS */}
                    {activeTab === 'locations' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <p className="muted" style={{ fontSize: 13.5, margin: 0 }}>
                                These cover photos appear on the homepage <strong>Three holy locations</strong> cards and in property listings.
                            </p>
                            <div className="grid-3">
                                {properties.map((prop) => {
                                    const dbId = prop.dbId || Number(String(prop.id).replace(/\D/g, ''));
                                    const defaultForProp =
                                        dbId === 7 ? SITE_MEDIA_DEFAULTS.locationCover_7 :
                                        dbId === 2 ? SITE_MEDIA_DEFAULTS.locationCover_2 :
                                        dbId === 3 ? SITE_MEDIA_DEFAULTS.locationCover_3 :
                                        SITE_MEDIA_DEFAULTS.heroBgImage;
                                    const currentVal = propertyCovers[dbId] || '';
                                    const slotId = `prop-${dbId}`;

                                    return (
                                        <PhotoSlotCard
                                            key={prop.id}
                                            title={prop.hotel_name || prop.name}
                                            subtitle={`${prop.city} · Property / Location card cover`}
                                            value={currentVal}
                                            defaultValue={defaultForProp}
                                            onChange={(url) => {
                                                setPropertyCovers(prev => ({ ...prev, [dbId]: url }));
                                                setSettingField(`locationCover_${dbId}`, url);
                                            }}
                                            onUpload={(file) =>
                                                handleUploadForKey(slotId, file, (url) => {
                                                    setPropertyCovers(prev => ({ ...prev, [dbId]: url }));
                                                    setSettingField(`locationCover_${dbId}`, url);
                                                })
                                            }
                                            isUploading={uploadingKey === slotId}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* TAB 2: ROOM CARD COVERS */}
                    {activeTab === 'rooms' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                            <div
                                className="card"
                                style={{
                                    padding: '14px 18px',
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: 12
                                }}
                            >
                                <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--c-text)' }}>
                                    Apply room covers to:
                                </span>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                    <button
                                        type="button"
                                        onClick={() => setRoomScope('all')}
                                        className={roomScope === 'all' ? 'btn' : 'btn-outline'}
                                        style={{ padding: '6px 14px', fontSize: 12.5 }}
                                    >
                                        All Locations (Default)
                                    </button>
                                    {properties.map(prop => {
                                        const dbId = prop.dbId || Number(String(prop.id).replace(/\D/g, ''));
                                        const cityLabel = prop.city.split(',')[0].trim();
                                        return (
                                            <button
                                                key={prop.id}
                                                type="button"
                                                onClick={() => setRoomScope(dbId)}
                                                className={roomScope === dbId ? 'btn' : 'btn-outline'}
                                                style={{ padding: '6px 14px', fontSize: 12.5 }}
                                            >
                                                {cityLabel} Only
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="grid-3">
                                {([
                                    { id: 'ac', title: 'AC Room Cover', subtitle: 'Air-conditioned deluxe room card photo' },
                                    { id: 'non-ac', title: 'Non-AC Room Cover', subtitle: 'Standard comfort room card photo' },
                                    { id: 'hall', title: 'Hall / Dormitory Cover', subtitle: 'Spacious group hall card photo' }
                                ] as const).map(cat => {
                                    const key = roomKey(cat.id);
                                    const defVal = roomDefault(cat.id);
                                    return (
                                        <PhotoSlotCard
                                            key={key}
                                            title={cat.title}
                                            subtitle={cat.subtitle}
                                            value={settings[key] || ''}
                                            defaultValue={defVal}
                                            onChange={(url) => setSettingField(key, url)}
                                            onUpload={(file) => handleUploadForKey(key, file, (url) => setSettingField(key, url))}
                                            isUploading={uploadingKey === key}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* TAB 3: HERO, HIGHLIGHTS & BACKGROUNDS */}
                    {activeTab === 'hero' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
                            <div>
                                <h3 style={{ fontSize: '1.35rem', color: 'var(--c-text)', marginBottom: 14 }}>
                                    Hero &amp; Page Backgrounds
                                </h3>
                                <div className="grid-3">
                                    <PhotoSlotCard
                                        title="Homepage Hero Background"
                                        subtitle='Behind "Rest peacefully, close to the temples"'
                                        value={settings.heroBgImage || ''}
                                        defaultValue={SITE_MEDIA_DEFAULTS.heroBgImage}
                                        onChange={(url) => setSettingField('heroBgImage', url)}
                                        onUpload={(file) => handleUploadForKey('heroBgImage', file, (url) => setSettingField('heroBgImage', url))}
                                        isUploading={uploadingKey === 'heroBgImage'}
                                    />
                                    <PhotoSlotCard
                                        title="Page Background Watermark"
                                        subtitle="Subtle faded temple background across pages"
                                        value={settings.siteWatermarkImage || ''}
                                        defaultValue={SITE_MEDIA_DEFAULTS.siteWatermarkImage}
                                        onChange={(url) => setSettingField('siteWatermarkImage', url)}
                                        onUpload={(file) => handleUploadForKey('siteWatermarkImage', file, (url) => setSettingField('siteWatermarkImage', url))}
                                        isUploading={uploadingKey === 'siteWatermarkImage'}
                                    />
                                    <PhotoSlotCard
                                        title="Login Page Visual"
                                        subtitle="Left panel image on the Sign In screen"
                                        value={settings.loginBgImage || ''}
                                        defaultValue={SITE_MEDIA_DEFAULTS.loginBgImage}
                                        onChange={(url) => setSettingField('loginBgImage', url)}
                                        onUpload={(file) => handleUploadForKey('loginBgImage', file, (url) => setSettingField('loginBgImage', url))}
                                        isUploading={uploadingKey === 'loginBgImage'}
                                    />
                                </div>
                            </div>

                            <div>
                                <h3 style={{ fontSize: '1.35rem', color: 'var(--c-text)', marginBottom: 14 }}>
                                    &ldquo;Why stay with us&rdquo; Highlight Cards
                                </h3>
                                <div className="grid-3">
                                    <PhotoSlotCard
                                        title="Comfortable rooms"
                                        subtitle="First highlight card on the homepage"
                                        value={settings.highlight1Image || ''}
                                        defaultValue={SITE_MEDIA_DEFAULTS.highlight1Image}
                                        onChange={(url) => setSettingField('highlight1Image', url)}
                                        onUpload={(file) => handleUploadForKey('highlight1Image', file, (url) => setSettingField('highlight1Image', url))}
                                        isUploading={uploadingKey === 'highlight1Image'}
                                    />
                                    <PhotoSlotCard
                                        title="Prime location"
                                        subtitle="Second highlight card on the homepage"
                                        value={settings.highlight2Image || ''}
                                        defaultValue={SITE_MEDIA_DEFAULTS.highlight2Image}
                                        onChange={(url) => setSettingField('highlight2Image', url)}
                                        onUpload={(file) => handleUploadForKey('highlight2Image', file, (url) => setSettingField('highlight2Image', url))}
                                        isUploading={uploadingKey === 'highlight2Image'}
                                    />
                                    <PhotoSlotCard
                                        title="Warm service"
                                        subtitle="Third highlight card on the homepage"
                                        value={settings.highlight3Image || ''}
                                        defaultValue={SITE_MEDIA_DEFAULTS.highlight3Image}
                                        onChange={(url) => setSettingField('highlight3Image', url)}
                                        onUpload={(file) => handleUploadForKey('highlight3Image', file, (url) => setSettingField('highlight3Image', url))}
                                        isUploading={uploadingKey === 'highlight3Image'}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};
