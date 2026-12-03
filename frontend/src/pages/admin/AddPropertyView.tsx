import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
    Plus, Trash2, BedDouble, MapPin, 
    Phone, ChevronDown, ChevronUp, AlertCircle
} from 'lucide-react';
import { useAdminData } from '../../context/AdminDataContext';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { PhotoGalleryPicker } from '../../components/PhotoGalleryPicker';
import type { PropertyType, RoomType, RoomStatus } from '../../types/admin';

const AMENITY_OPTIONS = [
    'WiFi', 'Parking', 'Breakfast', 'Power Backup', 
    'Hot Water', 'Room Service', 'CCTV Security', 'Temple Shuttle', 'Elevator / Lift'
];

interface DynamicRoomRow {
    tempId: string;
    roomNumber: string;
    roomType: RoomType | string;
    capacity: number;
    pricePerNight: number;
    status: RoomStatus;
    floor: number;
    has_ac?: boolean;
}

export const AddPropertyView: React.FC = () => {
    const { properties, rooms, addPropertyAPI } = useAdminData();
    const [, setSearchParams] = useSearchParams();

    // Form fields
    const [name, setName] = useState('');
    const [type, setType] = useState<PropertyType>('Guest House');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);
    const [address, setAddress] = useState('');
    const [city, setCity] = useState('');
    const [state, setState] = useState('Uttar Pradesh');
    const [pincode, setPincode] = useState('');
    const [contactPhone, setContactPhone] = useState('');
    const [contactEmail, setContactEmail] = useState('');
    const [description, setDescription] = useState('');
    const [amenities, setAmenities] = useState<string[]>(['WiFi', 'Hot Water', 'Power Backup']);
    const [photoUrl, setPhotoUrl] = useState('');
    const [checkInTime, setCheckInTime] = useState('12:00 PM');
    const [checkOutTime, setCheckOutTime] = useState('11:00 AM');

    // Dynamic Room Setup Rows
    const [roomRows, setRoomRows] = useState<DynamicRoomRow[]>([
        { tempId: 'row-1', roomNumber: '101', roomType: 'Deluxe', capacity: 2, pricePerNight: 1800, status: 'available', floor: 1, has_ac: true },
        { tempId: 'row-2', roomNumber: '102', roomType: 'Double', capacity: 2, pricePerNight: 1200, status: 'available', floor: 1, has_ac: false }
    ]);

    // Validation Errors
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Expanded property cards
    const [expandedPropIds, setExpandedPropIds] = useState<Record<string, boolean>>({});

    // Toggle amenity checkbox
    const handleToggleAmenity = (amenity: string) => {
        setAmenities(prev => 
            prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
        );
    };

    // Add room row
    const handleAddRoomRow = () => {
        const nextNum = 100 + roomRows.length + 1;
        setRoomRows(prev => [
            ...prev,
            {
                tempId: `row-${Date.now()}-${Math.random()}`,
                roomNumber: String(nextNum),
                roomType: 'Deluxe',
                capacity: 2,
                pricePerNight: 1500,
                status: 'available',
                floor: 1,
                has_ac: true
            }
        ]);
    };

    // Remove room row
    const handleRemoveRoomRow = (tempId: string) => {
        if (roomRows.length <= 1) {
            alert('A property must have at least one room.');
            return;
        }
        setRoomRows(prev => prev.filter(r => r.tempId !== tempId));
    };

    // Update room row field
    const handleUpdateRoomRow = (tempId: string, field: keyof DynamicRoomRow, value: any) => {
        setRoomRows(prev => prev.map(r => r.tempId === tempId ? { ...r, [field]: value } : r));
    };

    // Reset Form
    const handleReset = () => {
        setName('');
        setType('Guest House');
        setAddress('');
        setCity('');
        setState('Uttar Pradesh');
        setPincode('');
        setContactPhone('');
        setContactEmail('');
        setDescription('');
        setAmenities(['WiFi', 'Hot Water', 'Power Backup']);
        setPhotoUrl('');
        setCheckInTime('12:00 PM');
        setCheckOutTime('11:00 AM');
        setRoomRows([
            { tempId: 'row-1', roomNumber: '101', roomType: 'Deluxe', capacity: 2, pricePerNight: 1800, status: 'available', floor: 1, has_ac: true },
            { tempId: 'row-2', roomNumber: '102', roomType: 'Double', capacity: 2, pricePerNight: 1200, status: 'available', floor: 1, has_ac: false }
        ]);
        setErrors({});
    };

    // Form Submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const errs: Record<string, string> = {};

        if (!name.trim()) errs.name = 'Property name is required.';
        if (!address.trim()) errs.address = 'Street address is required.';
        if (!city.trim()) errs.city = 'City is required.';
        if (!pincode.trim() || pincode.trim().length < 6) errs.pincode = 'Valid 6-digit pincode is required.';
        if (!contactPhone.trim()) errs.contactPhone = 'Contact phone number is required.';
        if (!contactEmail.trim() || !contactEmail.includes('@')) errs.contactEmail = 'Valid contact email is required.';

        // Check duplicate name in same city
        const isDuplicate = properties.some(p => 
            p.name.trim().toLowerCase() === name.trim().toLowerCase() && 
            p.city.trim().toLowerCase() === city.trim().toLowerCase()
        );
        if (isDuplicate) {
            errs.name = `A property named "${name.trim()}" already exists in ${city.trim()}. Property name must be unique per city.`;
        }

        // Validate room numbers are unique within the form
        const roomNumbers = roomRows.map(r => r.roomNumber.trim().toLowerCase());
        const duplicates = roomNumbers.filter((item, index) => roomNumbers.indexOf(item) !== index);
        if (duplicates.length > 0) {
            errs.rooms = `Duplicate room number "${duplicates[0]}" found in setup. Each room number must be unique.`;
        }

        setErrors(errs);
        if (Object.keys(errs).length > 0) {
            window.scrollTo({ top: 120, behavior: 'smooth' });
            return;
        }

        setIsSubmitting(true);
        setApiError(null);
        try {
            // Save hotel and all its rooms in ONE database transaction via API
            const result = await addPropertyAPI(
                {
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
                    photoUrl: photoUrl.trim() || '/images/guest_house/img_8480.jpg',
                    checkInTime,
                    checkOutTime
                },
                roomRows.map(r => ({
                    roomNumber: r.roomNumber.trim(),
                    roomType: r.roomType,
                    capacity: Number(r.capacity) || 2,
                    pricePerNight: Number(r.pricePerNight) || 1200,
                    status: r.status,
                    floor: Number(r.floor) || 1,
                    has_ac: Boolean(r.has_ac)
                }))
            );

            if (result.success) {
                handleReset();
                // Redirect to property list tab (Requirement: "On success, show a toast and redirect to the property list")
                setSearchParams({ tab: 'edit-property' });
            } else {
                setApiError(result.message);
                window.scrollTo({ top: 120, behavior: 'smooth' });
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const toggleExpandProp = (propId: string) => {
        setExpandedPropIds(prev => ({ ...prev, [propId]: !prev[propId] }));
    };

    return (
        <div>
            {/* Header */}
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                    Add Guest House / Hotel
                </h1>
                <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: '13.5px' }}>
                    Register a new hotel or guest house property and configure its initial room inventory.
                </p>
            </div>

            {/* Main Form Card */}
            <div className="card" style={{ padding: '28px', marginBottom: '40px' }}>
                {apiError && (
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '12px 16px',
                        borderRadius: '8px',
                        backgroundColor: '#fef2f2',
                        border: '1px solid #fecaca',
                        color: '#b91c1c',
                        marginBottom: '20px',
                        fontSize: '13.5px'
                    }}>
                        <AlertCircle size={18} style={{ flexShrink: 0 }} />
                        <span>{apiError}</span>
                    </div>
                )}
                <form onSubmit={handleSubmit}>
                    {/* 1. Basic Property Details */}
                    <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                        1. Basic Property Information
                    </h3>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                Property Name *
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. Maa Bandi Anandi Guest House"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '9px 12px',
                                    borderRadius: '6px',
                                    border: `1px solid ${errors.name ? '#ef4444' : 'var(--border-color)'}`,
                                    backgroundColor: 'var(--surface-color)',
                                    color: 'var(--text-primary)',
                                    fontSize: '13.5px'
                                }}
                            />
                            {errors.name && <span style={{ color: '#ef4444', fontSize: '12px' }}>{errors.name}</span>}
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                Property Type *
                            </label>
                            <select
                                value={type}
                                onChange={(e) => setType(e.target.value as PropertyType)}
                                style={{
                                    width: '100%',
                                    padding: '9px 12px',
                                    borderRadius: '6px',
                                    border: '1px solid var(--border-color)',
                                    backgroundColor: 'var(--surface-color)',
                                    color: 'var(--text-primary)',
                                    fontSize: '13.5px'
                                }}
                            >
                                <option value="Guest House">Guest House (Dharamshala / Ashram)</option>
                                <option value="Hotel">Hotel</option>
                                <option value="Resort">Resort</option>
                                <option value="Homestay">Homestay</option>
                            </select>
                        </div>
                    </div>

                    {/* Address Fields */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                        <div style={{ gridColumn: 'span 2' }}>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                Street Address *
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. Near Raman Reti, Bandi Anandi Marg"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '9px 12px',
                                    borderRadius: '6px',
                                    border: `1px solid ${errors.address ? '#ef4444' : 'var(--border-color)'}`,
                                    backgroundColor: 'var(--surface-color)',
                                    color: 'var(--text-primary)',
                                    fontSize: '13.5px'
                                }}
                            />
                            {errors.address && <span style={{ color: '#ef4444', fontSize: '12px' }}>{errors.address}</span>}
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                City *
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. Gokul / Mathura"
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '9px 12px',
                                    borderRadius: '6px',
                                    border: `1px solid ${errors.city ? '#ef4444' : 'var(--border-color)'}`,
                                    backgroundColor: 'var(--surface-color)',
                                    color: 'var(--text-primary)',
                                    fontSize: '13.5px'
                                }}
                            />
                            {errors.city && <span style={{ color: '#ef4444', fontSize: '12px' }}>{errors.city}</span>}
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                State *
                            </label>
                            <input
                                type="text"
                                value={state}
                                onChange={(e) => setState(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '9px 12px',
                                    borderRadius: '6px',
                                    border: '1px solid var(--border-color)',
                                    backgroundColor: 'var(--surface-color)',
                                    color: 'var(--text-primary)',
                                    fontSize: '13.5px'
                                }}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                Pincode *
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. 281303"
                                maxLength={6}
                                value={pincode}
                                onChange={(e) => setPincode(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '9px 12px',
                                    borderRadius: '6px',
                                    border: `1px solid ${errors.pincode ? '#ef4444' : 'var(--border-color)'}`,
                                    backgroundColor: 'var(--surface-color)',
                                    color: 'var(--text-primary)',
                                    fontSize: '13.5px'
                                }}
                            />
                            {errors.pincode && <span style={{ color: '#ef4444', fontSize: '12px' }}>{errors.pincode}</span>}
                        </div>
                    </div>

                    {/* Contact & Timings */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                Contact Phone *
                            </label>
                            <input
                                type="tel"
                                placeholder="+91 98765 43210"
                                value={contactPhone}
                                onChange={(e) => setContactPhone(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '9px 12px',
                                    borderRadius: '6px',
                                    border: `1px solid ${errors.contactPhone ? '#ef4444' : 'var(--border-color)'}`,
                                    backgroundColor: 'var(--surface-color)',
                                    color: 'var(--text-primary)',
                                    fontSize: '13.5px'
                                }}
                            />
                            {errors.contactPhone && <span style={{ color: '#ef4444', fontSize: '12px' }}>{errors.contactPhone}</span>}
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                Contact Email *
                            </label>
                            <input
                                type="email"
                                placeholder="hotel@addyhotel.com"
                                value={contactEmail}
                                onChange={(e) => setContactEmail(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '9px 12px',
                                    borderRadius: '6px',
                                    border: `1px solid ${errors.contactEmail ? '#ef4444' : 'var(--border-color)'}`,
                                    backgroundColor: 'var(--surface-color)',
                                    color: 'var(--text-primary)',
                                    fontSize: '13.5px'
                                }}
                            />
                            {errors.contactEmail && <span style={{ color: '#ef4444', fontSize: '12px' }}>{errors.contactEmail}</span>}
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                Check-in Time
                            </label>
                            <input
                                type="text"
                                placeholder="12:00 PM"
                                value={checkInTime}
                                onChange={(e) => setCheckInTime(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '9px 12px',
                                    borderRadius: '6px',
                                    border: '1px solid var(--border-color)',
                                    backgroundColor: 'var(--surface-color)',
                                    color: 'var(--text-primary)',
                                    fontSize: '13.5px'
                                }}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                Check-out Time
                            </label>
                            <input
                                type="text"
                                placeholder="11:00 AM"
                                value={checkOutTime}
                                onChange={(e) => setCheckOutTime(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '9px 12px',
                                    borderRadius: '6px',
                                    border: '1px solid var(--border-color)',
                                    backgroundColor: 'var(--surface-color)',
                                    color: 'var(--text-primary)',
                                    fontSize: '13.5px'
                                }}
                            />
                        </div>
                    </div>

                    {/* Description & Photo */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                                Description
                            </label>
                            <textarea
                                rows={3}
                                placeholder="Describe the atmosphere, nearby spiritual attractions, and guest highlights..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '9px 12px',
                                    borderRadius: '6px',
                                    border: '1px solid var(--border-color)',
                                    backgroundColor: 'var(--surface-color)',
                                    color: 'var(--text-primary)',
                                    fontSize: '13.5px'
                                }}
                            />
                        </div>

                        <div style={{ gridColumn: '1 / -1' }}>
                            <PhotoGalleryPicker 
                                value={photoUrl} 
                                onChange={setPhotoUrl} 
                                label="Property Cover Photo (50 Gokul Guest House Photos Available)"
                                helperText="Pick from the 50 authentic Gokul Guest House photos, use Google Drive CDN, or paste a custom link."
                            />
                        </div>
                    </div>

                    {/* Amenities Checkboxes */}
                    <div style={{ marginBottom: '28px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px' }}>
                            Property Amenities & Facilities
                        </label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px' }}>
                            {AMENITY_OPTIONS.map(amenity => {
                                const checked = amenities.includes(amenity);
                                return (
                                    <label
                                        key={amenity}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            padding: '8px 10px',
                                            borderRadius: '6px',
                                            border: `1px solid ${checked ? 'var(--primary-color)' : 'var(--border-color)'}`,
                                            backgroundColor: checked ? 'rgba(211, 47, 47, 0.05)' : 'var(--background-color)',
                                            fontSize: '13px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => handleToggleAmenity(amenity)}
                                        />
                                        <span style={{ fontWeight: checked ? 600 : 400 }}>{amenity}</span>
                                    </label>
                                );
                            })}
                        </div>
                    </div>

                    {/* 2. Room Setup Rows in Same Form */}
                    <div style={{ marginBottom: '28px', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                            <div>
                                <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                                    2. Room Setup & Inventory ({roomRows.length} Rooms Configured)
                                </h3>
                                <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                                    Add, remove, or customize room types and starting nightly rates.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleAddRoomRow}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '7px 14px',
                                    borderRadius: '6px',
                                    backgroundColor: '#047857',
                                    color: '#fff',
                                    border: 'none',
                                    fontWeight: 600,
                                    fontSize: '12.5px',
                                    cursor: 'pointer'
                                }}
                            >
                                <Plus size={15} /> Add Room Row
                            </button>
                        </div>

                        {errors.rooms && (
                            <div style={{ color: '#ef4444', backgroundColor: '#fef2f2', padding: '8px 12px', borderRadius: '6px', marginBottom: '12px', fontSize: '12.5px' }}>
                                {errors.rooms}
                            </div>
                        )}

                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                <thead>
                                    <tr style={{ backgroundColor: 'var(--background-color)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                                        <th style={{ padding: '8px 10px' }}>Room No. *</th>
                                        <th style={{ padding: '8px 10px' }}>Type</th>
                                        <th style={{ padding: '8px 10px' }}>AC / Non-AC</th>
                                        <th style={{ padding: '8px 10px' }}>Floor</th>
                                        <th style={{ padding: '8px 10px' }}>Capacity</th>
                                        <th style={{ padding: '8px 10px' }}>Price / Night (₹) *</th>
                                        <th style={{ padding: '8px 10px' }}>Initial Status</th>
                                        <th style={{ padding: '8px 10px', textAlign: 'center' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {roomRows.map((row) => (
                                        <tr key={row.tempId} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '8px 10px' }}>
                                                <input
                                                    type="text"
                                                    required
                                                    value={row.roomNumber}
                                                    onChange={(e) => handleUpdateRoomRow(row.tempId, 'roomNumber', e.target.value)}
                                                    style={{ width: '85px', padding: '6px 8px', borderRadius: '4px', border: '1px solid var(--border-color)', fontSize: '13px' }}
                                                />
                                            </td>
                                            <td style={{ padding: '8px 10px' }}>
                                                <select
                                                    value={row.roomType}
                                                    onChange={(e) => handleUpdateRoomRow(row.tempId, 'roomType', e.target.value)}
                                                    style={{ padding: '6px 8px', borderRadius: '4px', border: '1px solid var(--border-color)', fontSize: '13px' }}
                                                >
                                                    <option value="Single">Single</option>
                                                    <option value="Double">Double</option>
                                                    <option value="Deluxe">Deluxe</option>
                                                    <option value="Suite">Suite</option>
                                                    <option value="Family">Family</option>
                                                    <option value="Dormitory">Dormitory</option>
                                                </select>
                                            </td>
                                            <td style={{ padding: '8px 10px' }}>
                                                <select
                                                    value={row.has_ac ? 'true' : 'false'}
                                                    onChange={(e) => handleUpdateRoomRow(row.tempId, 'has_ac', e.target.value === 'true')}
                                                    style={{ padding: '6px 8px', borderRadius: '4px', border: '1px solid var(--border-color)', fontSize: '12.5px' }}
                                                >
                                                    <option value="true">❄️ AC Room</option>
                                                    <option value="false">Non-AC Room</option>
                                                </select>
                                            </td>
                                            <td style={{ padding: '8px 10px' }}>
                                                <input
                                                    type="number"
                                                    min={0}
                                                    value={row.floor}
                                                    onChange={(e) => handleUpdateRoomRow(row.tempId, 'floor', Number(e.target.value))}
                                                    style={{ width: '60px', padding: '6px 8px', borderRadius: '4px', border: '1px solid var(--border-color)', fontSize: '13px' }}
                                                />
                                            </td>
                                            <td style={{ padding: '8px 10px' }}>
                                                <input
                                                    type="number"
                                                    min={1}
                                                    max={20}
                                                    value={row.capacity}
                                                    onChange={(e) => handleUpdateRoomRow(row.tempId, 'capacity', Number(e.target.value))}
                                                    style={{ width: '60px', padding: '6px 8px', borderRadius: '4px', border: '1px solid var(--border-color)', fontSize: '13px' }}
                                                />
                                            </td>
                                            <td style={{ padding: '8px 10px' }}>
                                                <input
                                                    type="number"
                                                    min={100}
                                                    step={50}
                                                    required
                                                    value={row.pricePerNight}
                                                    onChange={(e) => handleUpdateRoomRow(row.tempId, 'pricePerNight', Number(e.target.value))}
                                                    style={{ width: '100px', padding: '6px 8px', borderRadius: '4px', border: '1px solid var(--border-color)', fontSize: '13px' }}
                                                />
                                            </td>
                                            <td style={{ padding: '8px 10px' }}>
                                                <select
                                                    value={row.status}
                                                    onChange={(e) => handleUpdateRoomRow(row.tempId, 'status', e.target.value as RoomStatus)}
                                                    style={{ padding: '6px 8px', borderRadius: '4px', border: '1px solid var(--border-color)', fontSize: '13px' }}
                                                >
                                                    <option value="available">Available</option>
                                                    <option value="occupied">Occupied</option>
                                                    <option value="maintenance">Maintenance</option>
                                                    <option value="cleaning">Cleaning</option>
                                                    <option value="blocked">Blocked</option>
                                                </select>
                                            </td>
                                            <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveRoomRow(row.tempId)}
                                                    title="Remove room row"
                                                    style={{
                                                        background: 'none',
                                                        border: 'none',
                                                        color: '#ef4444',
                                                        cursor: 'pointer',
                                                        padding: '4px'
                                                    }}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '18px' }}>
                        <button
                            type="button"
                            onClick={handleReset}
                            style={{
                                padding: '10px 20px',
                                borderRadius: '6px',
                                border: '1px solid var(--border-color)',
                                backgroundColor: 'transparent',
                                color: 'var(--text-secondary)',
                                fontSize: '14px',
                                fontWeight: 500,
                                cursor: 'pointer'
                            }}
                        >
                            Reset Form
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="btn"
                            style={{ 
                                padding: '10px 24px', 
                                fontSize: '14px',
                                opacity: isSubmitting ? 0.7 : 1,
                                cursor: isSubmitting ? 'not-allowed' : 'pointer'
                            }}
                        >
                            {isSubmitting ? 'Saving to Database...' : 'Save Property & Rooms'}
                        </button>
                    </div>
                </form>
            </div>

            {/* List Existing Properties as Cards below the form */}
            <div>
                <div style={{ marginBottom: '16px' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                        Existing Properties ({properties.length})
                    </h2>
                    <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                        Click on any property card to expand and inspect its room inventory.
                    </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {properties.map(property => {
                        const propRooms = rooms.filter(r => r.propertyId === property.id);
                        const isExpanded = !!expandedPropIds[property.id];

                        return (
                            <div key={property.id} className="card" style={{ padding: '20px', overflow: 'hidden' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                                    <div style={{ display: 'flex', gap: '16px' }}>
                                        <img 
                                            src={property.photoUrl} 
                                            alt={property.name} 
                                            style={{ width: '90px', height: '80px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }}
                                        />
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)' }}>
                                                    {property.name}
                                                </h3>
                                                <span style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 600, padding: '2px 8px', borderRadius: '4px', backgroundColor: 'rgba(211, 47, 47, 0.08)', color: 'var(--primary-color)' }}>
                                                    {property.type}
                                                </span>
                                            </div>
                                            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                                                <span><MapPin size={13} style={{ display: 'inline', verticalAlign: '-1px' }} /> {property.city}, {property.state}</span>
                                                <span><Phone size={13} style={{ display: 'inline', verticalAlign: '-1px' }} /> {property.contactPhone}</span>
                                                <span><BedDouble size={13} style={{ display: 'inline', verticalAlign: '-1px' }} /> {propRooms.length} Rooms</span>
                                            </div>
                                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
                                                {property.amenities.slice(0, 5).map(a => (
                                                    <span key={a} style={{ fontSize: '11px', backgroundColor: 'var(--background-color)', padding: '2px 6px', borderRadius: '4px', color: 'var(--text-secondary)' }}>
                                                        {a}
                                                    </span>
                                                ))}
                                                {property.amenities.length > 5 && (
                                                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)', padding: '2px' }}>
                                                        +{property.amenities.length - 5} more
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => toggleExpandProp(property.id)}
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            padding: '7px 12px',
                                            borderRadius: '6px',
                                            border: '1px solid var(--border-color)',
                                            backgroundColor: 'var(--background-color)',
                                            color: 'var(--text-primary)',
                                            fontSize: '12.5px',
                                            fontWeight: 600,
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {isExpanded ? (
                                            <>Hide Rooms ({propRooms.length}) <ChevronUp size={16} /></>
                                        ) : (
                                            <>View Rooms ({propRooms.length}) <ChevronDown size={16} /></>
                                        )}
                                    </button>
                                </div>

                                {/* Expandable Room List */}
                                {isExpanded && (
                                    <div style={{ marginTop: '18px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                                        <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '10px', color: 'var(--text-secondary)' }}>
                                            Inventory for {property.name}:
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '10px' }}>
                                            {propRooms.map(room => (
                                                <div 
                                                    key={room.id}
                                                    style={{
                                                        padding: '10px 12px',
                                                        borderRadius: '6px',
                                                        border: '1px solid var(--border-color)',
                                                        backgroundColor: 'var(--background-color)'
                                                    }}
                                                >
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                                        <strong style={{ fontSize: '14px' }}>Room {room.roomNumber}</strong>
                                                        <StatusBadge status={room.status} type="room" size="sm" />
                                                    </div>
                                                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                                        <div>{room.roomType} • ₹{room.pricePerNight}/night</div>
                                                        <div>Capacity: {room.capacity} Guests</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
