import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import type { 
    Property, Room, Booking, SubAdmin, CurrentAdminUser, 
    RoomStatusLog, RoomStatus, PaymentStatus, BookingStatus, AdminPermission 
} from '../types/admin';

const API_BASE = 'http://localhost:5002';

const DEFAULT_SUPER_ADMIN: CurrentAdminUser = {
    id: 'admin-1',
    name: 'Super Admin',
    email: 'admin@addyhotel.com',
    role: 'super_admin',
    permissions: ['view_dashboard', 'edit_properties', 'change_room_status', 'manage_bookings']
};

export interface DashboardSummary {
    totalProperties: number;
    totalRooms: number;
    availableRooms: number;
    occupiedRooms: number;
    maintenanceRooms: number;
    blockedRooms: number;
    todayCheckIns: number;
    todayCheckOuts: number;
    pendingPaymentsAmount: number;
    pendingBookingsCount: number;
    totalRevenue: number;
}

interface AdminDataContextType {
    properties: Property[];
    rooms: Room[];
    bookings: Booking[];
    subAdmins: SubAdmin[];
    currentAdmin: CurrentAdminUser;
    statusLogs: RoomStatusLog[];
    summary: DashboardSummary | null;
    toast: { message: string; type: 'success' | 'error' | 'info' } | null;
    showToast: (message: string, type?: 'success' | 'error' | 'info') => void;

    // Property Database Actions
    addProperty: (property: Omit<Property, 'id' | 'createdAt' | 'isActive'>, initialRooms: Omit<Room, 'id' | 'propertyId'>[]) => Promise<{ success: boolean; message: string; data?: any }>;
    addPropertyAPI: (propertyData: any, initialRooms: any[]) => Promise<{ success: boolean; message: string; data?: any }>;
    updateProperty: (property: Property) => Promise<{ success: boolean; message: string }>;
    updatePropertyAPI: (propertyId: string | number, updated: Partial<Property>) => Promise<{ success: boolean; message: string }>;
    deleteProperty: (propertyId: string) => Promise<{ success: boolean; message: string }>;
    togglePropertyStatus: (propertyId: string) => Promise<void>;
    updatePropertyStatusAPI: (propertyId: string | number, status: 'Active' | 'Inactive' | 'Under Maintenance') => Promise<{ success: boolean; message: string }>;
    updatePropertyAmenitiesAPI: (propertyId: string | number, amenitiesData: any) => Promise<{ success: boolean; message: string }>;
    fetchPropertyDetails: (propertyId: string | number) => Promise<any>;

    // Room Actions
    addRoom: (propertyId: string, room: Omit<Room, 'id' | 'propertyId'>) => Promise<void>;
    updateRoom: (room: Room) => Promise<void>;
    deleteRoom: (roomId: string) => Promise<void>;
    changeRoomStatus: (roomId: string, newStatus: RoomStatus, note?: string) => Promise<void>;
    bulkChangeRoomStatus: (roomIds: string[], newStatus: RoomStatus, note?: string) => Promise<void>;

    // Booking Actions
    markBookingPaymentDone: (bookingId: string | number, paymentMode?: string, referenceNumber?: string, override?: boolean) => Promise<{ success: boolean; message: string }>;
    updateBookingPaymentStatus: (bookingId: string, status: PaymentStatus) => void;
    updateBookingStatus: (bookingId: string, status: BookingStatus) => void;

    // Sub-Admin Actions
    addSubAdmin: (subAdmin: Omit<SubAdmin, 'id' | 'createdAt' | 'status'>) => void;
    updateSubAdmin: (subAdmin: SubAdmin) => void;
    toggleSubAdminStatus: (subAdminId: string) => void;
    deleteSubAdmin: (subAdminId: string) => void;
    resetSubAdminPassword: (subAdminId: string, newPass: string) => void;

    // Auth & Navigation
    switchUser: (user: CurrentAdminUser) => void;
    resetToDefaults: () => Promise<void>;

    // Status state
    isLoading: boolean;
    isLiveApi: boolean;
    refreshDashboardData: () => Promise<void>;
}

const AdminDataContext = createContext<AdminDataContextType | undefined>(undefined);

export const AdminDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [properties, setProperties] = useState<Property[]>([]);
    const [rooms, setRooms] = useState<Room[]>([]);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [summary, setSummary] = useState<DashboardSummary | null>(null);

    const [subAdmins, setSubAdmins] = useState<SubAdmin[]>(() => {
        try {
            const saved = localStorage.getItem('addy_admin_subadmins');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    const [currentAdmin, setCurrentAdmin] = useState<CurrentAdminUser>(() => {
        try {
            const saved = localStorage.getItem('user');
            if (saved) {
                const parsed = JSON.parse(saved);
                if (parsed.role === 'admin' || parsed.role === 'super_admin') {
                    return {
                        id: String(parsed.id || 'admin-1'),
                        name: `${parsed.firstName || 'Hotel'} ${parsed.lastName || 'Admin'}`.trim(),
                        email: parsed.email || 'admin@addyhotel.com',
                        role: 'super_admin',
                        permissions: ['view_dashboard', 'edit_properties', 'change_room_status', 'manage_bookings']
                    };
                } else if (parsed.role === 'sub_admin') {
                    const savedSubs = localStorage.getItem('addy_admin_subadmins');
                    const subs: SubAdmin[] = savedSubs ? JSON.parse(savedSubs) : [];
                    const found = subs.find(s => s.email?.toLowerCase() === parsed.email?.toLowerCase());

                    let parsedPerms: AdminPermission[] = ['view_dashboard', 'change_room_status'];
                    if (found?.permissions && Array.isArray(found.permissions)) {
                        parsedPerms = found.permissions;
                    } else if (parsed.permissions) {
                        try {
                            parsedPerms = typeof parsed.permissions === 'string' ? JSON.parse(parsed.permissions) : parsed.permissions;
                        } catch { }
                    }

                    const assignedProps = (Array.isArray(parsed.assignedPropertyIds) && parsed.assignedPropertyIds.length > 0)
                        ? parsed.assignedPropertyIds.map(String)
                        : (found?.assignedPropertyIds || []);

                    return {
                        id: String(parsed.id || found?.id || 'sub-1'),
                        name: `${parsed.firstName || 'Staff'} ${parsed.lastName ? parsed.lastName.replace(/[()]/g, '') : ''}`.trim(),
                        email: parsed.email,
                        role: 'sub_admin',
                        subAdminRoleTitle: found?.role || parsed.subAdminRole || 'Staff',
                        permissions: parsedPerms,
                        assignedPropertyIds: assignedProps
                    };
                }
            }
        } catch { }
        return DEFAULT_SUPER_ADMIN;
    });

    const [statusLogs, setStatusLogs] = useState<RoomStatusLog[]>([]);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isLiveApi, setIsLiveApi] = useState<boolean>(false);

    const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3800);
    }, []);

    // Fetch dynamic overview from backend API
    const fetchLiveOverview = useCallback(async (silent = false) => {
        if (!silent) setIsLoading(true);
        try {
            const res = await axios.get(`${API_BASE}/api/admin/overview`, { timeout: 8000 });
            if (res.data?.success) {
                setRooms(Array.isArray(res.data.rooms) ? res.data.rooms : []);
                setBookings(Array.isArray(res.data.bookings) ? res.data.bookings : []);
                setProperties(Array.isArray(res.data.properties) ? res.data.properties : []);
                if (res.data.summary) {
                    setSummary(res.data.summary);
                }
                setIsLiveApi(true);
            }
        } catch (apiErr) {
            console.warn("Failed to fetch admin overview from API:", apiErr);
            setIsLiveApi(false);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchLiveOverview();
    }, [fetchLiveOverview]);

    const refreshDashboardData = async () => {
        await fetchLiveOverview(false);
        showToast("Dashboard synchronized with database!", "success");
    };

    // Auto-save subadmins
    useEffect(() => {
        try { localStorage.setItem('addy_admin_subadmins', JSON.stringify(subAdmins)); } catch (e) { }
    }, [subAdmins]);

    // ==========================================
    // 1. PROPERTY ACTIONS (REAL DATABASE CALLS)
    // ==========================================
    const addPropertyAPI = async (
        propertyData: any, 
        initialRooms: any[]
    ): Promise<{ success: boolean; message: string; data?: any }> => {
        setIsLoading(true);
        try {
            // Map amenity flags (AC is room-level, not property-level)
            const amenitiesList: string[] = propertyData.amenities || [];
            const has_wifi = amenitiesList.includes('WiFi');
            const has_parking = amenitiesList.includes('Parking');
            const has_breakfast = amenitiesList.includes('Breakfast');
            const has_power_backup = amenitiesList.includes('Power Backup');
            const has_geyser = amenitiesList.includes('Hot Water');
            const has_tv = amenitiesList.includes('TV') || amenitiesList.includes('LED TV');
            const has_lift = amenitiesList.includes('Elevator / Lift') || amenitiesList.includes('Lift');

            const otherAmenities = amenitiesList.filter(a => 
                !['WiFi', 'Parking', 'Breakfast', 'Power Backup', 'Hot Water', 'TV', 'LED TV', 'Elevator / Lift', 'Lift'].includes(a)
            );

            const payload = {
                hotel_name: propertyData.name || propertyData.hotel_name,
                property_type: propertyData.type || propertyData.property_type || 'Guest House',
                description: propertyData.description || '',
                address_line: propertyData.address || propertyData.address_line || '',
                city: propertyData.city,
                state: propertyData.state,
                pincode: propertyData.pincode,
                latitude: propertyData.latitude,
                longitude: propertyData.longitude,
                contact_phone: propertyData.contactPhone || propertyData.contact_phone,
                contact_email: propertyData.contactEmail || propertyData.contact_email,
                check_in_time: propertyData.checkInTime || propertyData.check_in_time || '12:00 PM',
                check_out_time: propertyData.checkOutTime || propertyData.check_out_time || '11:00 AM',
                has_ac: false,
                has_parking,
                has_wifi,
                has_breakfast,
                has_power_backup,
                has_geyser,
                has_tv,
                has_lift,
                other_amenities: otherAmenities,
                status: 'Active',
                cover_image_url: propertyData.photoUrl || propertyData.cover_image_url || '',
                rooms: initialRooms.map(r => ({
                    room_number: r.roomNumber || r.room_number,
                    room_category: r.roomType || r.room_category || 'Deluxe',
                    capacity: Number(r.capacity) || 2,
                    price_per_night: Number(r.pricePerNight || r.price_per_night) || 1500,
                    status: r.status || r.room_status || 'available',
                    has_ac: Boolean(r.has_ac),
                    bed_type: r.bed_type || 'Double Bed',
                    floor: Number(r.floor) || 1
                }))
            };

            const res = await axios.post(`${API_BASE}/api/guest-houses`, payload);
            if (res.data?.success) {
                await fetchLiveOverview(true);
                showToast(`Property "${payload.hotel_name}" successfully saved in database!`, 'success');
                return { success: true, message: res.data.message, data: res.data.data };
            }
            return { success: false, message: res.data?.message || 'Failed to save property.' };
        } catch (err: any) {
            const errorMsg = err.response?.data?.message || err.message || 'Error saving property to database';
            showToast(errorMsg, 'error');
            return { success: false, message: errorMsg };
        } finally {
            setIsLoading(false);
        }
    };

    const addProperty = async (
        propertyData: Omit<Property, 'id' | 'createdAt' | 'isActive'>, 
        initialRooms: Omit<Room, 'id' | 'propertyId'>[]
    ) => {
        return addPropertyAPI(propertyData, initialRooms);
    };

    const updatePropertyAPI = async (propertyId: string | number, updated: Partial<Property>) => {
        try {
            const cleanId = String(propertyId).replace(/\D/g, '');
            const payload: any = {
                hotel_name: updated.name || updated.hotel_name,
                property_type: updated.type || updated.property_type,
                description: updated.description,
                address_line: updated.address || updated.address_line,
                city: updated.city,
                state: updated.state,
                pincode: updated.pincode,
                contact_phone: updated.contactPhone || updated.contact_phone,
                contact_email: updated.contactEmail || updated.contact_email,
                check_in_time: updated.checkInTime || updated.check_in_time,
                check_out_time: updated.checkOutTime || updated.check_out_time,
                cover_image_url: updated.photoUrl || updated.cover_image_url,
                status: updated.status
            };

            const res = await axios.put(`${API_BASE}/api/guest-houses/${cleanId}`, payload);
            if (res.data?.success) {
                await fetchLiveOverview(true);
                showToast(`Property updated successfully!`, 'success');
                return { success: true, message: res.data.message };
            }
            return { success: false, message: res.data?.message || 'Failed to update' };
        } catch (err: any) {
            const msg = err.response?.data?.message || err.message;
            showToast(msg, 'error');
            return { success: false, message: msg };
        }
    };

    const updateProperty = async (updated: Property) => {
        return updatePropertyAPI(updated.id, updated);
    };

    const updatePropertyStatusAPI = async (propertyId: string | number, status: 'Active' | 'Inactive' | 'Under Maintenance') => {
        try {
            const cleanId = String(propertyId).replace(/\D/g, '');
            const res = await axios.patch(`${API_BASE}/api/guest-houses/${cleanId}/status`, { status });
            if (res.data?.success) {
                await fetchLiveOverview(true);
                showToast(res.data.message, 'success');
                return { success: true, message: res.data.message };
            }
            return { success: false, message: res.data?.message || 'Status change failed' };
        } catch (err: any) {
            const msg = err.response?.data?.message || err.message;
            showToast(msg, 'error');
            return { success: false, message: msg };
        }
    };

    const updatePropertyAmenitiesAPI = async (propertyId: string | number, amenitiesData: any) => {
        try {
            const cleanId = String(propertyId).replace(/\D/g, '');
            const res = await axios.patch(`${API_BASE}/api/guest-houses/${cleanId}/amenities`, amenitiesData);
            if (res.data?.success) {
                await fetchLiveOverview(true);
                showToast(res.data.message, 'success');
                return { success: true, message: res.data.message };
            }
            return { success: false, message: res.data?.message || 'Amenities update failed' };
        } catch (err: any) {
            const msg = err.response?.data?.message || err.message;
            showToast(msg, 'error');
            return { success: false, message: msg };
        }
    };

    const togglePropertyStatus = async (propertyId: string) => {
        const prop = properties.find(p => p.id === propertyId);
        if (!prop) return;
        const newStatus = prop.isActive ? 'Inactive' : 'Active';
        await updatePropertyStatusAPI(propertyId, newStatus);
    };

    const deleteProperty = async (propertyId: string) => {
        const cleanId = String(propertyId).replace(/\D/g, '');
        try {
            const res = await axios.delete(`${API_BASE}/api/guest-houses/${cleanId}`);
            if (res.data?.success) {
                await fetchLiveOverview(true);
                showToast("Property deleted.", 'info');
                return { success: true, message: res.data.message };
            }
            return { success: false, message: res.data?.message || 'Delete failed' };
        } catch (err: any) {
            const msg = err.response?.data?.message || err.message;
            showToast(msg, 'error');
            return { success: false, message: msg };
        }
    };

    const fetchPropertyDetails = async (propertyId: string | number) => {
        const cleanId = String(propertyId).replace(/\D/g, '');
        const res = await axios.get(`${API_BASE}/api/guest-houses/${cleanId}`);
        return res.data?.data;
    };

    // ==========================================
    // 2. ROOM ACTIONS (REAL DATABASE CALLS)
    // ==========================================
    const addRoom = async (propertyId: string, roomData: Omit<Room, 'id' | 'propertyId'>) => {
        try {
            const cleanPropId = String(propertyId).replace(/\D/g, '');
            const payload = {
                room_number: roomData.roomNumber,
                room_category: roomData.roomType || 'Deluxe',
                capacity: roomData.capacity || 2,
                price_per_night: roomData.pricePerNight || 1500,
                status: roomData.status || 'available',
                bed_type: roomData.bed_type || 'Double Bed',
                floor: roomData.floor || 1
            };
            const res = await axios.post(`${API_BASE}/api/guest-houses/${cleanPropId}/rooms`, payload);
            if (res.data?.success) {
                await fetchLiveOverview(true);
                showToast(`Room ${roomData.roomNumber} added to property inventory!`, 'success');
            }
        } catch (err: any) {
            showToast(err.response?.data?.message || err.message, 'error');
        }
    };

    const updateRoom = async (updated: Room) => {
        try {
            const cleanRoomId = String(updated.dbId || updated.id).replace(/\D/g, '');
            const cleanPropId = String(updated.propertyId).replace(/\D/g, '');
            const payload = {
                room_number: updated.roomNumber,
                room_category: updated.roomType || 'Deluxe',
                capacity: updated.capacity,
                price_per_night: updated.pricePerNight,
                status: updated.status,
                bed_type: updated.bed_type,
                floor: updated.floor
            };
            await axios.put(`${API_BASE}/api/guest-houses/${cleanPropId}/rooms/${cleanRoomId}`, payload);
            await fetchLiveOverview(true);
            showToast(`Room ${updated.roomNumber} updated!`, 'success');
        } catch (err: any) {
            showToast(err.response?.data?.message || err.message, 'error');
        }
    };

    const deleteRoom = async (roomId: string) => {
        try {
            const targetRoom = rooms.find(r => r.id === roomId);
            const cleanRoomId = String(targetRoom?.dbId || roomId).replace(/\D/g, '');
            const cleanPropId = String(targetRoom?.propertyId || '1').replace(/\D/g, '');
            await axios.delete(`${API_BASE}/api/guest-houses/${cleanPropId}/rooms/${cleanRoomId}`);
            await fetchLiveOverview(true);
            showToast(`Room deleted successfully.`, 'info');
        } catch (err: any) {
            showToast(err.response?.data?.message || err.message, 'error');
        }
    };

    const changeRoomStatus = async (roomId: string, newStatus: RoomStatus, note?: string) => {
        const targetRoom = rooms.find(r => r.id === roomId);
        if (!targetRoom) return;

        const oldStatus = targetRoom.status;
        const cleanRoomId = String(targetRoom.dbId || roomId).replace(/\D/g, '');

        // Optimistic update
        setRooms(prev => prev.map(r => r.id === roomId ? { ...r, status: newStatus, note, lastUpdated: new Date().toISOString() } : r));

        // Add to local audit log
        const logEntry: RoomStatusLog = {
            id: `log-${Date.now()}`,
            roomId,
            roomNumber: targetRoom.roomNumber,
            propertyId: targetRoom.propertyId,
            propertyName: targetRoom.propertyName || 'Property',
            oldStatus,
            newStatus,
            changedBy: `${currentAdmin.name}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', Today',
            note
        };
        setStatusLogs(prev => [logEntry, ...prev.slice(0, 49)]);

        try {
            await axios.patch(`${API_BASE}/api/rooms/${cleanRoomId}/status`, { status: newStatus, note });
            showToast(`Room ${targetRoom.roomNumber} status: ${newStatus.toUpperCase()}`, 'success');
            await fetchLiveOverview(true);
        } catch (err: any) {
            showToast(err.response?.data?.message || err.message, 'error');
            await fetchLiveOverview(true);
        }
    };

    const bulkChangeRoomStatus = async (roomIds: string[], newStatus: RoomStatus, note?: string) => {
        if (roomIds.length === 0) return;

        // Optimistic update
        setRooms(prev => prev.map(r => roomIds.includes(r.id) ? { ...r, status: newStatus, note } : r));

        try {
            const cleanIds = roomIds.map(id => {
                const found = rooms.find(r => r.id === id);
                return found?.dbId || Number(id.replace(/\D/g, ''));
            });
            await axios.post(`${API_BASE}/api/admin/rooms/bulk-status`, { roomIds: cleanIds, status: newStatus, note });
            showToast(`Bulk updated ${roomIds.length} rooms to ${newStatus.toUpperCase()}`, 'success');
            await fetchLiveOverview(true);
        } catch (err: any) {
            showToast(err.response?.data?.message || err.message, 'error');
            await fetchLiveOverview(true);
        }
    };

    // ==========================================
    // 3. BOOKING ACTIONS & PAYMENT DONE LOGIC
    // ==========================================
    const markBookingPaymentDone = async (
        bookingId: string | number, 
        paymentMode: string = 'Cash', 
        referenceNumber?: string,
        override: boolean = false
    ): Promise<{ success: boolean; message: string }> => {
        try {
            const cleanId = String(bookingId).replace(/\D/g, '');
            const res = await axios.patch(`${API_BASE}/api/bookings/${cleanId}/payment`, {
                paymentMode,
                referenceNumber,
                override
            });

            if (res.data?.success) {
                // Update local bookings state
                setBookings(prev => prev.map(b => {
                    const match = String(b.dbId || b.id).replace(/\D/g, '') === cleanId;
                    if (match) {
                        return {
                            ...b,
                            paymentStatus: 'paid',
                            paid_at: res.data.data?.paid_at || new Date().toISOString(),
                            payment_mode: paymentMode,
                            payment_marked_by: res.data.data?.payment_marked_by || 1
                        };
                    }
                    return b;
                }));

                // Refresh overview to recalculate metrics
                await fetchLiveOverview(true);
                showToast(res.data.message || `Payment marked as PAID via ${paymentMode}!`, 'success');
                return { success: true, message: res.data.message };
            }
            return { success: false, message: res.data?.message || 'Payment update failed' };
        } catch (err: any) {
            const msg = err.response?.data?.message || err.message || 'Payment update failed';
            showToast(msg, 'error');
            return { success: false, message: msg };
        }
    };

    const updateBookingPaymentStatus = (bookingId: string, status: PaymentStatus) => {
        if (status === 'paid') {
            markBookingPaymentDone(bookingId, 'Cash');
        } else {
            showToast('Direct rollback to pending requires payment endpoint override.', 'info');
        }
    };

    const updateBookingStatus = (bookingId: string, status: BookingStatus) => {
        setBookings(prev => prev.map(b => {
            if (b.id === bookingId) {
                if (status === 'checked-in') {
                    changeRoomStatus(b.roomId, 'occupied', `Guest ${b.guestName} checked in`);
                } else if (status === 'checked-out') {
                    changeRoomStatus(b.roomId, 'cleaning', `Guest ${b.guestName} checked out`);
                }
                return { ...b, bookingStatus: status };
            }
            return b;
        }));
        showToast(`Booking status updated to ${status.toUpperCase()}!`, 'success');
    };

    // ==========================================
    // 4. SUB-ADMIN ACTIONS
    // ==========================================
    const addSubAdmin = async (data: Omit<SubAdmin, 'id' | 'createdAt' | 'status'>) => {
        const newSub: SubAdmin = {
            ...data,
            id: `sub-${Date.now()}`,
            status: 'active',
            createdAt: new Date().toISOString()
        };
        setSubAdmins(prev => [newSub, ...prev]);

        // Sync with backend database user table so sub-admin can log in directly with their password
        try {
            await axios.post('http://localhost:5002/api/auth/register', {
                firstName: data.fullName,
                lastName: `(${data.role})`,
                email: data.email,
                phone: data.phone,
                password: data.password,
                role: 'sub_admin',
                subAdminRole: data.role,
                permissions: data.permissions,
                assignedPropertyIds: data.assignedPropertyIds
            });
        } catch (err: any) {
            console.warn('Backend sub-admin registration note:', err.response?.data?.message || err);
        }

        showToast(`Sub-admin "${newSub.fullName}" created with role ${newSub.role}!`, 'success');
    };

    const updateSubAdmin = async (updated: SubAdmin) => {
        setSubAdmins(prev => prev.map(s => s.id === updated.id ? updated : s));
        try {
            await axios.post('http://localhost:5002/api/auth/register', {
                firstName: updated.fullName,
                lastName: `(${updated.role})`,
                email: updated.email,
                phone: updated.phone,
                role: 'sub_admin',
                subAdminRole: updated.role,
                permissions: updated.permissions,
                assignedPropertyIds: updated.assignedPropertyIds
            });
        } catch (err: any) {
            console.warn('Backend sub-admin update note:', err.response?.data?.message || err);
        }
        showToast(`Sub-admin "${updated.fullName}" updated!`, 'success');
    };

    const toggleSubAdminStatus = (subAdminId: string) => {
        setSubAdmins(prev => prev.map(s => {
            if (s.id === subAdminId) {
                const next = s.status === 'active' ? 'disabled' : 'active';
                showToast(`Sub-admin "${s.fullName}" is now ${next.toUpperCase()}.`, 'info');
                return { ...s, status: next };
            }
            return s;
        }));
    };

    const deleteSubAdmin = (subAdminId: string) => {
        const sub = subAdmins.find(s => s.id === subAdminId);
        setSubAdmins(prev => prev.filter(s => s.id !== subAdminId));
        showToast(`Sub-admin "${sub?.fullName || subAdminId}" deleted.`, 'info');
    };

    const resetSubAdminPassword = (subAdminId: string, newPass: string) => {
        setSubAdmins(prev => prev.map(s => s.id === subAdminId ? { ...s, password: newPass } : s));
        showToast(`Password successfully reset for sub-admin!`, 'success');
    };

    const switchUser = (user: CurrentAdminUser) => {
        setCurrentAdmin(user);
        showToast(`Switched view to ${user.name} (${user.role === 'super_admin' ? 'Super Admin' : user.subAdminRoleTitle})`, 'info');
    };

    const resetToDefaults = async () => {
        localStorage.removeItem('addy_admin_subadmins');
        setSubAdmins([]);
        setStatusLogs([]);
        await fetchLiveOverview(false);
        showToast('All dashboard data synchronized with database!', 'info');
    };

    const value = useMemo(() => ({
        properties,
        rooms,
        bookings,
        subAdmins,
        currentAdmin,
        statusLogs,
        summary,
        toast,
        showToast,
        addProperty,
        addPropertyAPI,
        updateProperty,
        updatePropertyAPI,
        deleteProperty,
        togglePropertyStatus,
        updatePropertyStatusAPI,
        updatePropertyAmenitiesAPI,
        fetchPropertyDetails,
        addRoom,
        updateRoom,
        deleteRoom,
        changeRoomStatus,
        bulkChangeRoomStatus,
        markBookingPaymentDone,
        updateBookingPaymentStatus,
        updateBookingStatus,
        addSubAdmin,
        updateSubAdmin,
        toggleSubAdminStatus,
        deleteSubAdmin,
        resetSubAdminPassword,
        switchUser,
        resetToDefaults,
        isLoading,
        isLiveApi,
        refreshDashboardData
    }), [
        properties, rooms, bookings, subAdmins, currentAdmin, 
        statusLogs, summary, toast, isLoading, isLiveApi, 
        showToast, fetchLiveOverview
    ]);

    return (
        <AdminDataContext.Provider value={value}>
            {children}
        </AdminDataContext.Provider>
    );
};

export const useAdminData = () => {
    const context = useContext(AdminDataContext);
    if (!context) {
        throw new Error('useAdminData must be used within an AdminDataProvider');
    }
    return context;
};
