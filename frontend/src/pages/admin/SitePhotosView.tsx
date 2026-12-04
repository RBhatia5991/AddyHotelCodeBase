import React, { useEffect, useRef, useState } from 'react';
import {
    Building2, BedDouble, Image as ImageIcon, Upload, RotateCcw,
    Save, Check, Sparkles, ChevronDown, ChevronUp, Loader2, UserRound,
    Compass, PlusCircle, Trash2
} from 'lucide-react';
import { BRAND } from '../../config/brand';
import { useAdminData } from '../../context/AdminDataContext';
import { GUEST_HOUSE_PHOTOS } from '../../data/drivePhotos';
import {
    SITE_MEDIA_DEFAULTS, isBlockedPortrait, parseSiteGuides,
    siteMediaApi, type SiteGuide
} from '../../services/siteMedia';

type MediaTab = 'locations' | 'rooms' | 'hero' | 'manager' | 'guides';

const GALLERY_CHOICES = [
    { label: 'Prem Mandir Temple', url: '/images/temple_bg_clean.jpg' },
    ...GUEST_HOUSE_PHOTOS
        .filter(p => !isBlockedPortrait(p.url))
        .map(p => ({ label: p.filename, url: p.url }))
];

const MANAGER_GALLERY_CHOICES = [
    ...GUEST_HOUSE_PHOTOS
        .filter(p => isBlockedPortrait(p.url))
        .map(p => ({ label: p.filename, url: p.url })),
    ...GALLERY_CHOICES
];

interface PhotoSlotCardProps {
    title: string;
    subtitle: string;
    value: string;
    defaultValue: string;
    onChange: (url: string) => void;
    onUpload: (file: File) => Promise<void>;
    isUploading: boolean;
    galleryChoices?: Array<{ label: string; url: string }>;
    imagePosition?: string;
}

const PhotoSlotCard: React.FC<PhotoSlotCardProps> = ({
    title,
    subtitle,
    value,
    defaultValue,
    onChange,
    onUpload,
    isUploading,
    galleryChoices = GALLERY_CHOICES,
    imagePosition = 'center'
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
                    style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: imagePosition, display: 'block' }}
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
                            {galleryChoices.map((photo) => {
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
    const [guides, setGuides] = useState<SiteGuide[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingKey, setUploadingKey] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;
        siteMediaApi.getSettings().then(data => {
            if (!mounted) return;
            setSettings(data);
            setGuides(parseSiteGuides(data));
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

    const handleAddGuide = () => {
        const newGuide: SiteGuide = {
            id: `guide-${Date.now()}`,
            name: '',
            role: 'Local Temple Guide',
            city: 'Gokul',
            phone: '',
            languages: 'Hindi, English',
            experience: '',
            bio: '',
            photo: ''
        };
        setGuides(prev => [...prev, newGuide]);
    };

    const handleUpdateGuide = (id: string, patch: Partial<SiteGuide>) => {
        setGuides(prev => prev.map(g => (g.id === id ? { ...g, ...patch } : g)));
    };

    const handleDeleteGuide = (id: string) => {
        setGuides(prev => prev.filter(g => g.id !== id));
    };

    const handleSaveAll = async () => {
        setSaving(true);
        try {
            // 1. Build settings payload including location cover keys & guides
            const cleanedGuides = guides
                .map(g => ({ ...g, name: g.name.trim() }))
                .filter(g => g.name.length > 0);
            const payload: Record<string, string> = {
                ...settings,
                siteGuides: JSON.stringify(cleanedGuides)
            };
            Object.entries(propertyCovers).forEach(([dbIdStr, coverUrl]) => {
                if (coverUrl) {
                    payload[`locationCover_${dbIdStr}`] = coverUrl;
                }
            });

            await siteMediaApi.saveSettings(payload);
            setGuides(cleanedGuides);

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
                <button
                    type="button"
                    onClick={() => setActiveTab('manager')}
                    className={activeTab === 'manager' ? 'btn' : 'btn-outline'}
                    style={{ background: activeTab === 'manager' ? undefined : 'var(--c-surface)' }}
                >
                    <UserRound size={15} /> Manager Photo &amp; Info
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('guides')}
                    className={activeTab === 'guides' ? 'btn' : 'btn-outline'}
                    style={{ background: activeTab === 'guides' ? undefined : 'var(--c-surface)' }}
                >
                    <Compass size={15} /> Our Guides ({guides.length})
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
                    {/* TAB 4: MANAGER PHOTO & CONTACT INFO */}
                    {activeTab === 'manager' && (
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
                                gap: 24,
                                alignItems: 'start'
                            }}
                        >
                            <PhotoSlotCard
                                title="Manager Profile Photo"
                                subtitle="Shown on the Contact page Manager Information card"
                                value={settings.managerPhoto || ''}
                                defaultValue={SITE_MEDIA_DEFAULTS.managerPhoto}
                                onChange={(url) => setSettingField('managerPhoto', url)}
                                onUpload={(file) => handleUploadForKey('managerPhoto', file, (url) => setSettingField('managerPhoto', url))}
                                isUploading={uploadingKey === 'managerPhoto'}
                                galleryChoices={MANAGER_GALLERY_CHOICES}
                                imagePosition="center top"
                            />

                            <div className="card" style={{ padding: 26, display: 'grid', gap: 14 }}>
                                <div>
                                    <h3 style={{ fontSize: '1.35rem', color: 'var(--c-text)', margin: '0 0 4px' }}>
                                        Manager Contact Details
                                    </h3>
                                    <p className="muted" style={{ fontSize: 13, margin: 0 }}>
                                        Optional overrides displayed alongside the manager&apos;s photo on the Contact page.
                                    </p>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>Manager Name</label>
                                        <input
                                            type="text"
                                            value={settings.managerName ?? ''}
                                            onChange={(e) => setSettingField('managerName', e.target.value)}
                                            placeholder={BRAND.manager.name}
                                            style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--c-border)', background: 'var(--c-bg)', color: 'var(--c-text)', fontSize: 13.5 }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>Role / Title</label>
                                        <input
                                            type="text"
                                            value={settings.managerTitle ?? ''}
                                            onChange={(e) => setSettingField('managerTitle', e.target.value)}
                                            placeholder={BRAND.manager.title}
                                            style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--c-border)', background: 'var(--c-bg)', color: 'var(--c-text)', fontSize: 13.5 }}
                                        />
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>Direct Phone</label>
                                        <input
                                            type="text"
                                            value={settings.managerPhone ?? ''}
                                            onChange={(e) => setSettingField('managerPhone', e.target.value)}
                                            placeholder={BRAND.manager.phone}
                                            style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--c-border)', background: 'var(--c-bg)', color: 'var(--c-text)', fontSize: 13.5 }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>Email</label>
                                        <input
                                            type="email"
                                            value={settings.managerEmail ?? ''}
                                            onChange={(e) => setSettingField('managerEmail', e.target.value)}
                                            placeholder={BRAND.manager.email}
                                            style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--c-border)', background: 'var(--c-bg)', color: 'var(--c-text)', fontSize: 13.5 }}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>Availability Hours</label>
                                    <input
                                        type="text"
                                        value={settings.managerHours ?? ''}
                                        onChange={(e) => setSettingField('managerHours', e.target.value)}
                                        placeholder={BRAND.manager.hours}
                                        style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--c-border)', background: 'var(--c-bg)', color: 'var(--c-text)', fontSize: 13.5 }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>Welcome Note</label>
                                    <textarea
                                        rows={3}
                                        value={settings.managerNote ?? ''}
                                        onChange={(e) => setSettingField('managerNote', e.target.value)}
                                        placeholder={BRAND.manager.note}
                                        style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--c-border)', background: 'var(--c-bg)', color: 'var(--c-text)', fontSize: 13.5, resize: 'vertical' }}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                    {/* TAB 5: OUR GUIDES */}
                    {activeTab === 'guides' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                            <div
                                className="card"
                                style={{
                                    padding: '16px 22px',
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: 12
                                }}
                            >
                                <div>
                                    <h3 style={{ fontSize: '1.25rem', color: 'var(--c-text)', margin: '0 0 2px' }}>
                                        Manage Local Temple Guides
                                    </h3>
                                    <p className="muted" style={{ fontSize: 13, margin: 0 }}>
                                        Add guides, upload their photo, and edit contact details displayed under &ldquo;Our Guides&rdquo; on the Contact page.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleAddGuide}
                                    className="btn"
                                    style={{ padding: '9px 18px', fontSize: 13 }}
                                >
                                    <PlusCircle size={15} /> Add Guide
                                </button>
                            </div>

                            {guides.length === 0 ? (
                                <div className="card" style={{ padding: 36, textAlign: 'center' }}>
                                    <p className="muted" style={{ marginBottom: 14 }}>No guides added yet.</p>
                                    <button type="button" onClick={handleAddGuide} className="btn">
                                        <PlusCircle size={15} /> Add Your First Guide
                                    </button>
                                </div>
                            ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 440px), 1fr))', gap: 20 }}>
                                    {guides.map((guide, index) => {
                                        const uploadKey = `guide-${guide.id}`;
                                        const isUploading = uploadingKey === uploadKey;
                                        return (
                                            <div key={guide.id} className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                                        {guide.photo ? (
                                                            <img
                                                                src={guide.photo}
                                                                alt={guide.name || `Guide ${index + 1}`}
                                                                style={{
                                                                    width: 64,
                                                                    height: 64,
                                                                    borderRadius: '50%',
                                                                    objectFit: 'cover',
                                                                    objectPosition: 'center top',
                                                                    border: '2px solid var(--c-gold)',
                                                                    flexShrink: 0
                                                                }}
                                                            />
                                                        ) : (
                                                            <div
                                                                style={{
                                                                    width: 64,
                                                                    height: 64,
                                                                    borderRadius: '50%',
                                                                    background: 'var(--c-maroon-soft)',
                                                                    color: 'var(--c-maroon)',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    flexShrink: 0,
                                                                    border: '1px solid var(--c-border)'
                                                                }}
                                                            >
                                                                <UserRound size={26} />
                                                            </div>
                                                        )}
                                                        <div>
                                                            <strong style={{ fontSize: 15, color: 'var(--c-text)' }}>
                                                                {guide.name || `New Guide #${index + 1}`}
                                                            </strong>
                                                            <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                                                                <label
                                                                    className="btn-outline"
                                                                    style={{
                                                                        padding: '5px 12px',
                                                                        fontSize: 12,
                                                                        cursor: isUploading ? 'wait' : 'pointer',
                                                                        opacity: isUploading ? 0.6 : 1
                                                                    }}
                                                                >
                                                                    {isUploading ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <Upload size={13} />}
                                                                    {isUploading ? 'Uploading…' : 'Upload Photo'}
                                                                    <input
                                                                        type="file"
                                                                        accept="image/jpeg,image/png,image/webp,image/gif"
                                                                        disabled={isUploading}
                                                                        style={{ display: 'none' }}
                                                                        onChange={async (e) => {
                                                                            const file = e.target.files?.[0];
                                                                            if (!file) return;
                                                                            await handleUploadForKey(uploadKey, file, (url) =>
                                                                                handleUpdateGuide(guide.id, { photo: url })
                                                                            );
                                                                            e.target.value = '';
                                                                        }}
                                                                    />
                                                                </label>
                                                                {guide.photo && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleUpdateGuide(guide.id, { photo: '' })}
                                                                        className="btn-outline"
                                                                        style={{ padding: '5px 10px', fontSize: 12 }}
                                                                        title="Remove photo"
                                                                    >
                                                                        <RotateCcw size={12} /> Clear
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteGuide(guide.id)}
                                                        title="Remove guide"
                                                        className="btn-outline"
                                                        style={{ padding: '6px 10px', color: 'var(--c-danger)', borderColor: 'var(--c-border)' }}
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>

                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                                    <div>
                                                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Guide Name *</label>
                                                        <input
                                                            type="text"
                                                            value={guide.name}
                                                            onChange={(e) => handleUpdateGuide(guide.id, { name: e.target.value })}
                                                            placeholder="e.g. Pandit Suresh Goswami"
                                                            style={{ width: '100%', padding: '8px 11px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--c-border)', background: 'var(--c-bg)', color: 'var(--c-text)', fontSize: 13 }}
                                                        />
                                                    </div>
                                                    <div>
                                                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Role / Specialty</label>
                                                        <input
                                                            type="text"
                                                            value={guide.role}
                                                            onChange={(e) => handleUpdateGuide(guide.id, { role: e.target.value })}
                                                            placeholder="e.g. Temple & Parikrama Guide"
                                                            style={{ width: '100%', padding: '8px 11px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--c-border)', background: 'var(--c-bg)', color: 'var(--c-text)', fontSize: 13 }}
                                                        />
                                                    </div>
                                                </div>

                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                                    <div>
                                                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Location / City</label>
                                                        <input
                                                            type="text"
                                                            value={guide.city}
                                                            onChange={(e) => handleUpdateGuide(guide.id, { city: e.target.value })}
                                                            placeholder="Gokul, Mathura, Vrindavan"
                                                            style={{ width: '100%', padding: '8px 11px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--c-border)', background: 'var(--c-bg)', color: 'var(--c-text)', fontSize: 13 }}
                                                        />
                                                    </div>
                                                    <div>
                                                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Phone Number</label>
                                                        <input
                                                            type="tel"
                                                            value={guide.phone}
                                                            onChange={(e) => handleUpdateGuide(guide.id, { phone: e.target.value })}
                                                            placeholder="+91 98765 43211"
                                                            style={{ width: '100%', padding: '8px 11px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--c-border)', background: 'var(--c-bg)', color: 'var(--c-text)', fontSize: 13 }}
                                                        />
                                                    </div>
                                                </div>

                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                                    <div>
                                                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Languages</label>
                                                        <input
                                                            type="text"
                                                            value={guide.languages}
                                                            onChange={(e) => handleUpdateGuide(guide.id, { languages: e.target.value })}
                                                            placeholder="Hindi, English"
                                                            style={{ width: '100%', padding: '8px 11px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--c-border)', background: 'var(--c-bg)', color: 'var(--c-text)', fontSize: 13 }}
                                                        />
                                                    </div>
                                                    <div>
                                                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Experience</label>
                                                        <input
                                                            type="text"
                                                            value={guide.experience}
                                                            onChange={(e) => handleUpdateGuide(guide.id, { experience: e.target.value })}
                                                            placeholder="e.g. 12+ years"
                                                            style={{ width: '100%', padding: '8px 11px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--c-border)', background: 'var(--c-bg)', color: 'var(--c-text)', fontSize: 13 }}
                                                        />
                                                    </div>
                                                </div>

                                                <div>
                                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Photo URL (optional)</label>
                                                    <input
                                                        type="text"
                                                        value={guide.photo}
                                                        onChange={(e) => handleUpdateGuide(guide.id, { photo: e.target.value })}
                                                        placeholder="Upload above or paste an image URL"
                                                        style={{ width: '100%', padding: '8px 11px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--c-border)', background: 'var(--c-bg)', color: 'var(--c-text)', fontSize: 12.5 }}
                                                    />
                                                </div>

                                                <div>
                                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Short Bio</label>
                                                    <textarea
                                                        rows={2}
                                                        value={guide.bio}
                                                        onChange={(e) => handleUpdateGuide(guide.id, { bio: e.target.value })}
                                                        placeholder="Temples covered, specialties, etc."
                                                        style={{ width: '100%', padding: '8px 11px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--c-border)', background: 'var(--c-bg)', color: 'var(--c-text)', fontSize: 13, resize: 'vertical' }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};
