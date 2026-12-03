import React, { useState } from 'react';
import { Image as ImageIcon, Check, ExternalLink, ChevronDown, ChevronUp, Sparkles, FolderOpen } from 'lucide-react';
import { GUEST_HOUSE_PHOTOS, type DrivePhoto } from '../data/drivePhotos';

interface PhotoGalleryPickerProps {
    value: string;
    onChange: (url: string) => void;
    label?: string;
    helperText?: string;
}

export const PhotoGalleryPicker: React.FC<PhotoGalleryPickerProps> = ({
    value,
    onChange,
    label = 'Property Cover Photo',
    helperText = 'Select an authentic photo from the Gokul Guest House drive library or enter a custom URL.'
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [useCdn, setUseCdn] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const DRIVE_FOLDER_URL = 'https://drive.google.com/drive/folders/1KNCtxra_RsG2UWfFOqpV1-XMERzaG_Tf';

    const filteredPhotos = GUEST_HOUSE_PHOTOS.filter(photo =>
        photo.filename.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSelectPhoto = (photo: DrivePhoto) => {
        const selectedUrl = useCdn ? photo.cdnUrl : photo.url;
        onChange(selectedUrl);
    };

    const isPhotoSelected = (photo: DrivePhoto) => {
        return value === photo.url || value === photo.cdnUrl || value.includes(photo.filename.toLowerCase());
    };

    return (
        <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {label}
                </label>
                <a
                    href={DRIVE_FOLDER_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                        fontSize: '11.5px',
                        color: 'var(--primary-color)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        textDecoration: 'none',
                        fontWeight: 600
                    }}
                >
                    <FolderOpen size={13} />
                    Open Google Drive Folder (50 Photos)
                    <ExternalLink size={11} />
                </a>
            </div>

            {/* Input & Selected Preview Row */}
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                {/* Thumbnail Preview */}
                <div style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '8px',
                    border: '2px solid var(--border-color)',
                    overflow: 'hidden',
                    backgroundColor: 'var(--surface-color)',
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.06)'
                }}>
                    {value ? (
                        <img
                            src={value}
                            alt="Cover Preview"
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = '/images/guest_house/img_8480.jpg';
                            }}
                        />
                    ) : (
                        <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '4px' }}>
                            <ImageIcon size={24} style={{ opacity: 0.5, margin: '0 auto' }} />
                            <div style={{ fontSize: '9px', marginTop: '2px' }}>No photo</div>
                        </div>
                    )}
                </div>

                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
                        <input
                            type="text"
                            placeholder="/images/guest_house/img_8480.jpg or custom URL"
                            value={value}
                            onChange={(e) => onChange(e.target.value)}
                            style={{
                                flex: 1,
                                padding: '9px 12px',
                                borderRadius: '6px',
                                border: '1px solid var(--border-color)',
                                backgroundColor: 'var(--surface-color)',
                                color: 'var(--text-primary)',
                                fontSize: '13px'
                            }}
                        />
                        <button
                            type="button"
                            onClick={() => setIsOpen(!isOpen)}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '9px 14px',
                                borderRadius: '6px',
                                border: '1px solid var(--primary-color)',
                                backgroundColor: isOpen ? 'var(--primary-color)' : 'rgba(211, 47, 47, 0.08)',
                                color: isOpen ? '#fff' : 'var(--primary-color)',
                                fontWeight: 600,
                                fontSize: '12.5px',
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            <Sparkles size={14} />
                            {isOpen ? 'Close Library' : 'Browse 50 Photos'}
                            {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                    </div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                        {helperText}
                    </div>
                </div>
            </div>

            {/* Collapsible Photo Gallery Drawer */}
            {isOpen && (
                <div style={{
                    marginTop: '12px',
                    padding: '16px',
                    backgroundColor: 'var(--surface-color)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '10px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                }}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '12px',
                        flexWrap: 'wrap',
                        gap: '10px'
                    }}>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                                Gokul Guest House Photo Library ({GUEST_HOUSE_PHOTOS.length} authentic photos)
                            </div>
                            <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                                Click any photo below to instantly set it as the cover image.
                            </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            {/* Fast local / Google CDN switch */}
                            <label style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontSize: '12px',
                                cursor: 'pointer',
                                userSelect: 'none'
                            }}>
                                <input
                                    type="checkbox"
                                    checked={useCdn}
                                    onChange={(e) => setUseCdn(e.target.checked)}
                                />
                                <span>Use Google CDN links</span>
                            </label>

                            {/* Search / Filter */}
                            <input
                                type="text"
                                placeholder="Filter e.g. 8480..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{
                                    padding: '5px 10px',
                                    borderRadius: '6px',
                                    border: '1px solid var(--border-color)',
                                    fontSize: '12px',
                                    width: '130px'
                                }}
                            />
                        </div>
                    </div>

                    {/* Photo Grid */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(105px, 1fr))',
                        gap: '10px',
                        maxHeight: '340px',
                        overflowY: 'auto',
                        padding: '4px',
                        borderRadius: '6px',
                        backgroundColor: 'var(--background-color)'
                    }}>
                        {filteredPhotos.map((photo) => {
                            const selected = isPhotoSelected(photo);
                            return (
                                <div
                                    key={photo.id}
                                    onClick={() => handleSelectPhoto(photo)}
                                    title={`Select ${photo.filename}`}
                                    style={{
                                        position: 'relative',
                                        aspectRatio: '1',
                                        borderRadius: '8px',
                                        overflow: 'hidden',
                                        cursor: 'pointer',
                                        border: selected ? '3px solid var(--primary-color)' : '1px solid var(--border-color)',
                                        boxShadow: selected ? '0 0 0 2px rgba(211, 47, 47, 0.3)' : 'none',
                                        transform: selected ? 'scale(0.98)' : 'none',
                                        transition: 'all 0.15s ease',
                                        backgroundColor: '#eee'
                                    }}
                                    onMouseEnter={(e) => {
                                        if (!selected) {
                                            e.currentTarget.style.transform = 'scale(1.04)';
                                            e.currentTarget.style.borderColor = 'var(--primary-color)';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (!selected) {
                                            e.currentTarget.style.transform = 'none';
                                            e.currentTarget.style.borderColor = 'var(--border-color)';
                                        }
                                    }}
                                >
                                    <img
                                        src={photo.url}
                                        alt={photo.filename}
                                        loading="lazy"
                                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                    />

                                    {/* Filename Tag */}
                                    <div style={{
                                        position: 'absolute',
                                        bottom: 0,
                                        left: 0,
                                        right: 0,
                                        backgroundColor: 'rgba(0,0,0,0.65)',
                                        color: '#fff',
                                        fontSize: '9.5px',
                                        padding: '2px 4px',
                                        textAlign: 'center',
                                        fontWeight: 600,
                                        letterSpacing: '0.3px'
                                    }}>
                                        {photo.filename}
                                    </div>

                                    {/* Selected Checkmark Badge */}
                                    {selected && (
                                        <div style={{
                                            position: 'absolute',
                                            top: '4px',
                                            right: '4px',
                                            backgroundColor: 'var(--primary-color)',
                                            color: '#fff',
                                            borderRadius: '50%',
                                            width: '20px',
                                            height: '20px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            boxShadow: '0 2px 4px rgba(0,0,0,0.3)'
                                        }}>
                                            <Check size={12} strokeWidth={3} />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div style={{
                        marginTop: '10px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '11px',
                        color: 'var(--text-secondary)'
                    }}>
                        <span>Showing {filteredPhotos.length} of {GUEST_HOUSE_PHOTOS.length} photos</span>
                        <span>Photos sourced directly from Google Drive folder "Guest house gokul"</span>
                    </div>
                </div>
            )}
        </div>
    );
};
