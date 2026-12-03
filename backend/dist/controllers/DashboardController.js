"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardController = void 0;
const data_source_1 = require("../data-source");
const GuestHouseDetails_1 = require("../entities/GuestHouseDetails");
const Room_1 = require("../entities/Room");
const Booking_1 = require("../entities/Booking");
const authMiddleware_1 = require("../middlewares/authMiddleware");
class DashboardController {
    /**
     * Helper to get today's date formatted YYYY-MM-DD
     */
    static getTodayString() {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, "0");
        const d = String(now.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    }
    /**
     * Helper to parse and validate date range from query params.
     * Defaults to the current month.
     */
    static parseDateRange(req) {
        const today = DashboardController.getTodayString();
        const [currY, currM] = today.split("-");
        let from = req.query.from || `${currY}-${currM}-01`;
        let to = req.query.to || today;
        // Ensure valid format
        if (!/^\d{4}-\d{2}-\d{2}$/.test(from))
            from = `${currY}-${currM}-01`;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(to))
            to = today;
        if (from > to) {
            throw { status: 400, message: "Invalid date range: 'from' date cannot be after 'to' date." };
        }
        return { from, to };
    }
    /**
     * GET /api/dashboard/summary?propertyId=&from=&to=
     */
    static getSummary(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const allowedPropIds = (0, authMiddleware_1.resolveAllowedPropertyIds)(req);
                const { from, to } = DashboardController.parseDateRange(req);
                const todayStr = DashboardController.getTodayString();
                const roomRepo = data_source_1.AppDataSource.getRepository(Room_1.Room);
                const bookingRepo = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
                // 1. Rooms metric query
                let roomsQuery = roomRepo.createQueryBuilder("room")
                    .leftJoinAndSelect("room.guestHouse", "guestHouse");
                if (allowedPropIds !== null) {
                    if (allowedPropIds.length === 0) {
                        roomsQuery = roomsQuery.where("1 = 0");
                    }
                    else {
                        roomsQuery = roomsQuery.where("room.guest_house_id IN (:...propIds)", { propIds: allowedPropIds });
                    }
                }
                const allRooms = yield roomsQuery.getMany();
                const totalRooms = allRooms.length;
                let occupiedRooms = 0;
                let maintenanceRooms = 0;
                let vacantRooms = 0;
                allRooms.forEach(r => {
                    const s = (r.status || r.room_status || "available").toLowerCase();
                    if (s === "occupied" || s === "booked") {
                        occupiedRooms++;
                    }
                    else if (["maintenance", "cleaning", "blocked"].includes(s)) {
                        maintenanceRooms++;
                    }
                    else {
                        vacantRooms++;
                    }
                });
                // 2. Bookings metrics query in date range (by check-in date)
                let bookingsQB = bookingRepo.createQueryBuilder("b")
                    .leftJoin("b.room", "r");
                if (allowedPropIds !== null) {
                    if (allowedPropIds.length === 0) {
                        bookingsQB = bookingsQB.where("1 = 0");
                    }
                    else {
                        bookingsQB = bookingsQB.where("(b.guest_house_id IN (:...propIds) OR r.guest_house_id IN (:...propIds))", { propIds: allowedPropIds });
                    }
                }
                // Exclude cancelled bookings from core revenue metrics
                const rangeBookingsQB = bookingsQB.clone()
                    .andWhere("b.checkInDate >= :from AND b.checkInDate <= :to", { from, to });
                const rangeBookings = yield rangeBookingsQB.getMany();
                let totalBookings = 0;
                let totalRevenue = 0;
                let paidAmount = 0;
                let pendingAmount = 0;
                let cancelledBookings = 0;
                let cancelledRevenue = 0;
                rangeBookings.forEach(b => {
                    const amount = Number(b.totalAmount) || 0;
                    const bStatus = (b.bookingStatus || "confirmed").toLowerCase();
                    const pStatus = (b.paymentStatus || "pending").toLowerCase();
                    if (bStatus === "cancelled") {
                        cancelledBookings++;
                        cancelledRevenue += amount;
                    }
                    else {
                        totalBookings++;
                        totalRevenue += amount;
                        if (pStatus === "paid") {
                            paidAmount += amount;
                        }
                        else {
                            pendingAmount += amount;
                        }
                    }
                });
                // 3. Today's check-ins and check-outs
                let todayCheckInsQB = bookingsQB.clone()
                    .andWhere("b.checkInDate = :today AND (b.bookingStatus IS NULL OR b.bookingStatus != 'cancelled')", { today: todayStr });
                const todayCheckIns = yield todayCheckInsQB.getCount();
                let todayCheckOutsQB = bookingsQB.clone()
                    .andWhere("b.checkOutDate = :today AND (b.bookingStatus IS NULL OR b.bookingStatus != 'cancelled')", { today: todayStr });
                const todayCheckOuts = yield todayCheckOutsQB.getCount();
                return res.json({
                    success: true,
                    message: "Dashboard summary retrieved successfully",
                    data: {
                        dateRange: { from, to },
                        totalBookings,
                        totalRevenue,
                        paidAmount,
                        pendingAmount,
                        cancelledBookings,
                        cancelledRevenue,
                        totalRooms,
                        occupiedRooms,
                        vacantRooms,
                        maintenanceRooms,
                        todayCheckIns,
                        todayCheckOuts
                    }
                });
            }
            catch (error) {
                const status = error.status || 500;
                return res.status(status).json({
                    success: false,
                    message: error.message || "Failed to load dashboard summary",
                    error: error.message
                });
            }
        });
    }
    /**
     * GET /api/dashboard/room-status?propertyId=&from=&to=
     * Follows the prompt's rules:
     * - "Today": uses current room_status of each room.
     * - Longer range: calculates room-nights across the range (Occupied, Maintenance, Vacant).
     */
    static getRoomStatus(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const allowedPropIds = (0, authMiddleware_1.resolveAllowedPropertyIds)(req);
                const { from, to } = DashboardController.parseDateRange(req);
                const todayStr = DashboardController.getTodayString();
                const isTodayOnly = from === to && from === todayStr;
                const roomRepo = data_source_1.AppDataSource.getRepository(Room_1.Room);
                let roomsQB = roomRepo.createQueryBuilder("r");
                if (allowedPropIds !== null) {
                    if (allowedPropIds.length === 0) {
                        roomsQB = roomsQB.where("1 = 0");
                    }
                    else {
                        roomsQB = roomsQB.where("r.guest_house_id IN (:...propIds)", { propIds: allowedPropIds });
                    }
                }
                const rooms = yield roomsQB.getMany();
                if (rooms.length === 0) {
                    return res.json({
                        success: true,
                        message: "No rooms found for selected property",
                        data: {
                            isToday: isTodayOnly,
                            totalUnit: isTodayOnly ? "rooms" : "room-nights",
                            totalCount: 0,
                            distribution: [],
                            note: "No rooms available for the selected criteria."
                        }
                    });
                }
                if (isTodayOnly) {
                    // Rule: For Today, use current live room_status
                    let occupied = 0;
                    let maintenance = 0;
                    let vacant = 0;
                    rooms.forEach(r => {
                        const s = (r.status || r.room_status || "available").toLowerCase();
                        if (s === "occupied" || s === "booked") {
                            occupied++;
                        }
                        else if (["maintenance", "cleaning", "blocked"].includes(s)) {
                            maintenance++;
                        }
                        else {
                            vacant++;
                        }
                    });
                    const total = occupied + maintenance + vacant;
                    const distribution = [
                        {
                            status: "Occupied",
                            count: occupied,
                            percentage: total > 0 ? Number(((occupied / total) * 100).toFixed(1)) : 0,
                            color: "#ef4444"
                        },
                        {
                            status: "Vacant",
                            count: vacant,
                            percentage: total > 0 ? Number(((vacant / total) * 100).toFixed(1)) : 0,
                            color: "#10b981"
                        },
                        {
                            status: "Under Maintenance",
                            count: maintenance,
                            percentage: total > 0 ? Number(((maintenance / total) * 100).toFixed(1)) : 0,
                            color: "#64748b"
                        }
                    ];
                    return res.json({
                        success: true,
                        message: "Room status distribution for today retrieved",
                        data: {
                            isToday: true,
                            totalUnit: "rooms",
                            totalCount: total,
                            distribution,
                            note: "Current live room status for today"
                        }
                    });
                }
                // Rule: For longer date range, calculate room-nights across the period
                // 1. Generate dates in range [from, to] (inclusive nights)
                const dateList = [];
                const curr = new Date(from);
                const end = new Date(to);
                while (curr <= end) {
                    dateList.push(curr.toISOString().slice(0, 10));
                    curr.setDate(curr.getDate() + 1);
                }
                // 2. Query bookings overlapping with [from, to] (exclude cancelled)
                const bookingRepo = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
                let bQB = bookingRepo.createQueryBuilder("b")
                    .leftJoin("b.room", "r")
                    .where("(b.bookingStatus IS NULL OR b.bookingStatus != 'cancelled')")
                    .andWhere("b.checkInDate <= :to AND b.checkOutDate > :from", { from, to });
                if (allowedPropIds !== null) {
                    if (allowedPropIds.length === 0) {
                        bQB = bQB.andWhere("1 = 0");
                    }
                    else {
                        bQB = bQB.andWhere("(b.guest_house_id IN (:...propIds) OR r.guest_house_id IN (:...propIds))", { propIds: allowedPropIds });
                    }
                }
                const overlappingBookings = yield bQB.getMany();
                // Index bookings by roomId -> list of { in: Date, out: Date }
                const bookingsByRoom = new Map();
                overlappingBookings.forEach(b => {
                    if (b.roomId) {
                        if (!bookingsByRoom.has(b.roomId))
                            bookingsByRoom.set(b.roomId, []);
                        bookingsByRoom.get(b.roomId).push({ checkIn: b.checkInDate, checkOut: b.checkOutDate });
                    }
                });
                let totalRoomNights = 0;
                let occupiedRoomNights = 0;
                let maintenanceRoomNights = 0;
                let vacantRoomNights = 0;
                rooms.forEach(room => {
                    const roomBookings = bookingsByRoom.get(room.id) || [];
                    const isUnderMaintenance = ["maintenance", "cleaning", "blocked"].includes((room.status || room.room_status || "").toLowerCase());
                    dateList.forEach(dayStr => {
                        totalRoomNights++;
                        // Check if occupied on this date
                        const isOccupiedOnDay = roomBookings.some(b => b.checkIn <= dayStr && dayStr < b.checkOut);
                        if (isOccupiedOnDay) {
                            occupiedRoomNights++;
                        }
                        else if (isUnderMaintenance) {
                            maintenanceRoomNights++;
                        }
                        else {
                            vacantRoomNights++;
                        }
                    });
                });
                const distribution = [
                    {
                        status: "Occupied",
                        count: occupiedRoomNights,
                        percentage: totalRoomNights > 0 ? Number(((occupiedRoomNights / totalRoomNights) * 100).toFixed(1)) : 0,
                        color: "#ef4444"
                    },
                    {
                        status: "Vacant",
                        count: vacantRoomNights,
                        percentage: totalRoomNights > 0 ? Number(((vacantRoomNights / totalRoomNights) * 100).toFixed(1)) : 0,
                        color: "#10b981"
                    },
                    {
                        status: "Under Maintenance",
                        count: maintenanceRoomNights,
                        percentage: totalRoomNights > 0 ? Number(((maintenanceRoomNights / totalRoomNights) * 100).toFixed(1)) : 0,
                        color: "#64748b"
                    }
                ];
                return res.json({
                    success: true,
                    message: "Room-nights status distribution retrieved",
                    data: {
                        isToday: false,
                        totalUnit: "room-nights",
                        totalCount: totalRoomNights,
                        distribution,
                        note: "Calculated based on room-nights across the selected period."
                    }
                });
            }
            catch (error) {
                const status = error.status || 500;
                return res.status(status).json({
                    success: false,
                    message: error.message || "Failed to load room status chart data",
                    error: error.message
                });
            }
        });
    }
    /**
     * GET /api/dashboard/payment-status?propertyId=&from=&to=
     * Follows prompt's rules:
     * - Bookings whose check-in date falls within the selected range (labeled clearly on UI).
     * - Paid vs Pending is current payment status.
     * - Both amount in rupees and count of bookings.
     * - Cancelled bookings excluded from occupancy & shown separately from revenue.
     */
    static getPaymentStatus(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const allowedPropIds = (0, authMiddleware_1.resolveAllowedPropertyIds)(req);
                const { from, to } = DashboardController.parseDateRange(req);
                const bookingRepo = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
                let bQB = bookingRepo.createQueryBuilder("b")
                    .leftJoin("b.room", "r")
                    .where("b.checkInDate >= :from AND b.checkInDate <= :to", { from, to });
                if (allowedPropIds !== null) {
                    if (allowedPropIds.length === 0) {
                        bQB = bQB.andWhere("1 = 0");
                    }
                    else {
                        bQB = bQB.andWhere("(b.guest_house_id IN (:...propIds) OR r.guest_house_id IN (:...propIds))", { propIds: allowedPropIds });
                    }
                }
                const bookings = yield bQB.getMany();
                let paidCount = 0;
                let paidAmount = 0;
                let pendingCount = 0;
                let pendingAmount = 0;
                let cancelledCount = 0;
                let cancelledAmount = 0;
                bookings.forEach(b => {
                    const amount = Number(b.totalAmount) || 0;
                    const bStatus = (b.bookingStatus || "confirmed").toLowerCase();
                    const pStatus = (b.paymentStatus || "pending").toLowerCase();
                    if (bStatus === "cancelled") {
                        cancelledCount++;
                        cancelledAmount += amount;
                    }
                    else {
                        if (pStatus === "paid") {
                            paidCount++;
                            paidAmount += amount;
                        }
                        else {
                            pendingCount++;
                            pendingAmount += amount;
                        }
                    }
                });
                const activeTotalAmount = paidAmount + pendingAmount;
                const activeTotalBookings = paidCount + pendingCount;
                const distribution = [
                    {
                        status: "Paid",
                        count: paidCount,
                        amount: paidAmount,
                        percentage: activeTotalAmount > 0 ? Number(((paidAmount / activeTotalAmount) * 100).toFixed(1)) : 0,
                        color: "#10b981"
                    },
                    {
                        status: "Pending",
                        count: pendingCount,
                        amount: pendingAmount,
                        percentage: activeTotalAmount > 0 ? Number(((pendingAmount / activeTotalAmount) * 100).toFixed(1)) : 0,
                        color: "#f59e0b"
                    }
                ];
                return res.json({
                    success: true,
                    message: "Payment status distribution retrieved",
                    data: {
                        dateCriteria: "Check-in Date",
                        totalAmount: activeTotalAmount,
                        totalBookings: activeTotalBookings,
                        distribution,
                        cancelled: {
                            count: cancelledCount,
                            amount: cancelledAmount
                        }
                    }
                });
            }
            catch (error) {
                const status = error.status || 500;
                return res.status(status).json({
                    success: false,
                    message: error.message || "Failed to load payment status chart data",
                    error: error.message
                });
            }
        });
    }
    /**
     * GET /api/dashboard/properties-breakdown?from=&to=
     * Strictly restricted to Super Admin (403 for Sub-Admin).
     * Returns breakdown row for each property with room counts, booking counts, and revenue.
     */
    static getPropertiesBreakdown(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // @ts-ignore
                const user = req.user;
                if (!user || !["admin", "super_admin"].includes(user.role)) {
                    return res.status(403).json({
                        success: false,
                        message: "Forbidden: Property-wise breakdown is restricted exclusively to Super Administrators."
                    });
                }
                const { from, to } = DashboardController.parseDateRange(req);
                const ghRepo = data_source_1.AppDataSource.getRepository(GuestHouseDetails_1.GuestHouseDetails);
                const properties = yield ghRepo.find({
                    relations: { rooms: true },
                    order: { id: "ASC" }
                });
                const bookingRepo = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
                // Fetch bookings in range
                const rangeBookings = yield bookingRepo.createQueryBuilder("b")
                    .leftJoinAndSelect("b.room", "r")
                    .where("b.checkInDate >= :from AND b.checkInDate <= :to", { from, to })
                    .getMany();
                // Group bookings by property ID
                const bookingsByProperty = new Map();
                rangeBookings.forEach(b => {
                    var _a;
                    const propId = b.guest_house_id || ((_a = b.room) === null || _a === void 0 ? void 0 : _a.guest_house_id);
                    if (propId) {
                        if (!bookingsByProperty.has(propId))
                            bookingsByProperty.set(propId, []);
                        bookingsByProperty.get(propId).push(b);
                    }
                });
                const breakdown = properties.map(gh => {
                    const rooms = gh.rooms || [];
                    let occupiedRooms = 0;
                    let maintenanceRooms = 0;
                    let vacantRooms = 0;
                    rooms.forEach(r => {
                        const s = (r.status || r.room_status || "available").toLowerCase();
                        if (s === "occupied" || s === "booked")
                            occupiedRooms++;
                        else if (["maintenance", "cleaning", "blocked"].includes(s))
                            maintenanceRooms++;
                        else
                            vacantRooms++;
                    });
                    const propBookings = bookingsByProperty.get(gh.id) || [];
                    let bookingsCount = 0;
                    let paidAmount = 0;
                    let pendingAmount = 0;
                    let totalRevenue = 0;
                    propBookings.forEach(b => {
                        const bStatus = (b.bookingStatus || "confirmed").toLowerCase();
                        if (bStatus !== "cancelled") {
                            bookingsCount++;
                            const amt = Number(b.totalAmount) || 0;
                            totalRevenue += amt;
                            if ((b.paymentStatus || "").toLowerCase() === "paid") {
                                paidAmount += amt;
                            }
                            else {
                                pendingAmount += amt;
                            }
                        }
                    });
                    return {
                        propertyId: `prop-${gh.id}`,
                        dbId: gh.id,
                        name: gh.hotel_name,
                        propertyType: gh.property_type,
                        city: gh.city,
                        state: gh.state,
                        coverImageUrl: gh.cover_image_url || "/images/guest_house/img_8480.jpg",
                        totalRooms: rooms.length,
                        occupiedRooms,
                        vacantRooms,
                        maintenanceRooms,
                        bookingsCount,
                        paidAmount,
                        pendingAmount,
                        totalRevenue
                    };
                });
                return res.json({
                    success: true,
                    message: "Property-wise breakdown retrieved",
                    data: breakdown
                });
            }
            catch (error) {
                const status = error.status || 500;
                return res.status(status).json({
                    success: false,
                    message: error.message || "Failed to load properties breakdown",
                    error: error.message
                });
            }
        });
    }
}
exports.DashboardController = DashboardController;
