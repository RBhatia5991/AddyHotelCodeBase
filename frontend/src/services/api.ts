import axios from 'axios';

const API_BASE_URL = 'http://localhost:5002/api';

export interface ApiCategory {
    id: number;
    name: 'ac' | 'non-ac' | 'hall' | string;
    description: string;
    capacity: number;
    baseRate: number;
    amenities: string[];
    images: string[];
    rooms?: {
        id: number;
        roomNumber: string;
        status: 'available' | 'booked' | 'maintenance';
    }[];
}

export interface ApiRoom {
    id: number;
    roomNumber: string;
    status: 'available' | 'booked' | 'maintenance' | string;
    category?: ApiCategory;
    categoryId?: number;
    guest_house_id?: number;
    room_category?: string;
    capacity?: number;
    price_per_night?: number;
    has_ac?: boolean;
    bed_type?: string;
    floor?: number;
    room_size?: string;
    room_status?: string;
    description?: string;
    guestHouse?: ApiGuestHouse;
}

export interface RoomsQueryFilter {
    category?: 'ac' | 'non-ac' | 'hall' | string;
    status?: 'available' | 'booked' | 'maintenance' | string;
}

export interface CreateBookingPayload {
    roomId?: number;
    category?: string;
    guestHouseId?: number;
    propertyId?: number;
    checkInDate: string;
    checkOutDate: string;
    guests: number;
    totalAmount: number;
    leadGuest: {
        fullName: string;
        email: string;
        phone: string;
        idType?: string;
        idNumber?: string;
    };
    paymentStatus?: 'paid' | 'pending';
    additionalGuests?: Array<{
        fullName: string;
        phone?: string;
        email?: string;
        idType?: string;
        idNumber?: string;
    }>;
}

export const roomApi = {
    /**
     * Fetch all rooms with categories.
     * Supports:
     * - curl http://localhost:5002/api/rooms
     * - curl "http://localhost:5002/api/rooms?category=ac"
     * - curl "http://localhost:5002/api/rooms?category=non-ac&status=available"
     */
    getRooms: async (filter?: RoomsQueryFilter): Promise<ApiRoom[]> => {
        const params: Record<string, string> = {};
        if (filter?.category && filter.category !== 'all') {
            params.category = filter.category;
        }
        if (filter?.status && filter.status !== 'all') {
            params.status = filter.status;
        }

        const queryStr = new URLSearchParams(params).toString();
        const fullUrl = queryStr ? `${API_BASE_URL}/rooms?${queryStr}` : `${API_BASE_URL}/rooms`;
        console.log(`[API REQUEST] GET ${fullUrl}`);

        const response = await axios.get(`${API_BASE_URL}/rooms`, { params });
        console.log(`[API RESPONSE] GET ${fullUrl} ->`, response.data);
        return response.data.data;
    },

    /**
     * Fetch categories with their nested room lists.
     * Supports:
     * - curl http://localhost:5002/api/rooms/categories
     */
    getCategories: async (): Promise<ApiCategory[]> => {
        const fullUrl = `${API_BASE_URL}/rooms/categories`;
        console.log(`[API REQUEST] GET ${fullUrl}`);

        const response = await axios.get(fullUrl);
        console.log(`[API RESPONSE] GET ${fullUrl} ->`, response.data);
        return response.data.data;
    },

    /**
     * Fetch single room by ID or category with optional propertyId filter.
     * Supports:
     * - curl http://localhost:5002/api/rooms/:id
     * - curl "http://localhost:5002/api/rooms/ac?propertyId=2"
     */
    getRoomById: async (id: number | string, propertyId?: number | string): Promise<ApiRoom> => {
        const params: Record<string, string> = {};
        if (propertyId) params.propertyId = String(propertyId);
        const fullUrl = `${API_BASE_URL}/rooms/${id}`;
        console.log(`[API REQUEST] GET ${fullUrl}`, params);

        const response = await axios.get(fullUrl, { params });
        console.log(`[API RESPONSE] GET ${fullUrl} ->`, response.data);
        return response.data.data;
    }
};

export interface ApiGuestHouse {
    id: string;
    dbId: number;
    hotel_name: string;
    name: string;
    property_type: string;
    description: string;
    address_line: string;
    city: string;
    state: string;
    pincode: string;
    contact_phone: string;
    contact_email: string;
    check_in_time: string;
    check_out_time: string;
    amenities: string[];
    status: string;
    cover_image_url: string;
    totalRooms: number;
    availableRooms: number;
}

export const guestHouseApi = {
    getAll: async (): Promise<ApiGuestHouse[]> => {
        const fullUrl = `${API_BASE_URL}/guest-houses`;
        const response = await axios.get(fullUrl);
        return response.data.data;
    }
};

export interface ApiBooking {
    id: number;
    bookingReference: string;
    userId: number;
    roomId: number;
    guest_house_id?: number;
    checkInDate: string;
    checkOutDate: string;
    guests: number;
    totalAmount: number;
    paymentStatus: 'pending' | 'paid' | 'cancelled' | 'refunded';
    bookingStatus: 'confirmed' | 'checked-in' | 'checked-out' | 'cancelled';
    paid_at?: string;
    payment_mode?: string;
    createdAt: string;
    updatedAt: string;
    user?: {
        id: number;
        firstName: string;
        lastName?: string;
        email: string;
        phone?: string;
        idType?: string;
        idNumber?: string;
        role: string;
    };
    room?: ApiRoom & {
        guestHouse?: {
            id: number;
            hotel_name: string;
            address_line?: string;
            city?: string;
            state?: string;
            pincode?: string;
            contact_phone?: string;
            contact_email?: string;
            check_in_time?: string;
            check_out_time?: string;
        };
    };
    guestHouse?: {
        id: number;
        hotel_name: string;
        address_line?: string;
        city?: string;
        state?: string;
        pincode?: string;
        contact_phone?: string;
        contact_email?: string;
        check_in_time?: string;
        check_out_time?: string;
    };
    additionalGuests?: Array<{
        id: number;
        fullName: string;
        phone?: string;
        email?: string;
        idType?: string;
        idNumber?: string;
    }>;
}

export const bookingApi = {
    /**
     * Fetch all bookings for the currently authenticated guest.
     * Supports:
     * - GET http://localhost:5002/api/bookings/my-bookings
     */
    getMyBookings: async (): Promise<ApiBooking[]> => {
        const fullUrl = `${API_BASE_URL}/bookings/my-bookings`;
        const token = localStorage.getItem('token');
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        console.log(`[API REQUEST] GET ${fullUrl}`);

        const response = await axios.get(fullUrl, { headers });
        console.log(`[API RESPONSE] GET ${fullUrl} ->`, response.data);
        return response.data?.data || [];
    },

    /**
     * Create and record a booking with lead guest info and accompanying guests.
     * Supports:
     * - POST http://localhost:5002/api/bookings
     */
    createBooking: async (payload: CreateBookingPayload) => {
        const fullUrl = `${API_BASE_URL}/bookings`;
        const token = localStorage.getItem('token');
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        console.log(`[API REQUEST] POST ${fullUrl}`, payload);

        const response = await axios.post(fullUrl, payload, { headers });
        console.log(`[API RESPONSE] POST ${fullUrl} ->`, response.data);
        return response.data;
    },

    /**
     * Guest or Admin cancels a reservation.
     * Supports:
     * - PATCH http://localhost:5002/api/bookings/:id/cancel
     */
    cancelBooking: async (bookingId: number) => {
        const fullUrl = `${API_BASE_URL}/bookings/${bookingId}/cancel`;
        const token = localStorage.getItem('token');
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        console.log(`[API REQUEST] PATCH ${fullUrl}`);

        const response = await axios.patch(fullUrl, {}, { headers });
        console.log(`[API RESPONSE] PATCH ${fullUrl} ->`, response.data);
        return response.data;
    },

    /**
     * Admin updates payment status of a booking to 'paid' or 'pending'.
     * Supports:
     * - PATCH http://localhost:5002/api/bookings/:id/payment-status
     */
    updatePaymentStatus: async (bookingId: number, paymentStatus: 'paid' | 'pending') => {
        const fullUrl = `${API_BASE_URL}/bookings/${bookingId}/payment-status`;
        const token = localStorage.getItem('token');
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        console.log(`[API REQUEST] PATCH ${fullUrl}`, { paymentStatus });

        const response = await axios.patch(fullUrl, { paymentStatus }, { headers });
        console.log(`[API RESPONSE] PATCH ${fullUrl} ->`, response.data);
        return response.data;
    }
};
