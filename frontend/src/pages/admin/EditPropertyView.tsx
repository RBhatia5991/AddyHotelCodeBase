import React, { useState, useEffect, useMemo } from 'react';
import { Search, Trash2, Plus, Save, BedDouble, Check } from 'lucide-react';
import { useAdminData } from '../../context/AdminDataContext';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { ConfirmModal } from '../../components/admin/ConfirmModal';
import { PhotoGalleryPicker } from '../../components/PhotoGalleryPicker';
import type { Room, PropertyType, RoomStatus } from '../../types/admin';

const AMENITY_OPTIONS = [
    'WiFi', 'Parking', 'Breakfast', 'Power Backup', 
    'Hot Water', 'Room Service', 'CCTV Security', 'Temple Shuttle', 'Elevator / Lift'
];

const ROOM_CATEGORIES = ['Single', 'Double', 'Deluxe', 'Suite', 'Family', 'Dormitory'];

export const EditPropertyView: React.FC = () => {
    const { 
        properties, rooms, updatePropertyAPI, deleteProperty, 
        updatePropertyStatusAPI, updatePropertyAmenitiesAPI, 
        addRoom, updateRoom, deleteRoom, changeRoomStatus
    } = useAdminData();

    // Property Search
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(properties[0]?.id || null);

    // Selected property edit state
    const selectedProperty = properties.find(p => p.id === selectedPropertyId);
    const propertyRooms = rooms.filter(r => r.propertyId === selectedPropertyId);

    // Form fields for selected property
    const [name, setName] = useState('');
    const [type, setType] = useState<PropertyType>('Guest House');
    const [address, setAddress] = useState('');
    const [city, setCity] = useState('');
    const [state, setState] = useState('Uttar Pradesh');
    const [pincode, setPincode] = useState('');
    const [contactPhone, setContactPhone] = useState('');
    const [contactEmail, setContactEmail] = useState('');
    const [description, setDescription] = useState('');
    const [amenities, setAmenities] = useState<string[]>([]);
    const [photoUrl, setPhotoUrl] = useState('');
    const [checkInTime, setCheckInTime] = useState('12:00 PM');
    const [checkOutTime, setCheckOutTime] = useState('11:00 AM');
    const [isSaving, setIsSaving] = useState(false);

    // Add room modal
    const [isAddingRoom, setIsAddingRoom] = useState(false);
    const [newRoomNumber, setNewRoomNumber] = useState('');
    const [newRoomType, setNewRoomType] = useState<string>('Deluxe');
    const [newRoomCapacity, setNewRoomCapacity] = useState(2);
    const [newRoomPrice, setNewRoomPrice] = useState(1500);
    const [newRoomStatus, setNewRoomStatus] = useState<RoomStatus>('available');
    const [newRoomFloor, setNewRoomFloor] = useState(1);
    const [newRoomHasAc, setNewRoomHasAc] = useState<boolean>(true);

    // Confirmation Modals
    const [roomToDelete, setRoomToDelete] = useState<Room | null>(null);
    const [isDeletingProperty, setIsDeletingProperty] = useState(false);

    // Populate form when property selection changes
    useEffect(() => {
        if (!selectedProperty) {
            if (properties.length > 0 && !selectedPropertyId) {
                setSelectedPropertyId(properties[0].id);
            }
            return;
        }
        setName(selectedProperty.name || selectedProperty.hotel_name || '');
        setType((selectedProperty.type || selectedProperty.property_type || 'Guest House') as PropertyType);
        setAddress(selectedProperty.address || selectedProperty.address_line || '');
        setCity(selectedProperty.city || '');
        setState(selectedProperty.state || 'Uttar Pradesh');
        setPincode(selectedProperty.pincode || '');
        setContactPhone(selectedProperty.contactPhone || selectedProperty.contact_phone || '');
        setContactEmail(selectedProperty.contactEmail || selectedProperty.contact_email || '');
        setDescription(selectedProperty.description || '');
        setAmenities(selectedProperty.amenities || []);
        setPhotoUrl(selectedProperty.photoUrl || selectedProperty.cover_image_url || '');
        setCheckInTime(selectedProperty.checkInTime || selectedProperty.check_in_time || '12:00 PM');
        setCheckOutTime(selectedProperty.checkOutTime || selectedProperty.check_out_time || '11:00 AM');
    }, [selectedProperty, properties, selectedPropertyId]);

    // Filter properties for search
    const filteredProperties = properties.filter(p => 
        (p.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.city || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Quick Amenities Toggle (PATCH /api/guest-houses/:id/amenities)
    const handleQuickToggleAmenity = async (amenity: string) => {
        if (!selectedProperty) return;
        const nextAmenities = amenities.includes(amenity)
            ? amenities.filter(a => a !== amenity)
            : [...amenities, amenity];
        
        setAmenities(nextAmenities);

        const has_wifi = nextAmenities.includes('WiFi');
        const has_parking = nextAmenities.includes('Parking');
        const has_breakfast = nextAmenities.includes('Breakfast');
        const has_power_backup = nextAmenities.includes('Power Backup');
        const has_geyser = nextAmenities.includes('Hot Water');
        const has_tv = nextAmenities.includes('TV') || nextAmenities.includes('LED TV');
        const has_lift = nextAmenities.includes('Elevator / Lift') || nextAmenities.includes('Lift');
        const other_amenities = nextAmenities.filter(a => 
            !['WiFi', 'Parking', 'Breakfast', 'Power Backup', 'Hot Water', 'TV', 'LED TV', 'Elevator / Lift', 'Lift'].includes(a)
        );

        await updatePropertyAmenitiesAPI(selectedProperty.id, {
            has_ac: false,
            has_parking,
            has_wifi,
            has_breakfast,
            has_power_backup,
            has_geyser,
            has_tv,
            has_lift,
            other_amenities
        });
    };

    // Quick Status Toggle (PATCH /api/guest-houses/:id/status)
    const handleQuickStatusChange = async (newStatus: 'Active' | 'Inactive' | 'Under Maintenance') => {
        if (!selectedProperty) return;
        await updatePropertyStatusAPI(selectedProperty.id, newStatus);
    };

    const handleSavePropertyChanges = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProperty) return;

        setIsSaving(true);
        try {
            await updatePropertyAPI(selectedProperty.id, {
                ...selectedProperty,
                name: name.trim(),
                type,
                address: address.trim(),
                city: city.trim(),
                state: state.trim(),
                pincode: pincode.trim(),
                contactPhone: contactPhone.trim(),
                contactEmail: contactEmail.trim().toLowerCase(),
                description: description.trim(),
                amenities,
                photoUrl: photoUrl.trim() || selectedProperty.photoUrl,
                checkInTime,
                checkOutTime
            });
        } finally {
            setIsSaving(false);
        }
    };

    const handleCreateRoom = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedPropertyId || !newRoomNumber.trim()) return;

        await addRoom(selectedPropertyId, {
            roomNumber: newRoomNumber.trim(),
            roomType: newRoomType,
            capacity: Number(newRoomCapacity) || 2,
            pricePerNight: Number(newRoomPrice) || 1200,
            status: newRoomStatus,
            floor: Number(newRoomFloor) || 1,
            has_ac: newRoomHasAc
        });

        setIsAddingRoom(false);
        setNewRoomNumber('');
    };

    const handleConfirmDeleteRoom = async () => {
        if (roomToDelete) {
            await deleteRoom(roomToDelete.id);
            setRoomToDelete(null);
        }
    };

    const handleConfirmDeleteProperty = async () => {
        if (selectedPropertyId) {
            const res = await deleteProperty(selectedPropertyId);
            setIsDeletingProperty(false);
            if (res?.success) {
                const remaining = properties.filter(p => p.id !== selectedPropertyId);
                setSelectedPropertyId(remaining[0]?.id || null);
            }
        }
    };

    // SECTION 2 REQUIREMENT: Group rooms by category with counts and badges
    const roomsGroupedByCategory = useMemo(() => {
        const groups: Record<string, Room[]> = {};
        propertyRooms.forEach(room => {
            const cat = room.room_category || room.roomType || 'Deluxe';
            if (!groups[cat]) groups[cat] = [];
            groups[cat].push(room);
        });
        return groups;
    }, [propertyRooms]);

    return (
        <div>
            {/* Header */}
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                    Edit Guest House / Hotel
                </h1>
                <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: '13.5px' }}>
                    Select a property from database to adjust contact details, toggle amenities, modify operational status, and manage categorized room inventory.
                </p>
            </div>

            {/* Split Layout */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', alignItems: 'start' }}>
                {/* 1. Property Selector Column */}
                <div className="card" style={{ padding: '20px', borderRadius: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                            Properties in Database ({properties.length})
                        </h3>
                    </div>

                    {/* Search bar */}
                    <div style={{ position: 'relative', marginBottom: '14px' }}>
                        <Search size={15} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-secondary)' }} />
                        <input
                            type="text"
                            placeholder="Search properties or city..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '7px 10px 7px 32px',
                                borderRadius: '8px',
                                border: '1px solid var(--border-color)',
                                backgroundColor: 'var(--surface-color)',
                                color: 'var(--text-primary)',
                                fontSize: '13px'
                            }}
                        />
                    </div>

                    {/* Property Cards */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '680px', overflowY: 'auto' }}>
                        {filteredProperties.map(prop => {
                            const isSelected = prop.id === selectedPropertyId;
                            const count = rooms.filter(r => r.propertyId === prop.id).length;
                            const currentStatus = prop.status || (prop.isActive ? 'Active' : 'Inactive');

                            let badgeBg = '#ecfdf5';
                            let badgeColor = '#047857';
                            if (currentStatus === 'Under Maintenance') {
                                badgeBg = '#fffbeb';
                                badgeColor = '#b45309';
                            } else if (currentStatus === 'Inactive') {
                                badgeBg = '#fef2f2';
                                badgeColor = '#b91c1c';
                            }

                            return (
                                <div
                                    key={prop.id}
                                    onClick={() => setSelectedPropertyId(prop.id)}
                                    style={{
                                        padding: '12px 14px',
                                        borderRadius: '10px',
                                        border: `2px solid ${isSelected ? 'var(--primary-color)' : 'var(--border-color)'}`,
                                        backgroundColor: isSelected ? 'rgba(211, 47, 47, 0.05)' : 'var(--surface-color)',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        transition: 'all 0.15s ease',
                                        boxShadow: isSelected ? '0 4px 10px rgba(211, 47, 47, 0.12)' : 'none'
                                    }}
                                >
                                    <img 
                                        src={prop.photoUrl || '/images/guest_house/img_8480.jpg'} 
                                        alt={prop.name} 
                                        style={{ width: '54px', height: '54px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }}
                                    />
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                                            <strong style={{ fontSize: '13.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text-primary)' }}>
                                                {prop.name}
                                            </strong>
                                            <span style={{ 
                                                fontSize: '10.5px', 
                                                fontWeight: 700, 
                                                padding: '2px 7px', 
                                                borderRadius: '10px', 
                                                backgroundColor: badgeBg, 
                                                color: badgeColor,
                                                whiteSpace: 'nowrap'
                                            }}>
                                                {currentStatus}
                                            </span>
                                        </div>
                                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                            {prop.city} • {count} Rooms ({prop.type})
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* 2. Property Editor for Selected Property */}
                {selectedProperty ? (
                    <div className="card" style={{ padding: '28px', borderRadius: '16px' }}>
                        {/* Top Bar with Quick Status Toggles */}
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '20px',
                            borderBottom: '1px solid var(--border-color)',
                            paddingBottom: '16px',
                            flexWrap: 'wrap',
                            gap: '12px'
                        }}>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                                        {selectedProperty.name}
                                    </h2>
                                    <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '6px', backgroundColor: 'rgba(211, 47, 47, 0.08)', color: 'var(--primary-color)' }}>
                                        {selectedProperty.type}
                                    </span>
                                </div>
                                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                    Location: {selectedProperty.city}, {selectedProperty.state}
                                </span>
                            </div>

                            {/* Section 3: Quick Status Toggles (Active / Under Maintenance / Inactive) */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginRight: '4px' }}>
                                    Quick Status:
                                </span>
                                {(['Active', 'Under Maintenance', 'Inactive'] as const).map(st => {
                                    const current = selectedProperty.status || (selectedProperty.isActive ? 'Active' : 'Inactive');
                                    const isCurrent = current === st;

                                    let activeBg = '#059669';
                                    if (st === 'Under Maintenance') activeBg = '#d97706';
                                    if (st === 'Inactive') activeBg = '#dc2626';

                                    return (
                                        <button
                                            key={st}
                                            type="button"
                                            onClick={() => handleQuickStatusChange(st)}
                                            style={{
                                                padding: '6px 12px',
                                                borderRadius: '8px',
                                                border: `1.5px solid ${isCurrent ? activeBg : 'var(--border-color)'}`,
                                                backgroundColor: isCurrent ? activeBg : 'transparent',
                                                color: isCurrent ? '#ffffff' : 'var(--text-primary)',
                                                fontSize: '11.5px',
                                                fontWeight: 700,
                                                cursor: 'pointer',
                                                transition: 'all 0.15s ease'
                                            }}
                                        >
                                            {isCurrent && <Check size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: '-1px' }} />}
                                            {st}
                                        </button>
                                    );
                                })}

                                <button
                                    type="button"
                                    onClick={() => setIsDeletingProperty(true)}
                                    title="Delete Property from database"
                                    style={{
                                        marginLeft: '8px',
                                        padding: '6px 10px',
                                        borderRadius: '8px',
                                        border: '1px solid #fee2e2',
                                        backgroundColor: '#fee2e2',
                                        color: '#dc2626',
                                        fontSize: '11.5px',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    <Trash2 size={13} style={{ display: 'inline', marginRight: '3px', verticalAlign: '-1px' }} /> Delete
                                </button>
                            </div>
                        </div>

                        {/* Quick Amenities Toggles Chips */}
                        <div style={{
                            padding: '16px',
                            borderRadius: '12px',
                            backgroundColor: 'var(--background-color)',
                            border: '1px solid var(--border-color)',
                            marginBottom: '24px'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                                    ⚡ Quick Amenity Toggles (Saves Instantly via API)
                                </span>
                                <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                                    {amenities.length} Active Amenities
                                </span>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                {AMENITY_OPTIONS.map(amenity => {
                                    const has = amenities.includes(amenity);
                                    return (
                                        <button
                                            key={amenity}
                                            type="button"
                                            onClick={() => handleQuickToggleAmenity(amenity)}
                                            style={{
                                                padding: '6px 12px',
                                                borderRadius: '20px',
                                                border: `1.5px solid ${has ? 'var(--primary-color)' : 'var(--border-color)'}`,
                                                backgroundColor: has ? 'var(--primary-color)' : 'var(--surface-color)',
                                                color: has ? '#ffffff' : 'var(--text-primary)',
                                                fontSize: '12px',
                                                fontWeight: 600,
                                                cursor: 'pointer',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '5px',
                                                transition: 'all 0.15s ease'
                                            }}
                                        >
                                            {has && <Check size={12} />}
                                            {amenity}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Property Details Edit Form */}
                        <form onSubmit={handleSavePropertyChanges} style={{ marginBottom: '32px' }}>
                            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px', color: 'var(--text-primary)' }}>
                                Full Property Profile & Location
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '16px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, marginBottom: '4px' }}>
                                        Property Name *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)', fontSize: '13px' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, marginBottom: '4px' }}>
                                        Property Type *
                                    </label>
                                    <select
                                        value={type}
                                        onChange={(e) => setType(e.target.value as PropertyType)}
                                        style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)', fontSize: '13px' }}
                                    >
                                        <option value="Guest House">Guest House</option>
                                        <option value="Hotel">Hotel</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, marginBottom: '4px' }}>
                                        City *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={city}
                                        onChange={(e) => setCity(e.target.value)}
                                        style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)', fontSize: '13px' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, marginBottom: '4px' }}>
                                        Pincode *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        maxLength={6}
                                        value={pincode}
                                        onChange={(e) => setPincode(e.target.value)}
                                        style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)', fontSize: '13px' }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '16px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, marginBottom: '4px' }}>
                                        Contact Phone *
                                    </label>
                                    <input
                                        type="tel"
                                        required
                                        value={contactPhone}
                                        onChange={(e) => setContactPhone(e.target.value)}
                                        style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)', fontSize: '13px' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, marginBottom: '4px' }}>
                                        Contact Email *
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={contactEmail}
                                        onChange={(e) => setContactEmail(e.target.value)}
                                        style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)', fontSize: '13px' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, marginBottom: '4px' }}>
                                        Check-in / Out Timings
                                    </label>
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                        <input
                                            type="text"
                                            value={checkInTime}
                                            onChange={(e) => setCheckInTime(e.target.value)}
                                            placeholder="Check-in"
                                            style={{ width: '50%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '12.5px' }}
                                        />
                                        <input
                                            type="text"
                                            value={checkOutTime}
                                            onChange={(e) => setCheckOutTime(e.target.value)}
                                            placeholder="Check-out"
                                            style={{ width: '50%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '12.5px' }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, marginBottom: '4px' }}>
                                    Street Address *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)', fontSize: '13px' }}
                                />
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, marginBottom: '4px' }}>
                                    Description & Atmosphere
                                </label>
                                <textarea
                                    rows={2}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color)', color: 'var(--text-primary)', fontSize: '13px', resize: 'vertical' }}
                                />
                            </div>

                            <PhotoGalleryPicker 
                                value={photoUrl} 
                                onChange={setPhotoUrl} 
                                label="Property Cover Photo (50 Gokul Guest House Photos Available)"
                                helperText="Click 'Browse 50 Photos' to select from authentic photos of Gokul Guest House, or paste a custom URL."
                            />

                            <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '10px' }}>
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="btn"
                                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 20px', fontSize: '13.5px' }}
                                >
                                    <Save size={15} /> {isSaving ? 'Saving...' : 'Save Full Profile'}
                                </button>
                            </div>
                        </form>

                        {/* ============================================================ */}
                        {/* SECTION 2 REQUIREMENT: ROOMS GROUPED BY CATEGORY */}
                        {/* ============================================================ */}
                        <div style={{ borderTop: '2px solid var(--border-color)', paddingTop: '24px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>
                                        Room Inventory by Category ({propertyRooms.length} Rooms Total)
                                    </h3>
                                    <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                                        Rooms are categorized with real-time status badges and price overrides.
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setIsAddingRoom(true)}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        padding: '7px 14px',
                                        borderRadius: '8px',
                                        backgroundColor: '#047857',
                                        color: '#fff',
                                        border: 'none',
                                        fontSize: '13px',
                                        fontWeight: 700,
                                        cursor: 'pointer'
                                    }}
                                >
                                    <Plus size={15} /> Add New Room
                                </button>
                            </div>

                            {/* Add Room Modal / Card */}
                            {isAddingRoom && (
                                <form onSubmit={handleCreateRoom} style={{ padding: '18px', borderRadius: '12px', backgroundColor: 'var(--background-color)', border: '1px solid var(--border-color)', marginBottom: '22px' }}>
                                    <h4 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: 700 }}>
                                        Add Room to {selectedProperty.name}
                                    </h4>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px', marginBottom: '14px' }}>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Room Number *</label>
                                            <input
                                                type="text"
                                                required
                                                placeholder="e.g. 106"
                                                value={newRoomNumber}
                                                onChange={(e) => setNewRoomNumber(e.target.value)}
                                                style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '13px' }}
                                            />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Category *</label>
                                            <select
                                                value={newRoomType}
                                                onChange={(e) => setNewRoomType(e.target.value)}
                                                style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '13px' }}
                                            >
                                                {ROOM_CATEGORIES.map(cat => (
                                                    <option key={cat} value={cat}>{cat}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Floor</label>
                                            <input
                                                type="number"
                                                min={1}
                                                value={newRoomFloor}
                                                onChange={(e) => setNewRoomFloor(Number(e.target.value))}
                                                style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '13px' }}
                                            />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Capacity</label>
                                            <input
                                                type="number"
                                                min={1}
                                                value={newRoomCapacity}
                                                onChange={(e) => setNewRoomCapacity(Number(e.target.value))}
                                                style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '13px' }}
                                            />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Price / Night (₹) *</label>
                                            <input
                                                type="number"
                                                required
                                                min={100}
                                                value={newRoomPrice}
                                                onChange={(e) => setNewRoomPrice(Number(e.target.value))}
                                                style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '13px' }}
                                            />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Initial Status</label>
                                            <select
                                                value={newRoomStatus}
                                                onChange={(e) => setNewRoomStatus(e.target.value as RoomStatus)}
                                                style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '13px' }}
                                            >
                                                <option value="available">Available</option>
                                                <option value="occupied">Occupied</option>
                                                <option value="maintenance">Maintenance</option>
                                                <option value="cleaning">Cleaning</option>
                                                <option value="blocked">Blocked</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Air Conditioning</label>
                                            <select
                                                value={newRoomHasAc ? 'true' : 'false'}
                                                onChange={(e) => setNewRoomHasAc(e.target.value === 'true')}
                                                style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '13px' }}
                                            >
                                                <option value="true">❄️ AC Room</option>
                                                <option value="false">Non-AC Room</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                        <button
                                            type="button"
                                            onClick={() => setIsAddingRoom(false)}
                                            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'transparent', fontSize: '12.5px', cursor: 'pointer' }}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="btn"
                                            style={{ padding: '6px 16px', fontSize: '12.5px' }}
                                        >
                                            Save Room to Database
                                        </button>
                                    </div>
                                </form>
                            )}

                            {/* Render Rooms Grouped by Category */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                {Object.entries(roomsGroupedByCategory).map(([category, catRooms]) => (
                                    <div 
                                        key={category}
                                        style={{
                                            border: '1px solid var(--border-color)',
                                            borderRadius: '12px',
                                            overflow: 'hidden',
                                            backgroundColor: 'var(--surface-color)'
                                        }}
                                    >
                                        {/* Category Header with Count */}
                                        <div style={{
                                            padding: '12px 18px',
                                            backgroundColor: 'var(--background-color)',
                                            borderBottom: '1px solid var(--border-color)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between'
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <BedDouble size={16} style={{ color: 'var(--primary-color)' }} />
                                                <strong style={{ fontSize: '14.5px', color: 'var(--text-primary)' }}>
                                                    {category}
                                                </strong>
                                                <span style={{
                                                    fontSize: '11.5px',
                                                    fontWeight: 700,
                                                    padding: '2px 8px',
                                                    borderRadius: '12px',
                                                    backgroundColor: 'rgba(211, 47, 47, 0.08)',
                                                    color: 'var(--primary-color)'
                                                }}>
                                                    {catRooms.length} {catRooms.length === 1 ? 'room' : 'rooms'}
                                                </span>
                                            </div>
                                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                                {catRooms.filter(r => r.status === 'available').length} Available • {catRooms.filter(r => r.status === 'occupied').length} Occupied
                                            </span>
                                        </div>

                                        {/* Room Cards Grid for this category */}
                                        <div style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                                            gap: '12px',
                                            padding: '14px'
                                        }}>
                                            {catRooms.map(room => (
                                                <div
                                                    key={room.id}
                                                    style={{
                                                        padding: '12px 14px',
                                                        borderRadius: '10px',
                                                        border: '1px solid var(--border-color)',
                                                        backgroundColor: 'var(--background-color)',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        justifyContent: 'space-between',
                                                        gap: '8px'
                                                    }}
                                                >
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <div>
                                                            <strong style={{ fontSize: '16px', color: 'var(--text-primary)' }}>
                                                                Room {room.roomNumber}
                                                            </strong>
                                                            <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginLeft: '6px' }}>
                                                                Floor {room.floor || 1} • {room.capacity} Guests
                                                            </span>
                                                        </div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                            <button
                                                                type="button"
                                                                onClick={() => updateRoom({ ...room, has_ac: !room.has_ac })}
                                                                title={`Click to switch to ${room.has_ac ? 'Non-AC' : 'AC'}`}
                                                                style={{
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    gap: '3px',
                                                                    padding: '2px 8px',
                                                                    borderRadius: '12px',
                                                                    border: '1px solid',
                                                                    fontSize: '11px',
                                                                    fontWeight: 600,
                                                                    cursor: 'pointer',
                                                                    transition: 'all 0.15s ease',
                                                                    backgroundColor: room.has_ac ? '#eff6ff' : '#f3f4f6',
                                                                    borderColor: room.has_ac ? '#bfdbfe' : '#e5e7eb',
                                                                    color: room.has_ac ? '#1d4ed8' : '#6b7280'
                                                                }}
                                                            >
                                                                {room.has_ac ? '❄️ AC' : 'Non-AC'}
                                                            </button>
                                                            <StatusBadge status={room.status} type="room" size="sm" />
                                                        </div>
                                                    </div>

                                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginTop: '4px' }}>
                                                        {/* Status quick select */}
                                                        <select
                                                            value={room.status}
                                                            onChange={(e) => changeRoomStatus(room.id, e.target.value as RoomStatus)}
                                                            style={{
                                                                padding: '4px 8px',
                                                                borderRadius: '6px',
                                                                border: '1px solid var(--border-color)',
                                                                backgroundColor: 'var(--surface-color)',
                                                                color: 'var(--text-primary)',
                                                                fontSize: '11.5px',
                                                                fontWeight: 600
                                                            }}
                                                        >
                                                            <option value="available">Available</option>
                                                            <option value="occupied">Occupied</option>
                                                            <option value="maintenance">Maintenance</option>
                                                            <option value="cleaning">Cleaning</option>
                                                            <option value="blocked">Blocked</option>
                                                        </select>

                                                        {/* Price editor */}
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '13px' }}>
                                                            <span>₹</span>
                                                            <input
                                                                type="number"
                                                                value={room.pricePerNight}
                                                                onChange={(e) => updateRoom({ ...room, pricePerNight: Number(e.target.value) || room.pricePerNight })}
                                                                style={{ width: '70px', padding: '3px 6px', borderRadius: '4px', border: '1px solid var(--border-color)', fontSize: '12px' }}
                                                            />
                                                            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>/nt</span>
                                                        </div>

                                                        <button
                                                            type="button"
                                                            onClick={() => setRoomToDelete(room)}
                                                            title="Delete Room"
                                                            style={{
                                                                background: 'none',
                                                                border: 'none',
                                                                color: '#ef4444',
                                                                cursor: 'pointer',
                                                                padding: '3px'
                                                            }}
                                                        >
                                                            <Trash2 size={15} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)', borderRadius: '16px' }}>
                        Select a property from the left list to view and edit its details.
                    </div>
                )}
            </div>

            {/* Confirm Room Delete Modal */}
            <ConfirmModal
                isOpen={!!roomToDelete}
                title={`Delete Room ${roomToDelete?.roomNumber}?`}
                message={`Are you sure you want to delete Room ${roomToDelete?.roomNumber}? Any reservations for this room may be affected.`}
                confirmText="Yes, Delete Room"
                variant="danger"
                onConfirm={handleConfirmDeleteRoom}
                onCancel={() => setRoomToDelete(null)}
            />

            {/* Confirm Property Delete Modal */}
            <ConfirmModal
                isOpen={isDeletingProperty}
                title={`Delete Property "${selectedProperty?.name}"?`}
                message={`Are you sure you want to completely delete "${selectedProperty?.name}" and all ${propertyRooms.length} of its associated rooms from the database? This action cannot be undone.`}
                confirmText="Yes, Delete Property"
                variant="danger"
                onConfirm={handleConfirmDeleteProperty}
                onCancel={() => setIsDeletingProperty(false)}
            />
        </div>
    );
};
