export type RoomStatus = 'available' | 'occupied' | 'maintenance' | 'cleaning' | 'blocked';

export type RoomType = 'Single' | 'Double' | 'Deluxe' | 'Suite' | 'Family Hall';

export type PropertyType = 'Guest House' | 'Hotel' | 'Resort' | 'Homestay';

export type PaymentStatus = 'paid' | 'pending';

export type BookingStatus = 'confirmed' | 'checked-in' | 'checked-out' | 'cancelled';

export interface Room {
    id: string;
    dbId?: number;
    propertyId: string;
    propertyName?: string;
    roomNumber: string;
    roomType: RoomType | string;
    room_category?: string;
    capacity: number;
    pricePerNight: number;
    price_per_night?: number;
    status: RoomStatus;
    room_status?: string;
    has_ac?: boolean;
    bed_type?: string;
    floor?: number;
    room_size?: string;
    description?: string;
    note?: string;
    lastUpdated?: string;
}

export interface Property {
    id: string;
    dbId?: number;
    hotel_name?: string;
    name: string;
    type: PropertyType | string;
    property_type?: string;
    address: string;
    address_line?: string;
    city: string;
    state: string;
    pincode: string;
    latitude?: number;
    longitude?: number;
    contactPhone: string;
    contact_phone?: string;
    contactEmail: string;
    contact_email?: string;
    description: string;
    amenities: string[];
    has_ac?: boolean;
    has_parking?: boolean;
    has_wifi?: boolean;
    has_breakfast?: boolean;
    has_power_backup?: boolean;
    has_geyser?: boolean;
    has_tv?: boolean;
    has_lift?: boolean;
    other_amenities?: string | string[];
    status?: 'Active' | 'Inactive' | 'Under Maintenance' | string;
    photoUrl: string;
    cover_image_url?: string;
    checkInTime: string;
    check_in_time?: string;
    checkOutTime: string;
    check_out_time?: string;
    isActive: boolean;
    createdAt: string;
    totalRooms?: number;
    availableRooms?: number;
    occupiedRooms?: number;
    maintenanceRooms?: number;
    blockedRooms?: number;
}

export interface Booking {
    id: string;
    dbId?: number;
    bookingReference: string;
    guestName: string;
    guestPhone: string;
    guestEmail: string;
    idType: string;
    idNumber: string;
    propertyId: string;
    propertyName: string;
    roomId: string;
    roomNumber: string;
    roomType: RoomType | string;
    checkInDate: string;
    checkOutDate: string;
    guestsCount: number;
    totalAmount: number;
    paymentStatus: PaymentStatus;
    bookingStatus: BookingStatus;
    paid_at?: string | null;
    payment_mode?: string | null;
    payment_marked_by?: number | null;
    createdAt: string;
    notes?: string;
}

export type AdminPermission = 
    | 'view_dashboard'
    | 'edit_properties'
    | 'change_room_status'
    | 'manage_bookings';

export type SubAdminRole = 'Manager' | 'Receptionist' | 'Housekeeping' | 'Property Admin';

export interface SubAdmin {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    password?: string;
    role: SubAdminRole | string;
    assignedPropertyIds: string[]; // empty means all properties
    permissions: AdminPermission[];
    status: 'active' | 'disabled';
    createdAt: string;
}

export interface CurrentAdminUser {
    id: string;
    name: string;
    email: string;
    role: 'super_admin' | 'sub_admin';
    subAdminRoleTitle?: string;
    permissions: AdminPermission[];
    assignedPropertyIds?: string[]; // empty or undefined means all
}

export interface RoomStatusLog {
    id: string;
    roomId: string;
    roomNumber: string;
    propertyId: string;
    propertyName: string;
    oldStatus: RoomStatus;
    newStatus: RoomStatus;
    changedBy: string;
    timestamp: string;
    note?: string;
}
