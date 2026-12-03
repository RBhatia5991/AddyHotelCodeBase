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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BookingController = void 0;
const data_source_1 = require("../data-source");
const Booking_1 = require("../entities/Booking");
const Room_1 = require("../entities/Room");
const User_1 = require("../entities/User");
const GuestInfo_1 = require("../entities/GuestInfo");
const RazorpayService_1 = require("../services/RazorpayService");
const RoomStatusService_1 = require("../services/RoomStatusService");
const GuestHouseController_1 = require("./GuestHouseController");
const authMiddleware_1 = require("../middlewares/authMiddleware");
class BookingController {
    /**
     * Helper to generate a standardized unique booking reference number.
     * Format: BKG-YYYYMMDD-XXXX (e.g. BKG-20261029-4821)
     */
    static generateBookingReference() {
        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
        const randStr = Math.floor(1000 + Math.random() * 9000);
        return `BKG-${dateStr}-${randStr}`;
    }
    /**
     * Helper to find or create/update the User entity for the lead guest.
     */
    static resolveLeadGuestUser(authenticatedUserId, leadGuest) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            const userRepository = data_source_1.AppDataSource.getRepository(User_1.User);
            let user = null;
            // 1. Authenticated user takes precedence
            if (authenticatedUserId) {
                user = yield userRepository.findOneBy({ id: authenticatedUserId });
                if (user && leadGuest) {
                    if (leadGuest.idType)
                        user.idType = leadGuest.idType;
                    if (leadGuest.idNumber)
                        user.idNumber = leadGuest.idNumber;
                    if (leadGuest.phone && !user.phone)
                        user.phone = leadGuest.phone;
                    yield userRepository.save(user);
                }
            }
            // 2. If no user from session, lookup or create from leadGuest
            if (!user && leadGuest) {
                const email = leadGuest.email ? leadGuest.email.trim().toLowerCase() : undefined;
                const phone = leadGuest.phone ? leadGuest.phone.trim() : undefined;
                if (email) {
                    user = yield userRepository.findOneBy({ email });
                }
                if (!user && phone) {
                    user = yield userRepository.findOneBy({ phone });
                }
                // Parse full name into firstName / lastName
                let firstName = ((_a = leadGuest.firstName) === null || _a === void 0 ? void 0 : _a.trim()) || "";
                let lastName = ((_b = leadGuest.lastName) === null || _b === void 0 ? void 0 : _b.trim()) || "";
                if (leadGuest.fullName && (!firstName || !lastName)) {
                    const parts = leadGuest.fullName.trim().split(" ");
                    firstName = parts[0] || "Guest";
                    lastName = parts.slice(1).join(" ") || "-";
                }
                if (user) {
                    // Update lead guest identification
                    if (leadGuest.idType)
                        user.idType = leadGuest.idType;
                    if (leadGuest.idNumber)
                        user.idNumber = leadGuest.idNumber;
                    if (firstName)
                        user.firstName = firstName;
                    if (lastName)
                        user.lastName = lastName;
                    if (phone && !user.phone)
                        user.phone = phone;
                    yield userRepository.save(user);
                }
                else {
                    // Create new user for lead guest
                    user = userRepository.create({
                        firstName: firstName || "Guest",
                        lastName: lastName || "-",
                        email: email || `guest-${Date.now()}@addyhotel.com`,
                        phone: phone || `+91-${Date.now().toString().slice(-10)}`,
                        idType: leadGuest.idType,
                        idNumber: leadGuest.idNumber,
                        role: "guest"
                    });
                    yield userRepository.save(user);
                }
            }
            if (!user) {
                throw new Error("Unable to resolve or create user for lead guest. Please provide lead guest details.");
            }
            return user;
        });
    }
    /**
     * POST /api/bookings
     * Create and record a booking directly with lead guest info and additional guests.
     * - Saves lead guest details in user entity
     * - Generates booking reference number
     * - Maps user to booking
     * - Saves additional guests in guests_info table mapped to user and booking
     */
    static createBooking(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e;
            try {
                const { roomId, category, guestHouseId, propertyId, checkInDate, checkOutDate, guests, totalAmount, leadGuest, additionalGuests, paymentStatus = "paid" } = req.body;
                const targetGhId = guestHouseId ? Number(guestHouseId) : (propertyId ? Number(propertyId) : undefined);
                if ((!roomId && !category) || !checkInDate || !checkOutDate) {
                    return res.status(400).json({
                        success: false,
                        message: "Missing required fields: roomId or category, checkInDate, checkOutDate are required."
                    });
                }
                // 1. Resolve room
                const roomRepository = data_source_1.AppDataSource.getRepository(Room_1.Room);
                let room = null;
                let targetRoomId = Number(roomId);
                if (isNaN(targetRoomId) || !targetRoomId) {
                    const catSearch = String(category || roomId).toLowerCase();
                    const qb = roomRepository.createQueryBuilder("room")
                        .leftJoinAndSelect("room.category", "category")
                        .leftJoinAndSelect("room.guestHouse", "guestHouse")
                        .andWhere("room.status NOT IN ('maintenance', 'blocked')");
                    if (catSearch === 'hall') {
                        qb.andWhere("(LOWER(category.name) = 'hall' OR LOWER(room.room_category) LIKE '%hall%' OR LOWER(room.room_category) LIKE '%dorm%' OR room.capacity >= 8)");
                    }
                    else if (catSearch === 'ac') {
                        qb.andWhere("(LOWER(category.name) = 'ac' OR room.has_ac = 1)")
                            .andWhere("(LOWER(category.name) != 'hall' AND LOWER(room.room_category) NOT LIKE '%dorm%' AND (room.capacity IS NULL OR room.capacity < 8))");
                    }
                    else {
                        qb.andWhere("(LOWER(category.name) = 'non-ac' OR room.has_ac = 0)")
                            .andWhere("(LOWER(category.name) != 'hall' AND LOWER(room.room_category) NOT LIKE '%dorm%' AND (room.capacity IS NULL OR room.capacity < 8))");
                    }
                    if (targetGhId) {
                        qb.andWhere("room.guest_house_id = :ghId", { ghId: targetGhId });
                    }
                    const candidateRooms = yield qb.getMany();
                    for (const candidate of candidateRooms) {
                        if (candidate.guestHouse && candidate.guestHouse.status !== 'Active')
                            continue;
                        const conflict = yield RoomStatusService_1.RoomStatusService.getConflictingBooking(candidate.id, checkInDate, checkOutDate);
                        if (!conflict) {
                            room = candidate;
                            break;
                        }
                    }
                    if (!room && candidateRooms.length > 0) {
                        // Fallback to first candidate room
                        room = candidateRooms[0];
                    }
                }
                else {
                    room = yield roomRepository.findOne({
                        where: { id: targetRoomId },
                        relations: { category: true, guestHouse: true }
                    });
                }
                if (!room) {
                    return res.status(404).json({
                        success: false,
                        message: `No available room found for ${roomId || category}.`
                    });
                }
                // Check if property is Active (block bookings if Inactive or Under Maintenance)
                if (room.guestHouse && room.guestHouse.status !== 'Active') {
                    return res.status(422).json({
                        success: false,
                        message: `Property "${room.guestHouse.hotel_name}" is currently ${room.guestHouse.status.toLowerCase()} and cannot accept new reservations.`
                    });
                }
                if (room.status === 'maintenance' || room.status === 'cleaning' || room.status === 'blocked') {
                    return res.status(400).json({
                        success: false,
                        message: `Room #${room.roomNumber} is currently unavailable (${room.status}).`
                    });
                }
                // Check if room is already booked for the requested date range
                const conflict = yield RoomStatusService_1.RoomStatusService.getConflictingBooking(room.id, checkInDate, checkOutDate);
                if (conflict) {
                    return res.status(400).json({
                        success: false,
                        message: `Room #${room.roomNumber} is already booked from ${conflict.checkInDate} to ${conflict.checkOutDate}.`
                    });
                }
                // 2. Resolve / update user for lead guest (Registration/Login required)
                // @ts-ignore
                const authenticatedUserId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
                if (!authenticatedUserId) {
                    return res.status(401).json({
                        success: false,
                        message: "Authentication required. Please create an account or sign in to complete your reservation."
                    });
                }
                const user = yield BookingController.resolveLeadGuestUser(authenticatedUserId, leadGuest);
                // 3. Generate unique booking reference number
                const bookingReference = BookingController.generateBookingReference();
                // 4. Calculate total guests
                const totalGuestsCount = guests || (1 + (Array.isArray(additionalGuests) ? additionalGuests.length : 0));
                // 5. Payment status decision:
                // The create-booking API ALWAYS saves paymentStatus as 'pending' (ignoring any client payment_status).
                // Status can only change to 'paid' through the payment confirmation endpoint (PATCH /api/bookings/:id/payment).
                const finalPaymentStatus = "pending";
                // 6. Create and save Booking
                const bookingRepository = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
                const booking = bookingRepository.create({
                    bookingReference,
                    user,
                    room,
                    checkInDate,
                    checkOutDate,
                    guests: totalGuestsCount,
                    totalAmount: Number(totalAmount) || (((_b = room.category) === null || _b === void 0 ? void 0 : _b.baseRate) || 0),
                    paymentStatus: finalPaymentStatus
                });
                yield bookingRepository.save(booking);
                // 6. Save additional guests to guests_info table mapped to user and booking
                const guestInfoRepository = data_source_1.AppDataSource.getRepository(GuestInfo_1.GuestInfo);
                const savedGuests = [];
                if (Array.isArray(additionalGuests) && additionalGuests.length > 0) {
                    for (const g of additionalGuests) {
                        if (!g.fullName || !g.fullName.trim())
                            continue;
                        const newGuest = guestInfoRepository.create({
                            fullName: g.fullName.trim(),
                            phone: ((_c = g.phone) === null || _c === void 0 ? void 0 : _c.trim()) || undefined,
                            email: ((_d = g.email) === null || _d === void 0 ? void 0 : _d.trim()) || undefined,
                            idType: ((_e = g.idType) === null || _e === void 0 ? void 0 : _e.trim()) || "Aadhaar Card",
                            idNumber: (g.idNumber || "").trim(),
                            user: user,
                            booking: booking
                        });
                        const saved = yield guestInfoRepository.save(newGuest);
                        savedGuests.push(saved);
                    }
                }
                // 7. Synchronize room status (sets to 'booked' if reservation covers today)
                yield RoomStatusService_1.RoomStatusService.syncAllRoomStatuses();
                // 8. Sanitize response (exclude otp secrets)
                const { otpSecret, otpExpiry } = user, sanitizedUser = __rest(user, ["otpSecret", "otpExpiry"]);
                res.status(201).json({
                    success: true,
                    message: "Booking successfully confirmed and recorded.",
                    data: Object.assign(Object.assign({}, booking), { user: sanitizedUser, additionalGuests: savedGuests })
                });
            }
            catch (error) {
                console.error("Error creating booking:", error);
                res.status(500).json({
                    success: false,
                    message: "Error creating booking",
                    error: error.message
                });
            }
        });
    }
    /**
     * POST /api/bookings/initiate
     * Initiates booking with Razorpay and stores lead guest info & guest info mappings.
     */
    static initiateBooking(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d;
            try {
                const { roomId, category, guestHouseId, propertyId, checkInDate, checkOutDate, guests, totalAmount, leadGuest, additionalGuests } = req.body;
                const targetGhId = guestHouseId ? Number(guestHouseId) : (propertyId ? Number(propertyId) : undefined);
                const roomRepository = data_source_1.AppDataSource.getRepository(Room_1.Room);
                const bookingRepository = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
                const guestInfoRepository = data_source_1.AppDataSource.getRepository(GuestInfo_1.GuestInfo);
                let room = null;
                let targetRoomId = Number(roomId);
                if (isNaN(targetRoomId) || !targetRoomId) {
                    const catSearch = String(category || roomId).toLowerCase();
                    const qb = roomRepository.createQueryBuilder("room")
                        .leftJoinAndSelect("room.category", "category")
                        .leftJoinAndSelect("room.guestHouse", "guestHouse")
                        .andWhere("room.status NOT IN ('maintenance', 'blocked')");
                    if (catSearch === 'hall') {
                        qb.andWhere("(LOWER(category.name) = 'hall' OR LOWER(room.room_category) LIKE '%hall%' OR LOWER(room.room_category) LIKE '%dorm%' OR room.capacity >= 8)");
                    }
                    else if (catSearch === 'ac') {
                        qb.andWhere("(LOWER(category.name) = 'ac' OR room.has_ac = 1)")
                            .andWhere("(LOWER(category.name) != 'hall' AND LOWER(room.room_category) NOT LIKE '%dorm%' AND (room.capacity IS NULL OR room.capacity < 8))");
                    }
                    else {
                        qb.andWhere("(LOWER(category.name) = 'non-ac' OR room.has_ac = 0)")
                            .andWhere("(LOWER(category.name) != 'hall' AND LOWER(room.room_category) NOT LIKE '%dorm%' AND (room.capacity IS NULL OR room.capacity < 8))");
                    }
                    if (targetGhId) {
                        qb.andWhere("room.guest_house_id = :ghId", { ghId: targetGhId });
                    }
                    const candidateRooms = yield qb.getMany();
                    for (const candidate of candidateRooms) {
                        if (candidate.guestHouse && candidate.guestHouse.status !== 'Active')
                            continue;
                        const conflict = yield RoomStatusService_1.RoomStatusService.getConflictingBooking(candidate.id, checkInDate, checkOutDate);
                        if (!conflict) {
                            room = candidate;
                            break;
                        }
                    }
                    if (!room && candidateRooms.length > 0) {
                        room = candidateRooms[0];
                    }
                }
                else {
                    room = yield roomRepository.findOne({
                        where: { id: targetRoomId },
                        relations: { category: true, guestHouse: true }
                    });
                }
                if (!room) {
                    return res.status(404).json({
                        success: false,
                        message: `No available room found for ${roomId || category}.`
                    });
                }
                if (room.guestHouse && room.guestHouse.status !== 'Active') {
                    return res.status(422).json({
                        success: false,
                        message: `Property "${room.guestHouse.hotel_name}" is currently ${room.guestHouse.status.toLowerCase()} and cannot accept new reservations.`
                    });
                }
                if (room.status === 'maintenance' || room.status === 'cleaning' || room.status === 'blocked') {
                    return res.status(400).json({
                        success: false,
                        message: `Room #${room.roomNumber} is currently unavailable (${room.status}).`
                    });
                }
                // Check if room has conflicting booking for the selected date range
                const conflict = yield RoomStatusService_1.RoomStatusService.getConflictingBooking(room.id, checkInDate, checkOutDate);
                if (conflict) {
                    return res.status(400).json({
                        success: false,
                        message: `Room #${room.roomNumber} is already booked from ${conflict.checkInDate} to ${conflict.checkOutDate}.`
                    });
                }
                // @ts-ignore
                const authenticatedUserId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
                if (!authenticatedUserId) {
                    return res.status(401).json({
                        success: false,
                        message: "Authentication required. Please create an account or sign in to complete your reservation."
                    });
                }
                const user = yield BookingController.resolveLeadGuestUser(authenticatedUserId, leadGuest);
                // Generate Booking Reference
                const bookingReference = BookingController.generateBookingReference();
                // Create Razorpay Order
                const order = yield RazorpayService_1.RazorpayService.createOrder(totalAmount, bookingReference);
                const totalGuestsCount = guests || (1 + (Array.isArray(additionalGuests) ? additionalGuests.length : 0));
                const booking = bookingRepository.create({
                    bookingReference,
                    user,
                    room,
                    checkInDate,
                    checkOutDate,
                    guests: totalGuestsCount,
                    totalAmount,
                    paymentStatus: "pending",
                    razorpayOrderId: order.id
                });
                yield bookingRepository.save(booking);
                // Save additional guests mapped to user and booking
                const savedGuests = [];
                if (Array.isArray(additionalGuests) && additionalGuests.length > 0) {
                    for (const g of additionalGuests) {
                        if (!g.fullName || !g.fullName.trim())
                            continue;
                        const newGuest = guestInfoRepository.create({
                            fullName: g.fullName.trim(),
                            phone: ((_b = g.phone) === null || _b === void 0 ? void 0 : _b.trim()) || undefined,
                            email: ((_c = g.email) === null || _c === void 0 ? void 0 : _c.trim()) || undefined,
                            idType: ((_d = g.idType) === null || _d === void 0 ? void 0 : _d.trim()) || "Aadhaar Card",
                            idNumber: (g.idNumber || "").trim(),
                            user: user,
                            booking: booking
                        });
                        const saved = yield guestInfoRepository.save(newGuest);
                        savedGuests.push(saved);
                    }
                }
                // Synchronize room status in database
                yield RoomStatusService_1.RoomStatusService.syncAllRoomStatuses();
                const { otpSecret, otpExpiry } = user, sanitizedUser = __rest(user, ["otpSecret", "otpExpiry"]);
                res.status(201).json({
                    success: true,
                    booking: Object.assign(Object.assign({}, booking), { user: sanitizedUser, additionalGuests: savedGuests }),
                    order
                });
            }
            catch (error) {
                console.error("Error initiating booking:", error);
                res.status(500).json({
                    success: false,
                    message: "Error initiating booking",
                    error: error.message
                });
            }
        });
    }
    /**
     * GET /api/bookings
     * ONLY ADMIN CAN SEE ALL BOOKING DETAILS.
     * Includes user details (with lead guest ID info) and all accompanying guests from guests_info.
     */
    static getAllBookings(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            try {
                // @ts-ignore
                const currentUser = req.user;
                if (!currentUser || !['admin', 'super_admin', 'sub_admin'].includes(currentUser.role)) {
                    return res.status(403).json({
                        success: false,
                        message: "Forbidden: Only administrators and authorized staff can view bookings."
                    });
                }
                const allowedPropIds = (0, authMiddleware_1.resolveAllowedPropertyIds)(req);
                const bookingRepository = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
                let qb = bookingRepository.createQueryBuilder("b")
                    .leftJoinAndSelect("b.user", "user")
                    .leftJoinAndSelect("b.room", "room")
                    .leftJoinAndSelect("room.category", "category")
                    .leftJoinAndSelect("room.guestHouse", "guestHouse")
                    .leftJoinAndSelect("b.guestHouse", "bGuestHouse")
                    .leftJoinAndSelect("b.additionalGuests", "additionalGuests");
                // 1. Property filtering
                if (allowedPropIds !== null) {
                    if (allowedPropIds.length === 0) {
                        qb = qb.where("1 = 0");
                    }
                    else {
                        qb = qb.where("(b.guest_house_id IN (:...propIds) OR room.guest_house_id IN (:...propIds))", { propIds: allowedPropIds });
                    }
                }
                // 2. Date range filtering (check-in date)
                const from = req.query.from;
                const to = req.query.to;
                if (from && /^\d{4}-\d{2}-\d{2}$/.test(from)) {
                    qb = qb.andWhere("b.checkInDate >= :from", { from });
                }
                if (to && /^\d{4}-\d{2}-\d{2}$/.test(to)) {
                    qb = qb.andWhere("b.checkInDate <= :to", { to });
                }
                // 3. Payment Status filter
                const paymentStatus = req.query.paymentStatus;
                if (paymentStatus && paymentStatus !== "all") {
                    qb = qb.andWhere("LOWER(b.paymentStatus) = :paymentStatus", { paymentStatus: paymentStatus.toLowerCase() });
                }
                // 4. Booking Status filter
                const bookingStatus = req.query.bookingStatus;
                if (bookingStatus && bookingStatus !== "all") {
                    qb = qb.andWhere("LOWER(b.bookingStatus) = :bookingStatus", { bookingStatus: bookingStatus.toLowerCase() });
                }
                // 5. Search keyword
                const search = (_a = req.query.search) === null || _a === void 0 ? void 0 : _a.trim();
                if (search) {
                    qb = qb.andWhere("(b.bookingReference LIKE :search OR user.firstName LIKE :search OR user.lastName LIKE :search OR user.email LIKE :search OR user.phone LIKE :search OR room.roomNumber LIKE :search)", { search: `%${search}%` });
                }
                // 6. Sorting
                const sortBy = req.query.sortBy || "createdAt";
                const sortOrder = ((_b = req.query.sortOrder) === null || _b === void 0 ? void 0 : _b.toUpperCase()) === "ASC" ? "ASC" : "DESC";
                if (sortBy === "checkInDate") {
                    qb = qb.orderBy("b.checkInDate", sortOrder);
                }
                else if (sortBy === "totalAmount") {
                    qb = qb.orderBy("b.totalAmount", sortOrder);
                }
                else if (sortBy === "bookingReference") {
                    qb = qb.orderBy("b.bookingReference", sortOrder);
                }
                else {
                    qb = qb.orderBy("b.createdAt", sortOrder);
                }
                // 7. Pagination
                const page = Math.max(1, Number(req.query.page) || 1);
                const size = Math.min(100, Math.max(1, Number(req.query.size) || 10));
                const skip = (page - 1) * size;
                const total = yield qb.getCount();
                const bookings = yield qb.skip(skip).take(size).getMany();
                // Strip sensitive credentials from users & format property name
                const sanitizedBookings = bookings.map(b => {
                    var _a, _b, _c, _d;
                    const propertyName = ((_a = b.guestHouse) === null || _a === void 0 ? void 0 : _a.hotel_name) || ((_c = (_b = b.room) === null || _b === void 0 ? void 0 : _b.guestHouse) === null || _c === void 0 ? void 0 : _c.hotel_name) || "Guest House";
                    const propertyId = b.guest_house_id || ((_d = b.room) === null || _d === void 0 ? void 0 : _d.guest_house_id);
                    if (b.user) {
                        const _e = b.user, { otpSecret, otpExpiry, password } = _e, safeUser = __rest(_e, ["otpSecret", "otpExpiry", "password"]);
                        return Object.assign(Object.assign({}, b), { propertyName, propertyId: propertyId ? `prop-${propertyId}` : undefined, dbPropertyId: propertyId, user: safeUser });
                    }
                    return Object.assign(Object.assign({}, b), { propertyName, propertyId: propertyId ? `prop-${propertyId}` : undefined, dbPropertyId: propertyId });
                });
                return res.json({
                    success: true,
                    count: sanitizedBookings.length,
                    total,
                    page,
                    size,
                    totalPages: Math.ceil(total / size) || 1,
                    data: sanitizedBookings
                });
            }
            catch (error) {
                console.error("Error fetching all bookings for admin:", error);
                const status = error.status || 500;
                return res.status(status).json({
                    success: false,
                    message: error.message || "Error fetching bookings",
                    error: error.message
                });
            }
        });
    }
    /**
     * GET /api/bookings/export
     * Exports filtered bookings as standard CSV file format.
     */
    static exportBookings(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                // @ts-ignore
                const currentUser = req.user;
                if (!currentUser || !['admin', 'super_admin', 'sub_admin'].includes(currentUser.role)) {
                    return res.status(403).json({
                        success: false,
                        message: "Forbidden: Only administrators and staff can export bookings."
                    });
                }
                const allowedPropIds = (0, authMiddleware_1.resolveAllowedPropertyIds)(req);
                const bookingRepository = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
                let qb = bookingRepository.createQueryBuilder("b")
                    .leftJoinAndSelect("b.user", "user")
                    .leftJoinAndSelect("b.room", "room")
                    .leftJoinAndSelect("room.category", "category")
                    .leftJoinAndSelect("room.guestHouse", "guestHouse")
                    .leftJoinAndSelect("b.guestHouse", "bGuestHouse");
                if (allowedPropIds !== null) {
                    if (allowedPropIds.length === 0) {
                        qb = qb.where("1 = 0");
                    }
                    else {
                        qb = qb.where("(b.guest_house_id IN (:...propIds) OR room.guest_house_id IN (:...propIds))", { propIds: allowedPropIds });
                    }
                }
                const from = req.query.from;
                const to = req.query.to;
                if (from && /^\d{4}-\d{2}-\d{2}$/.test(from))
                    qb = qb.andWhere("b.checkInDate >= :from", { from });
                if (to && /^\d{4}-\d{2}-\d{2}$/.test(to))
                    qb = qb.andWhere("b.checkInDate <= :to", { to });
                const paymentStatus = req.query.paymentStatus;
                if (paymentStatus && paymentStatus !== "all") {
                    qb = qb.andWhere("LOWER(b.paymentStatus) = :paymentStatus", { paymentStatus: paymentStatus.toLowerCase() });
                }
                const bookingStatus = req.query.bookingStatus;
                if (bookingStatus && bookingStatus !== "all") {
                    qb = qb.andWhere("LOWER(b.bookingStatus) = :bookingStatus", { bookingStatus: bookingStatus.toLowerCase() });
                }
                const search = (_a = req.query.search) === null || _a === void 0 ? void 0 : _a.trim();
                if (search) {
                    qb = qb.andWhere("(b.bookingReference LIKE :search OR user.firstName LIKE :search OR user.lastName LIKE :search OR user.email LIKE :search OR user.phone LIKE :search OR room.roomNumber LIKE :search)", { search: `%${search}%` });
                }
                qb = qb.orderBy("b.checkInDate", "DESC");
                const bookings = yield qb.getMany();
                // Format CSV rows
                const headers = [
                    "Booking Reference",
                    "Guest Name",
                    "Phone",
                    "Email",
                    "Property",
                    "Room No",
                    "Category",
                    "Check-In Date",
                    "Check-Out Date",
                    "Guests",
                    "Total Amount (INR)",
                    "Payment Status",
                    "Booking Status",
                    "Booking Date"
                ];
                const escapeCSV = (val) => {
                    if (val === null || val === undefined)
                        return '""';
                    const str = String(val).replace(/"/g, '""');
                    return `"${str}"`;
                };
                const rows = bookings.map(b => {
                    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
                    const guestName = b.user ? `${b.user.firstName || ''} ${b.user.lastName || ''}`.trim() : "Guest";
                    const propName = ((_a = b.guestHouse) === null || _a === void 0 ? void 0 : _a.hotel_name) || ((_c = (_b = b.room) === null || _b === void 0 ? void 0 : _b.guestHouse) === null || _c === void 0 ? void 0 : _c.hotel_name) || "Guest House";
                    const catName = ((_d = b.room) === null || _d === void 0 ? void 0 : _d.room_category) || ((_f = (_e = b.room) === null || _e === void 0 ? void 0 : _e.category) === null || _f === void 0 ? void 0 : _f.name) || "Standard";
                    return [
                        escapeCSV(b.bookingReference),
                        escapeCSV(guestName),
                        escapeCSV(((_g = b.user) === null || _g === void 0 ? void 0 : _g.phone) || ""),
                        escapeCSV(((_h = b.user) === null || _h === void 0 ? void 0 : _h.email) || ""),
                        escapeCSV(propName),
                        escapeCSV(((_j = b.room) === null || _j === void 0 ? void 0 : _j.roomNumber) || "-"),
                        escapeCSV(catName),
                        escapeCSV(b.checkInDate),
                        escapeCSV(b.checkOutDate),
                        escapeCSV(b.guests || 1),
                        escapeCSV(Number(b.totalAmount) || 0),
                        escapeCSV((b.paymentStatus || "pending").toUpperCase()),
                        escapeCSV((b.bookingStatus || "confirmed").toUpperCase()),
                        escapeCSV(b.createdAt ? new Date(b.createdAt).toISOString().slice(0, 10) : "")
                    ].join(",");
                });
                const csvContent = [headers.join(","), ...rows].join("\r\n");
                const filename = `bookings_export_${new Date().toISOString().slice(0, 10)}.csv`;
                res.setHeader("Content-Type", "text/csv; charset=utf-8");
                res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
                return res.status(200).send(csvContent);
            }
            catch (error) {
                console.error("Error exporting bookings:", error);
                const status = error.status || 500;
                return res.status(status).json({
                    success: false,
                    message: error.message || "Failed to export bookings",
                    error: error.message
                });
            }
        });
    }
    /**
     * GET /api/bookings/my-bookings
     * Non-admin guests can only view their own booking history with their accompanying guests.
     */
    static getMyBookings(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                // @ts-ignore
                const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
                if (!userId) {
                    return res.status(401).json({ success: false, message: "Unauthorized" });
                }
                const bookingRepository = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
                const bookings = yield bookingRepository.find({
                    where: { user: { id: userId } },
                    relations: {
                        user: true,
                        room: {
                            category: true,
                            guestHouse: true
                        },
                        guestHouse: true,
                        additionalGuests: true
                    },
                    order: { createdAt: "DESC" }
                });
                const sanitizedBookings = bookings.map(b => {
                    if (b.user) {
                        const _a = b.user, { otpSecret, otpExpiry, password } = _a, safeUser = __rest(_a, ["otpSecret", "otpExpiry", "password"]);
                        return Object.assign(Object.assign({}, b), { user: safeUser });
                    }
                    return b;
                });
                res.json({
                    success: true,
                    count: sanitizedBookings.length,
                    data: sanitizedBookings
                });
            }
            catch (error) {
                console.error("Error fetching user bookings:", error);
                res.status(500).json({
                    success: false,
                    message: "Error fetching bookings",
                    error: error.message
                });
            }
        });
    }
    /**
     * PATCH /api/bookings/:id/cancel
     * Allows a guest to cancel their own upcoming booking, or an administrator to cancel.
     */
    static cancelBooking(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c;
            try {
                const { id } = req.params;
                // @ts-ignore
                const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
                // @ts-ignore
                const userRole = (_b = req.user) === null || _b === void 0 ? void 0 : _b.role;
                const isAdmin = ['admin', 'super_admin', 'sub_admin'].includes(userRole);
                const bookingRepository = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
                const booking = yield bookingRepository.findOne({
                    where: { id: Number(id) },
                    relations: { user: true, room: true }
                });
                if (!booking) {
                    return res.status(404).json({ success: false, message: "Booking not found." });
                }
                if (!isAdmin && ((_c = booking.user) === null || _c === void 0 ? void 0 : _c.id) !== userId) {
                    return res.status(403).json({ success: false, message: "You do not have permission to cancel this reservation." });
                }
                if (booking.bookingStatus === 'cancelled') {
                    return res.status(400).json({ success: false, message: "This booking is already cancelled." });
                }
                booking.bookingStatus = 'cancelled';
                booking.paymentStatus = 'cancelled';
                yield bookingRepository.save(booking);
                return res.json({
                    success: true,
                    message: "Booking has been cancelled successfully.",
                    data: booking
                });
            }
            catch (error) {
                console.error("Error cancelling booking:", error);
                return res.status(500).json({
                    success: false,
                    message: "Error cancelling booking",
                    error: error.message
                });
            }
        });
    }
    /**
     * GET /api/bookings/:id
     * Admin can view any booking details; regular guests can only view their own.
     */
    static getBookingById(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const { id } = req.params;
                // @ts-ignore
                const currentUser = req.user;
                const bookingRepository = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
                const booking = yield bookingRepository.findOne({
                    where: { id: Number(id) },
                    relations: {
                        user: true,
                        room: {
                            category: true
                        },
                        additionalGuests: true
                    }
                });
                if (!booking) {
                    return res.status(404).json({
                        success: false,
                        message: `Booking #${id} not found`
                    });
                }
                // Only admin OR the booking owner can view this booking
                if (currentUser.role !== 'admin' && ((_a = booking.user) === null || _a === void 0 ? void 0 : _a.id) !== currentUser.id) {
                    return res.status(403).json({
                        success: false,
                        message: "Forbidden: You do not have permission to view this booking."
                    });
                }
                if (booking.user) {
                    const _b = booking.user, { otpSecret, otpExpiry } = _b, safeUser = __rest(_b, ["otpSecret", "otpExpiry"]);
                    booking.user = safeUser;
                }
                res.json({
                    success: true,
                    data: booking
                });
            }
            catch (error) {
                console.error("Error fetching booking details:", error);
                res.status(500).json({
                    success: false,
                    message: "Error fetching booking details",
                    error: error.message
                });
            }
        });
    }
    /**
     * POST /api/bookings/verify-payment
     */
    static verifyPayment(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { bookingId, razorpayPaymentId, razorpaySignature } = req.body;
                const bookingRepository = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
                const booking = yield bookingRepository.findOneBy({ id: bookingId });
                if (!booking || !booking.razorpayOrderId) {
                    return res.status(404).json({ message: "Booking not found or invalid order" });
                }
                const isValid = RazorpayService_1.RazorpayService.verifySignature(booking.razorpayOrderId, razorpayPaymentId, razorpaySignature);
                if (!isValid) {
                    return res.status(400).json({ message: "Invalid payment signature" });
                }
                booking.paymentStatus = 'paid';
                booking.razorpayPaymentId = razorpayPaymentId;
                yield bookingRepository.save(booking);
                // Synchronize room status in database
                yield RoomStatusService_1.RoomStatusService.syncAllRoomStatuses();
                res.json({ message: "Payment verified successfully", booking });
            }
            catch (error) {
                res.status(500).json({ message: "Error verifying payment", error });
            }
        });
    }
    /**
     * PATCH /api/bookings/:id/payment
     * Admin marks a pending booking as PAID with confirmation, payment mode, and reference
     */
    static markPaymentDone(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
                const bookingId = Number(String(rawId || "").replace(/\D/g, ""));
                const { paymentMode = "Cash", referenceNumber, override = false } = req.body;
                if (!bookingId) {
                    return res.status(400).json({ success: false, message: "Valid Booking ID is required." });
                }
                const bookingRepo = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
                const booking = yield bookingRepo.findOne({
                    where: { id: bookingId },
                    relations: { user: true, room: true }
                });
                if (!booking) {
                    return res.status(404).json({ success: false, message: `Booking #${bookingId} not found.` });
                }
                if (booking.paymentStatus === "cancelled") {
                    return res.status(400).json({ success: false, message: "Cannot mark payment for a cancelled reservation." });
                }
                if (booking.paymentStatus === "paid" && !override) {
                    return res.status(400).json({
                        success: false,
                        message: `Booking #${booking.bookingReference} is already marked as Paid on ${booking.paid_at ? new Date(booking.paid_at).toLocaleString() : "record"}.`
                    });
                }
                const oldStatus = booking.paymentStatus;
                booking.paymentStatus = "paid";
                booking.paid_at = new Date();
                booking.payment_mode = String(paymentMode || "Cash");
                // @ts-ignore
                booking.payment_marked_by = ((_a = req.user) === null || _a === void 0 ? void 0 : _a.id) || 1;
                if (referenceNumber) {
                    booking.razorpayPaymentId = String(referenceNumber).trim();
                }
                yield bookingRepo.save(booking);
                // Audit log
                yield (0, GuestHouseController_1.logAudit)("booking", booking.id, "PAYMENT_DONE", { paymentStatus: oldStatus }, {
                    paymentStatus: "paid",
                    paid_at: booking.paid_at,
                    payment_mode: booking.payment_mode,
                    payment_marked_by: booking.payment_marked_by
                }, "Admin");
                res.json({
                    success: true,
                    message: `Booking #${booking.bookingReference} payment marked as PAID via ${booking.payment_mode}.`,
                    data: {
                        id: booking.id,
                        bookingReference: booking.bookingReference,
                        paymentStatus: "paid",
                        paid_at: booking.paid_at,
                        payment_mode: booking.payment_mode,
                        payment_marked_by: booking.payment_marked_by
                    }
                });
            }
            catch (error) {
                console.error("Error marking payment done:", error);
                res.status(500).json({ success: false, message: "Failed to mark payment as done", error: error.message });
            }
        });
    }
    /**
     * PATCH /api/bookings/:id/payment-status
     * Admin updates payment status with super admin override check
     */
    static updatePaymentStatus(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
                const bookingId = Number(String(rawId || "").replace(/\D/g, ""));
                const { paymentStatus, paymentMode = "Cash", override = false } = req.body;
                if (!bookingId || !paymentStatus) {
                    return res.status(400).json({ success: false, message: "Booking ID and paymentStatus are required." });
                }
                if (!['paid', 'pending', 'cancelled', 'refunded'].includes(paymentStatus)) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid paymentStatus. Value must be 'paid', 'pending', 'cancelled', or 'refunded'."
                    });
                }
                const bookingRepository = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
                const booking = yield bookingRepository.findOne({
                    where: { id: bookingId },
                    relations: { room: true, user: true }
                });
                if (!booking) {
                    return res.status(404).json({
                        success: false,
                        message: `Booking #${bookingId} not found.`
                    });
                }
                // Block reverting from Paid or Cancelled back to Pending without Super Admin override
                if ((booking.paymentStatus === "paid" || booking.paymentStatus === "cancelled") && paymentStatus === "pending" && !override) {
                    return res.status(400).json({
                        success: false,
                        message: `Cannot revert a ${booking.paymentStatus.toUpperCase()} booking back to Pending without Super Admin override.`
                    });
                }
                const oldStatus = booking.paymentStatus;
                booking.paymentStatus = paymentStatus;
                if (paymentStatus === 'paid') {
                    booking.paid_at = new Date();
                    booking.payment_mode = String(paymentMode || "Cash");
                    // @ts-ignore
                    booking.payment_marked_by = ((_a = req.user) === null || _a === void 0 ? void 0 : _a.id) || 1;
                }
                yield bookingRepository.save(booking);
                yield (0, GuestHouseController_1.logAudit)("booking", booking.id, "PAYMENT_STATUS_UPDATE", { paymentStatus: oldStatus }, {
                    paymentStatus,
                    paid_at: booking.paid_at,
                    payment_mode: booking.payment_mode
                }, "Admin");
                // Synchronize room status in database
                yield RoomStatusService_1.RoomStatusService.syncAllRoomStatuses();
                res.json({
                    success: true,
                    message: `Booking #${booking.bookingReference} payment status updated to '${paymentStatus}'.`,
                    data: booking
                });
            }
            catch (error) {
                console.error("Error updating booking payment status:", error);
                res.status(500).json({
                    success: false,
                    message: "Error updating payment status",
                    error: error.message
                });
            }
        });
    }
}
exports.BookingController = BookingController;
