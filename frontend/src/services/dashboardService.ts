import axios from 'axios';

const API_BASE_URL = 'http://localhost:5002/api';

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

export interface DashboardSummaryData {
    dateRange: { from: string; to: string };
    totalBookings: number;
    totalRevenue: number;
    paidAmount: number;
    pendingAmount: number;
    cancelledBookings: number;
    cancelledRevenue: number;
    totalRooms: number;
    occupiedRooms: number;
    vacantRooms: number;
    maintenanceRooms: number;
    todayCheckIns: number;
    todayCheckOuts: number;
}

export interface RoomStatusChartData {
    isToday: boolean;
    totalUnit: 'rooms' | 'room-nights';
    totalCount: number;
    distribution: {
        status: string;
        count: number;
        percentage: number;
        color: string;
    }[];
    note: string;
}

export interface PaymentStatusChartData {
    dateCriteria: string;
    totalAmount: number;
    totalBookings: number;
    distribution: {
        status: string;
        count: number;
        amount: number;
        percentage: number;
        color: string;
    }[];
    cancelled: {
        count: number;
        amount: number;
    };
}

export interface PropertyBreakdownItem {
    propertyId: string;
    dbId: number;
    name: string;
    propertyType: string;
    city: string;
    state: string;
    coverImageUrl: string;
    totalRooms: number;
    occupiedRooms: number;
    vacantRooms: number;
    maintenanceRooms: number;
    bookingsCount: number;
    paidAmount: number;
    pendingAmount: number;
    totalRevenue: number;
}

export interface BookingsResponse {
    success: boolean;
    count: number;
    total: number;
    page: number;
    size: number;
    totalPages: number;
    data: any[];
}

export const DashboardService = {
    async getSummary(params: { propertyId?: string; from?: string; to?: string }): Promise<DashboardSummaryData> {
        const queryParams = new URLSearchParams();
        if (params.propertyId && params.propertyId !== 'all') queryParams.append('propertyId', params.propertyId);
        if (params.from) queryParams.append('from', params.from);
        if (params.to) queryParams.append('to', params.to);

        const res = await axios.get(`${API_BASE_URL}/dashboard/summary?${queryParams.toString()}`, {
            headers: getAuthHeaders()
        });
        return res.data.data;
    },

    async getRoomStatus(params: { propertyId?: string; from?: string; to?: string }): Promise<RoomStatusChartData> {
        const queryParams = new URLSearchParams();
        if (params.propertyId && params.propertyId !== 'all') queryParams.append('propertyId', params.propertyId);
        if (params.from) queryParams.append('from', params.from);
        if (params.to) queryParams.append('to', params.to);

        const res = await axios.get(`${API_BASE_URL}/dashboard/room-status?${queryParams.toString()}`, {
            headers: getAuthHeaders()
        });
        return res.data.data;
    },

    async getPaymentStatus(params: { propertyId?: string; from?: string; to?: string }): Promise<PaymentStatusChartData> {
        const queryParams = new URLSearchParams();
        if (params.propertyId && params.propertyId !== 'all') queryParams.append('propertyId', params.propertyId);
        if (params.from) queryParams.append('from', params.from);
        if (params.to) queryParams.append('to', params.to);

        const res = await axios.get(`${API_BASE_URL}/dashboard/payment-status?${queryParams.toString()}`, {
            headers: getAuthHeaders()
        });
        return res.data.data;
    },

    async getPropertiesBreakdown(params: { from?: string; to?: string }): Promise<PropertyBreakdownItem[]> {
        const queryParams = new URLSearchParams();
        if (params.from) queryParams.append('from', params.from);
        if (params.to) queryParams.append('to', params.to);

        const res = await axios.get(`${API_BASE_URL}/dashboard/properties-breakdown?${queryParams.toString()}`, {
            headers: getAuthHeaders()
        });
        return res.data.data;
    },

    async getBookings(params: {
        propertyId?: string;
        from?: string;
        to?: string;
        paymentStatus?: string;
        bookingStatus?: string;
        search?: string;
        page?: number;
        size?: number;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
    }): Promise<BookingsResponse> {
        const queryParams = new URLSearchParams();
        if (params.propertyId && params.propertyId !== 'all') queryParams.append('propertyId', params.propertyId);
        if (params.from) queryParams.append('from', params.from);
        if (params.to) queryParams.append('to', params.to);
        if (params.paymentStatus && params.paymentStatus !== 'all') queryParams.append('paymentStatus', params.paymentStatus);
        if (params.bookingStatus && params.bookingStatus !== 'all') queryParams.append('bookingStatus', params.bookingStatus);
        if (params.search) queryParams.append('search', params.search);
        if (params.page) queryParams.append('page', String(params.page));
        if (params.size) queryParams.append('size', String(params.size));
        if (params.sortBy) queryParams.append('sortBy', params.sortBy);
        if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);

        const res = await axios.get(`${API_BASE_URL}/bookings?${queryParams.toString()}`, {
            headers: getAuthHeaders()
        });
        return res.data;
    },

    async exportBookingsCsv(params: {
        propertyId?: string;
        from?: string;
        to?: string;
        paymentStatus?: string;
        bookingStatus?: string;
        search?: string;
    }): Promise<void> {
        const queryParams = new URLSearchParams();
        if (params.propertyId && params.propertyId !== 'all') queryParams.append('propertyId', params.propertyId);
        if (params.from) queryParams.append('from', params.from);
        if (params.to) queryParams.append('to', params.to);
        if (params.paymentStatus && params.paymentStatus !== 'all') queryParams.append('paymentStatus', params.paymentStatus);
        if (params.bookingStatus && params.bookingStatus !== 'all') queryParams.append('bookingStatus', params.bookingStatus);
        if (params.search) queryParams.append('search', params.search);

        const res = await axios.get(`${API_BASE_URL}/bookings/export?${queryParams.toString()}`, {
            headers: getAuthHeaders(),
            responseType: 'blob'
        });

        // Trigger browser download
        const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `bookings_export_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    },

    async markPaymentDone(bookingId: number | string, paymentMode = 'Cash'): Promise<any> {
        const res = await axios.patch(`${API_BASE_URL}/admin/bookings/${bookingId}/payment`, {
            payment_mode: paymentMode
        }, {
            headers: getAuthHeaders()
        });
        return res.data;
    }
};
