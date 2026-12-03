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
exports.GuestHouseController = exports.isValidPincode = exports.isValidPhone = exports.isValidEmail = exports.logAudit = void 0;
const typeorm_1 = require("typeorm");
const data_source_1 = require("../data-source");
const GuestHouseDetails_1 = require("../entities/GuestHouseDetails");
const Room_1 = require("../entities/Room");
const Booking_1 = require("../entities/Booking");
const AuditLog_1 = require("../entities/AuditLog");
const RoomStatusService_1 = require("../services/RoomStatusService");
// Helper for audit logging
function logAudit(entity_1, entityId_1, action_1, oldValue_1, newValue_1) {
    return __awaiter(this, arguments, void 0, function* (entity, entityId, action, oldValue, newValue, changedBy = "Admin") {
        try {
            const auditRepo = data_source_1.AppDataSource.getRepository(AuditLog_1.AuditLog);
            yield auditRepo.save({
                entity,
                entity_id: String(entityId),
                action,
                old_value: oldValue ? JSON.stringify(oldValue) : undefined,
                new_value: newValue ? JSON.stringify(newValue) : undefined,
                changed_by: changedBy
            });
        }
        catch (err) {
            console.warn("Audit logging notice:", err);
        }
    });
}
exports.logAudit = logAudit;
// Validation helpers
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}
exports.isValidEmail = isValidEmail;
function isValidPhone(phone) {
    const cleaned = String(phone).replace(/[\s\-\+]/g, "");
    return cleaned.length >= 10 && cleaned.length <= 13;
}
exports.isValidPhone = isValidPhone;
function isValidPincode(pincode) {
    return /^\d{6}$/.test(String(pincode).trim());
}
exports.isValidPincode = isValidPincode;
class GuestHouseController {
    /**
     * GET /api/guest-houses
     * List properties with search, status filter, and pagination
     */
    static getGuestHouses(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { search, status, page = 1, limit = 20 } = req.query;
                const pageNum = Math.max(1, Number(page) || 1);
                const limitNum = Math.max(1, Math.min(100, Number(limit) || 20));
                const skip = (pageNum - 1) * limitNum;
                const ghRepo = data_source_1.AppDataSource.getRepository(GuestHouseDetails_1.GuestHouseDetails);
                const qb = ghRepo.createQueryBuilder("gh")
                    .leftJoinAndSelect("gh.rooms", "room")
                    .orderBy("gh.id", "ASC");
                if (search) {
                    const q = `%${String(search).toLowerCase().trim()}%`;
                    qb.andWhere("(LOWER(gh.hotel_name) LIKE :q OR LOWER(gh.city) LIKE :q OR LOWER(gh.address_line) LIKE :q)", { q });
                }
                if (status && String(status).toLowerCase() !== "all") {
                    const normStatus = String(status).trim();
                    qb.andWhere("LOWER(gh.status) = LOWER(:status)", { status: normStatus });
                }
                const [properties, total] = yield qb.skip(skip).take(limitNum).getManyAndCount();
                // Enrich each property with room statistics
                const enriched = properties.map(gh => {
                    const rooms = gh.rooms || [];
                    const availableRooms = rooms.filter(r => (r.room_status || r.status || "").toLowerCase() === "available").length;
                    const occupiedRooms = rooms.filter(r => ["occupied", "booked"].includes((r.room_status || r.status || "").toLowerCase())).length;
                    const maintenanceRooms = rooms.filter(r => ["maintenance", "cleaning"].includes((r.room_status || r.status || "").toLowerCase())).length;
                    const blockedRooms = rooms.filter(r => (r.room_status || r.status || "").toLowerCase() === "blocked").length;
                    return {
                        id: `prop-${gh.id}`,
                        dbId: gh.id,
                        hotel_name: gh.hotel_name,
                        name: gh.hotel_name,
                        property_type: gh.property_type,
                        type: gh.property_type,
                        description: gh.description || "",
                        address_line: gh.address_line || "",
                        address: gh.address_line || "",
                        city: gh.city,
                        state: gh.state,
                        pincode: gh.pincode,
                        contact_phone: gh.contact_phone,
                        contactPhone: gh.contact_phone,
                        contact_email: gh.contact_email,
                        contactEmail: gh.contact_email,
                        check_in_time: gh.check_in_time,
                        checkInTime: gh.check_in_time,
                        check_out_time: gh.check_out_time,
                        checkOutTime: gh.check_out_time,
                        has_ac: Boolean(gh.has_ac),
                        has_parking: Boolean(gh.has_parking),
                        has_wifi: Boolean(gh.has_wifi),
                        has_breakfast: Boolean(gh.has_breakfast),
                        has_power_backup: Boolean(gh.has_power_backup),
                        has_geyser: Boolean(gh.has_geyser),
                        has_tv: Boolean(gh.has_tv),
                        has_lift: Boolean(gh.has_lift),
                        amenities: [
                            ...(gh.has_wifi ? ["WiFi"] : []),
                            ...(gh.has_parking ? ["Parking"] : []),
                            ...(gh.has_breakfast ? ["Breakfast"] : []),
                            ...(gh.has_power_backup ? ["Power Backup"] : []),
                            ...(gh.has_geyser ? ["Hot Water"] : []),
                            ...(gh.has_tv ? ["LED TV"] : []),
                            ...(gh.has_lift ? ["Elevator / Lift"] : []),
                            ...(() => {
                                try {
                                    return gh.other_amenities ? JSON.parse(gh.other_amenities) : [];
                                }
                                catch (_a) {
                                    return gh.other_amenities ? [gh.other_amenities] : [];
                                }
                            })()
                        ],
                        status: gh.status,
                        isActive: gh.status === "Active",
                        cover_image_url: gh.cover_image_url || "/images/guest_house/img_8480.jpg",
                        photoUrl: gh.cover_image_url || "/images/guest_house/img_8480.jpg",
                        totalRooms: rooms.length,
                        availableRooms,
                        occupiedRooms,
                        maintenanceRooms,
                        blockedRooms,
                        createdAt: gh.created_at ? new Date(gh.created_at).toISOString() : new Date().toISOString()
                    };
                });
                res.json({
                    success: true,
                    message: "Properties retrieved successfully",
                    count: enriched.length,
                    total,
                    page: pageNum,
                    totalPages: Math.ceil(total / limitNum) || 1,
                    data: enriched
                });
            }
            catch (error) {
                console.error("Error fetching guest houses:", error);
                res.status(500).json({ success: false, message: "Failed to fetch properties", error: error.message });
            }
        });
    }
    /**
     * GET /api/guest-houses/:id
     * Returns property details including amenities and rooms grouped by category
     */
    static getGuestHouseById(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d;
            try {
                const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
                const numericId = Number(String(rawId || "").replace(/\D/g, ""));
                if (!numericId) {
                    return res.status(400).json({ success: false, message: "Invalid property ID parameter." });
                }
                const ghRepo = data_source_1.AppDataSource.getRepository(GuestHouseDetails_1.GuestHouseDetails);
                const gh = yield ghRepo.findOne({
                    where: { id: numericId },
                    relations: { rooms: { category: true } }
                });
                if (!gh) {
                    return res.status(404).json({ success: false, message: `Guest house with ID #${numericId} not found.` });
                }
                const rooms = gh.rooms || [];
                // Group rooms by category
                const roomsGroupedByCategory = {};
                const categoryStats = {};
                for (const r of rooms) {
                    const catName = r.room_category || ((_a = r.category) === null || _a === void 0 ? void 0 : _a.name) || "Standard";
                    if (!roomsGroupedByCategory[catName]) {
                        roomsGroupedByCategory[catName] = [];
                    }
                    const formattedRoom = {
                        id: `r-${r.id}`,
                        dbId: r.id,
                        propertyId: `prop-${gh.id}`,
                        guest_house_id: gh.id,
                        roomNumber: r.roomNumber,
                        room_number: r.roomNumber,
                        roomType: catName,
                        room_category: catName,
                        capacity: r.capacity || ((_b = r.category) === null || _b === void 0 ? void 0 : _b.capacity) || 2,
                        pricePerNight: Number(r.price_per_night || ((_c = r.category) === null || _c === void 0 ? void 0 : _c.baseRate) || 1500),
                        price_per_night: Number(r.price_per_night || ((_d = r.category) === null || _d === void 0 ? void 0 : _d.baseRate) || 1500),
                        has_ac: Boolean(r.has_ac),
                        bed_type: r.bed_type || "Double Bed",
                        floor: r.floor || (r.roomNumber.startsWith("2") ? 2 : 1),
                        room_size: r.room_size,
                        status: (r.room_status || r.status || "Available").toLowerCase(),
                        room_status: r.room_status || "Available",
                        description: r.description
                    };
                    roomsGroupedByCategory[catName].push(formattedRoom);
                    // Update category stats
                    if (!categoryStats[catName]) {
                        categoryStats[catName] = { category: catName, count: 0, available: 0, occupied: 0, maintenance: 0, blocked: 0, avgRate: 0 };
                    }
                    categoryStats[catName].count++;
                    const st = (r.room_status || r.status || "").toLowerCase();
                    if (st === "available")
                        categoryStats[catName].available++;
                    else if (st === "occupied" || st === "booked")
                        categoryStats[catName].occupied++;
                    else if (st === "maintenance" || st === "cleaning")
                        categoryStats[catName].maintenance++;
                    else if (st === "blocked")
                        categoryStats[catName].blocked++;
                }
                const categoryStatsList = Object.values(categoryStats);
                res.json({
                    success: true,
                    message: "Property details retrieved successfully",
                    data: {
                        id: `prop-${gh.id}`,
                        dbId: gh.id,
                        hotel_name: gh.hotel_name,
                        name: gh.hotel_name,
                        property_type: gh.property_type,
                        type: gh.property_type,
                        description: gh.description || "",
                        address_line: gh.address_line || "",
                        address: gh.address_line || "",
                        city: gh.city,
                        state: gh.state,
                        pincode: gh.pincode,
                        contact_phone: gh.contact_phone,
                        contact_email: gh.contact_email,
                        check_in_time: gh.check_in_time,
                        check_out_time: gh.check_out_time,
                        has_ac: Boolean(gh.has_ac),
                        has_parking: Boolean(gh.has_parking),
                        has_wifi: Boolean(gh.has_wifi),
                        has_breakfast: Boolean(gh.has_breakfast),
                        has_power_backup: Boolean(gh.has_power_backup),
                        has_geyser: Boolean(gh.has_geyser),
                        has_tv: Boolean(gh.has_tv),
                        has_lift: Boolean(gh.has_lift),
                        other_amenities: gh.other_amenities,
                        status: gh.status,
                        isActive: gh.status === "Active",
                        cover_image_url: gh.cover_image_url || "/images/guest_house/img_8480.jpg",
                        photoUrl: gh.cover_image_url || "/images/guest_house/img_8480.jpg",
                        totalRooms: rooms.length,
                        rooms,
                        roomsGroupedByCategory,
                        categoryStats: categoryStatsList,
                        createdAt: gh.created_at,
                        updatedAt: gh.updated_at
                    }
                });
            }
            catch (error) {
                console.error("Error fetching guest house by ID:", error);
                res.status(500).json({ success: false, message: "Failed to fetch property details", error: error.message });
            }
        });
    }
    /**
     * POST /api/guest-houses
     * Create property with multiple rooms in a single atomic transaction
     */
    static createGuestHouse(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { hotel_name, property_type = "Guest House", description = "", address_line = "", city, state, pincode, contact_phone, contact_email, check_in_time = "12:00 PM", check_out_time = "11:00 AM", has_ac = false, has_parking = false, has_wifi = false, has_breakfast = false, has_power_backup = false, has_geyser = false, has_tv = false, has_lift = false, other_amenities = "[]", status = "Active", cover_image_url, rooms = [] } = req.body;
                // 1. Validation
                const errors = [];
                if (!hotel_name || !String(hotel_name).trim())
                    errors.push("Hotel / Guest House name is required.");
                if (!city || !String(city).trim())
                    errors.push("City is required.");
                if (!state || !String(state).trim())
                    errors.push("State is required.");
                if (!pincode || !isValidPincode(pincode))
                    errors.push("A valid 6-digit Pincode is required.");
                if (!contact_phone || !isValidPhone(contact_phone))
                    errors.push("A valid 10-digit Contact Phone is required.");
                if (!contact_email || !isValidEmail(contact_email))
                    errors.push("A valid Contact Email is required.");
                if (errors.length > 0) {
                    return res.status(400).json({ success: false, message: errors.join(" "), errors });
                }
                // 2. Uniqueness check: hotel_name per city
                const ghRepo = data_source_1.AppDataSource.getRepository(GuestHouseDetails_1.GuestHouseDetails);
                const existing = yield ghRepo.createQueryBuilder("gh")
                    .where("LOWER(gh.hotel_name) = LOWER(:name) AND LOWER(gh.city) = LOWER(:city)", {
                    name: String(hotel_name).trim(),
                    city: String(city).trim()
                })
                    .getOne();
                if (existing) {
                    return res.status(409).json({
                        success: false,
                        message: `A property with name "${hotel_name}" already exists in "${city}". Property names must be unique per city.`
                    });
                }
                // 3. Validate rooms list if provided
                if (Array.isArray(rooms) && rooms.length > 0) {
                    const roomNumbers = new Set();
                    for (const r of rooms) {
                        const rNum = String(r.room_number || r.roomNumber || "").trim();
                        if (!rNum) {
                            return res.status(400).json({ success: false, message: "Each room in the inventory must have a valid Room Number." });
                        }
                        if (roomNumbers.has(rNum)) {
                            return res.status(400).json({ success: false, message: `Duplicate Room Number "${rNum}" found in inventory payload.` });
                        }
                        roomNumbers.add(rNum);
                    }
                }
                // 4. Execute atomic transaction (all or nothing)
                let createdProperty;
                let createdRoomsCount = 0;
                yield data_source_1.AppDataSource.transaction((transactionalEntityManager) => __awaiter(this, void 0, void 0, function* () {
                    // Save Guest House Details
                    const newProperty = transactionalEntityManager.create(GuestHouseDetails_1.GuestHouseDetails, {
                        hotel_name: String(hotel_name).trim(),
                        property_type: property_type === "Hotel" ? "Hotel" : "Guest House",
                        description: String(description || "").trim(),
                        address_line: String(address_line || "").trim(),
                        city: String(city).trim(),
                        state: String(state).trim(),
                        pincode: String(pincode).trim(),
                        contact_phone: String(contact_phone).trim(),
                        contact_email: String(contact_email).trim().toLowerCase(),
                        check_in_time: String(check_in_time || "12:00 PM").trim(),
                        check_out_time: String(check_out_time || "11:00 AM").trim(),
                        has_ac: Boolean(has_ac),
                        has_parking: Boolean(has_parking),
                        has_wifi: Boolean(has_wifi),
                        has_breakfast: Boolean(has_breakfast),
                        has_power_backup: Boolean(has_power_backup),
                        has_geyser: Boolean(has_geyser),
                        has_tv: Boolean(has_tv),
                        has_lift: Boolean(has_lift),
                        other_amenities: typeof other_amenities === "string" ? other_amenities : JSON.stringify(other_amenities),
                        status: ["Active", "Inactive", "Under Maintenance"].includes(status) ? status : "Active",
                        cover_image_url: cover_image_url || "/images/guest_house/img_8480.jpg"
                    });
                    createdProperty = yield transactionalEntityManager.save(newProperty);
                    // Save Rooms linked to property
                    if (Array.isArray(rooms) && rooms.length > 0) {
                        for (const r of rooms) {
                            const targetCatId = (String(r.room_category || r.roomType).toLowerCase().includes("dorm") || Number(r.capacity) >= 8 || String(r.room_number || r.roomNumber).toLowerCase().includes("hall")) ? 3 : (Boolean(r.has_ac) ? 1 : 2);
                            const roomEntity = transactionalEntityManager.create(Room_1.Room, {
                                roomNumber: String(r.room_number || r.roomNumber).trim(),
                                guest_house_id: createdProperty.id,
                                categoryId: targetCatId,
                                room_category: r.room_category || r.roomType || "Deluxe",
                                capacity: Number(r.capacity) || 2,
                                price_per_night: Number(r.price_per_night || r.pricePerNight) || 1500.00,
                                has_ac: Boolean(r.has_ac),
                                bed_type: r.bed_type || "Double Bed",
                                floor: Number(r.floor) || 1,
                                room_size: r.room_size || undefined,
                                room_status: r.room_status || r.status || "Available",
                                status: (r.room_status || r.status || "available").toLowerCase(),
                                description: r.description
                            });
                            yield transactionalEntityManager.save(roomEntity);
                            createdRoomsCount++;
                        }
                    }
                    // Save Audit Log
                    const auditEntry = transactionalEntityManager.create(AuditLog_1.AuditLog, {
                        entity: "guest_house",
                        entity_id: String(createdProperty.id),
                        action: "CREATE",
                        new_value: JSON.stringify({
                            hotel_name: createdProperty.hotel_name,
                            city: createdProperty.city,
                            roomsCreated: createdRoomsCount
                        }),
                        changed_by: "Admin"
                    });
                    yield transactionalEntityManager.save(auditEntry);
                }));
                res.status(201).json({
                    success: true,
                    message: `Property "${createdProperty.hotel_name}" created successfully with ${createdRoomsCount} room(s) in a single database transaction.`,
                    data: {
                        id: `prop-${createdProperty.id}`,
                        dbId: createdProperty.id,
                        hotel_name: createdProperty.hotel_name,
                        name: createdProperty.hotel_name,
                        city: createdProperty.city,
                        status: createdProperty.status,
                        totalRooms: createdRoomsCount
                    }
                });
            }
            catch (error) {
                console.error("Error creating guest house:", error);
                res.status(500).json({ success: false, message: "Failed to create property", error: error.message });
            }
        });
    }
    /**
     * PUT /api/guest-houses/:id
     * Update full property details with validation and audit logging
     */
    static updateGuestHouse(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
                const numericId = Number(String(rawId || "").replace(/\D/g, ""));
                if (!numericId) {
                    return res.status(400).json({ success: false, message: "Invalid property ID parameter." });
                }
                const ghRepo = data_source_1.AppDataSource.getRepository(GuestHouseDetails_1.GuestHouseDetails);
                const gh = yield ghRepo.findOneBy({ id: numericId });
                if (!gh) {
                    return res.status(404).json({ success: false, message: `Property #${numericId} not found.` });
                }
                const { hotel_name, property_type, description, address_line, city, state, pincode, contact_phone, contact_email, check_in_time, check_out_time, has_ac, has_parking, has_wifi, has_breakfast, has_power_backup, has_geyser, has_tv, has_lift, other_amenities, status, cover_image_url } = req.body;
                // Validations
                if (hotel_name && !String(hotel_name).trim()) {
                    return res.status(400).json({ success: false, message: "Hotel name cannot be empty." });
                }
                if (pincode && !isValidPincode(pincode)) {
                    return res.status(400).json({ success: false, message: "A valid 6-digit Pincode is required." });
                }
                if (contact_phone && !isValidPhone(contact_phone)) {
                    return res.status(400).json({ success: false, message: "A valid 10-digit Phone Number is required." });
                }
                if (contact_email && !isValidEmail(contact_email)) {
                    return res.status(400).json({ success: false, message: "A valid Email Address is required." });
                }
                // Check duplicate name in city if changing name/city
                const targetName = hotel_name !== undefined ? String(hotel_name).trim() : gh.hotel_name;
                const targetCity = city !== undefined ? String(city).trim() : gh.city;
                if (targetName.toLowerCase() !== gh.hotel_name.toLowerCase() || targetCity.toLowerCase() !== gh.city.toLowerCase()) {
                    const dup = yield ghRepo.createQueryBuilder("g")
                        .where("LOWER(g.hotel_name) = LOWER(:name) AND LOWER(g.city) = LOWER(:city) AND g.id != :id", {
                        name: targetName,
                        city: targetCity,
                        id: numericId
                    })
                        .getOne();
                    if (dup) {
                        return res.status(409).json({ success: false, message: `Another property named "${targetName}" already exists in "${targetCity}".` });
                    }
                }
                const oldState = Object.assign({}, gh);
                // Apply updates
                if (hotel_name !== undefined)
                    gh.hotel_name = String(hotel_name).trim();
                if (property_type !== undefined)
                    gh.property_type = property_type === "Hotel" ? "Hotel" : "Guest House";
                if (description !== undefined)
                    gh.description = String(description).trim();
                if (address_line !== undefined)
                    gh.address_line = String(address_line).trim();
                if (city !== undefined)
                    gh.city = String(city).trim();
                if (state !== undefined)
                    gh.state = String(state).trim();
                if (pincode !== undefined)
                    gh.pincode = String(pincode).trim();
                if (contact_phone !== undefined)
                    gh.contact_phone = String(contact_phone).trim();
                if (contact_email !== undefined)
                    gh.contact_email = String(contact_email).trim().toLowerCase();
                if (check_in_time !== undefined)
                    gh.check_in_time = String(check_in_time).trim();
                if (check_out_time !== undefined)
                    gh.check_out_time = String(check_out_time).trim();
                if (has_ac !== undefined)
                    gh.has_ac = Boolean(has_ac);
                if (has_parking !== undefined)
                    gh.has_parking = Boolean(has_parking);
                if (has_wifi !== undefined)
                    gh.has_wifi = Boolean(has_wifi);
                if (has_breakfast !== undefined)
                    gh.has_breakfast = Boolean(has_breakfast);
                if (has_power_backup !== undefined)
                    gh.has_power_backup = Boolean(has_power_backup);
                if (has_geyser !== undefined)
                    gh.has_geyser = Boolean(has_geyser);
                if (has_tv !== undefined)
                    gh.has_tv = Boolean(has_tv);
                if (has_lift !== undefined)
                    gh.has_lift = Boolean(has_lift);
                if (other_amenities !== undefined) {
                    gh.other_amenities = typeof other_amenities === "string" ? other_amenities : JSON.stringify(other_amenities);
                }
                if (status !== undefined && ["Active", "Inactive", "Under Maintenance"].includes(status)) {
                    gh.status = status;
                }
                if (cover_image_url !== undefined)
                    gh.cover_image_url = cover_image_url;
                const saved = yield ghRepo.save(gh);
                yield logAudit("guest_house", numericId, "UPDATE", oldState, saved, "Admin");
                res.json({
                    success: true,
                    message: `Property "${saved.hotel_name}" updated successfully.`,
                    data: saved
                });
            }
            catch (error) {
                console.error("Error updating guest house:", error);
                res.status(500).json({ success: false, message: "Failed to update property", error: error.message });
            }
        });
    }
    /**
     * PATCH /api/guest-houses/:id/amenities
     * Quick toggle / update for amenities only
     */
    static updateAmenities(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
                const numericId = Number(String(rawId || "").replace(/\D/g, ""));
                if (!numericId) {
                    return res.status(400).json({ success: false, message: "Invalid property ID parameter." });
                }
                const ghRepo = data_source_1.AppDataSource.getRepository(GuestHouseDetails_1.GuestHouseDetails);
                const gh = yield ghRepo.findOneBy({ id: numericId });
                if (!gh) {
                    return res.status(404).json({ success: false, message: `Property #${numericId} not found.` });
                }
                const { has_ac, has_parking, has_wifi, has_breakfast, has_power_backup, has_geyser, has_tv, has_lift, other_amenities } = req.body;
                const oldAmenities = {
                    has_ac: gh.has_ac,
                    has_parking: gh.has_parking,
                    has_wifi: gh.has_wifi,
                    has_breakfast: gh.has_breakfast,
                    has_power_backup: gh.has_power_backup,
                    has_geyser: gh.has_geyser,
                    has_tv: gh.has_tv,
                    has_lift: gh.has_lift,
                    other_amenities: gh.other_amenities
                };
                if (has_ac !== undefined)
                    gh.has_ac = Boolean(has_ac);
                if (has_parking !== undefined)
                    gh.has_parking = Boolean(has_parking);
                if (has_wifi !== undefined)
                    gh.has_wifi = Boolean(has_wifi);
                if (has_breakfast !== undefined)
                    gh.has_breakfast = Boolean(has_breakfast);
                if (has_power_backup !== undefined)
                    gh.has_power_backup = Boolean(has_power_backup);
                if (has_geyser !== undefined)
                    gh.has_geyser = Boolean(has_geyser);
                if (has_tv !== undefined)
                    gh.has_tv = Boolean(has_tv);
                if (has_lift !== undefined)
                    gh.has_lift = Boolean(has_lift);
                if (other_amenities !== undefined) {
                    gh.other_amenities = typeof other_amenities === "string" ? other_amenities : JSON.stringify(other_amenities);
                }
                const saved = yield ghRepo.save(gh);
                yield logAudit("guest_house", numericId, "AMENITIES_UPDATE", oldAmenities, {
                    has_ac: gh.has_ac,
                    has_parking: gh.has_parking,
                    has_wifi: gh.has_wifi,
                    has_breakfast: gh.has_breakfast,
                    has_power_backup: gh.has_power_backup,
                    has_geyser: gh.has_geyser,
                    has_tv: gh.has_tv,
                    has_lift: gh.has_lift
                }, "Admin");
                res.json({
                    success: true,
                    message: `Amenities for "${gh.hotel_name}" updated successfully.`,
                    data: {
                        id: `prop-${gh.id}`,
                        has_ac: gh.has_ac,
                        has_parking: gh.has_parking,
                        has_wifi: gh.has_wifi,
                        has_breakfast: gh.has_breakfast,
                        has_power_backup: gh.has_power_backup,
                        has_geyser: gh.has_geyser,
                        has_tv: gh.has_tv,
                        has_lift: gh.has_lift,
                        other_amenities: gh.other_amenities
                    }
                });
            }
            catch (error) {
                console.error("Error updating amenities:", error);
                res.status(500).json({ success: false, message: "Failed to update amenities", error: error.message });
            }
        });
    }
    /**
     * PATCH /api/guest-houses/:id/status
     * Quick toggle for hotel status (Active / Inactive / Under Maintenance)
     */
    static updateStatus(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
                const numericId = Number(String(rawId || "").replace(/\D/g, ""));
                const { status } = req.body;
                if (!numericId || !status) {
                    return res.status(400).json({ success: false, message: "Property ID and status are required." });
                }
                const validStatuses = ["Active", "Inactive", "Under Maintenance"];
                if (!validStatuses.includes(status)) {
                    return res.status(400).json({ success: false, message: `Status must be one of: ${validStatuses.join(", ")}` });
                }
                const ghRepo = data_source_1.AppDataSource.getRepository(GuestHouseDetails_1.GuestHouseDetails);
                const gh = yield ghRepo.findOneBy({ id: numericId });
                if (!gh) {
                    return res.status(404).json({ success: false, message: `Property #${numericId} not found.` });
                }
                const oldStatus = gh.status;
                gh.status = status;
                yield ghRepo.save(gh);
                yield logAudit("guest_house", numericId, "STATUS_CHANGE", { status: oldStatus }, { status }, "Admin");
                res.json({
                    success: true,
                    message: `Property "${gh.hotel_name}" status changed to ${status}.`,
                    data: {
                        id: `prop-${gh.id}`,
                        status: gh.status,
                        isActive: gh.status === "Active"
                    }
                });
            }
            catch (error) {
                console.error("Error updating property status:", error);
                res.status(500).json({ success: false, message: "Failed to update property status", error: error.message });
            }
        });
    }
    /**
     * DELETE /api/guest-houses/:id
     * Delete property and associated rooms atomically in a transaction
     */
    static deleteGuestHouse(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const queryRunner = data_source_1.AppDataSource.createQueryRunner();
            yield queryRunner.connect();
            yield queryRunner.startTransaction();
            try {
                const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
                const numericId = Number(String(rawId || "").replace(/\D/g, ""));
                if (!numericId) {
                    yield queryRunner.rollbackTransaction();
                    return res.status(400).json({ success: false, message: "Invalid property ID parameter." });
                }
                const property = yield queryRunner.manager.findOne(GuestHouseDetails_1.GuestHouseDetails, {
                    where: { id: numericId }
                });
                if (!property) {
                    yield queryRunner.rollbackTransaction();
                    return res.status(404).json({ success: false, message: `Property #${numericId} not found.` });
                }
                // Find all rooms linked to this property
                const rooms = yield queryRunner.manager.find(Room_1.Room, {
                    where: { guest_house_id: numericId }
                });
                const roomIds = rooms.map(r => r.id);
                if (roomIds.length > 0) {
                    // Find bookings on these rooms
                    const bookings = yield queryRunner.manager.find(Booking_1.Booking, {
                        where: { room: (0, typeorm_1.In)(roomIds) },
                        relations: ["additionalGuests"]
                    });
                    for (const bkg of bookings) {
                        if (bkg.additionalGuests && bkg.additionalGuests.length > 0) {
                            yield queryRunner.manager.remove(bkg.additionalGuests);
                        }
                        yield queryRunner.manager.remove(bkg);
                    }
                    yield queryRunner.manager.remove(rooms);
                }
                // Remove the property
                yield queryRunner.manager.remove(property);
                // Audit log
                const auditEntry = queryRunner.manager.create(AuditLog_1.AuditLog, {
                    entity: "guest_house",
                    entity_id: String(numericId),
                    action: "DELETE",
                    old_value: JSON.stringify({
                        hotel_name: property.hotel_name,
                        city: property.city,
                        roomsDeleted: rooms.length
                    }),
                    changed_by: "Admin"
                });
                yield queryRunner.manager.save(auditEntry);
                yield queryRunner.commitTransaction();
                res.json({
                    success: true,
                    message: `Property "${property.hotel_name}" and its ${rooms.length} room(s) have been deleted successfully.`,
                    data: {
                        id: numericId,
                        hotel_name: property.hotel_name
                    }
                });
            }
            catch (error) {
                yield queryRunner.rollbackTransaction();
                console.error("Error deleting guest house:", error);
                res.status(500).json({ success: false, message: "Failed to delete property", error: error.message });
            }
            finally {
                yield queryRunner.release();
            }
        });
    }
    /**
     * PATCH /api/rooms/:id/status
     * Update an individual room's status
     */
    static updateRoomStatus(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
                const roomId = Number(String(rawId || "").replace(/\D/g, ""));
                const { status, note } = req.body;
                if (!roomId || !status) {
                    return res.status(400).json({ success: false, message: "Room ID and status are required." });
                }
                const validStatuses = ["available", "occupied", "maintenance", "cleaning", "blocked"];
                const lowerStatus = String(status).toLowerCase();
                if (!validStatuses.includes(lowerStatus)) {
                    return res.status(400).json({ success: false, message: `Status must be one of: ${validStatuses.join(", ")}` });
                }
                const roomRepo = data_source_1.AppDataSource.getRepository(Room_1.Room);
                const room = yield roomRepo.findOne({
                    where: { id: roomId },
                    relations: { guestHouse: true }
                });
                if (!room) {
                    return res.status(404).json({ success: false, message: `Room #${roomId} not found.` });
                }
                const oldStatus = room.room_status || room.status;
                // Capitalize for room_status column (Available, Occupied, Maintenance, Cleaning, Blocked)
                const titleStatus = lowerStatus.charAt(0).toUpperCase() + lowerStatus.slice(1);
                room.room_status = titleStatus;
                room.status = lowerStatus;
                yield roomRepo.save(room);
                // Record in runtime overrides
                RoomStatusService_1.RoomStatusService.overrides.set(roomId, {
                    status: lowerStatus,
                    note,
                    updatedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                });
                yield logAudit("room", roomId, "STATUS_CHANGE", { status: oldStatus }, { status: titleStatus, note }, "Admin");
                res.json({
                    success: true,
                    message: `Room #${room.roomNumber} status successfully updated to ${titleStatus}.`,
                    data: {
                        id: `r-${room.id}`,
                        roomNumber: room.roomNumber,
                        status: lowerStatus,
                        room_status: titleStatus
                    }
                });
            }
            catch (error) {
                console.error("Error updating room status:", error);
                res.status(500).json({ success: false, message: "Failed to update room status", error: error.message });
            }
        });
    }
    /**
     * GET /api/guest-houses/:id/rooms
     * List rooms of a property
     */
    static getRoomsByGuestHouse(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
                const numericId = Number(String(rawId || "").replace(/\D/g, ""));
                if (!numericId) {
                    return res.status(400).json({ success: false, message: "Invalid property ID parameter." });
                }
                const roomRepo = data_source_1.AppDataSource.getRepository(Room_1.Room);
                const rooms = yield roomRepo.find({
                    where: { guest_house_id: numericId },
                    relations: { category: true },
                    order: { roomNumber: "ASC" }
                });
                res.json({
                    success: true,
                    count: rooms.length,
                    data: rooms.map(r => {
                        var _a;
                        return ({
                            id: `r-${r.id}`,
                            dbId: r.id,
                            roomNumber: r.roomNumber,
                            room_number: r.roomNumber,
                            room_category: r.room_category || ((_a = r.category) === null || _a === void 0 ? void 0 : _a.name) || "Deluxe",
                            capacity: r.capacity || 2,
                            price_per_night: Number(r.price_per_night || 1500),
                            has_ac: Boolean(r.has_ac),
                            bed_type: r.bed_type || "Double Bed",
                            floor: r.floor || 1,
                            status: (r.room_status || r.status || "Available").toLowerCase(),
                            room_status: r.room_status || "Available",
                            description: r.description
                        });
                    })
                });
            }
            catch (error) {
                console.error("Error fetching rooms by guest house:", error);
                res.status(500).json({ success: false, message: "Failed to fetch rooms", error: error.message });
            }
        });
    }
    /**
     * POST /api/guest-houses/:id/rooms
     * Add an individual room to a property
     */
    static addRoomToGuestHouse(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
                const numericId = Number(String(rawId || "").replace(/\D/g, ""));
                if (!numericId) {
                    return res.status(400).json({ success: false, message: "Invalid property ID parameter." });
                }
                const ghRepo = data_source_1.AppDataSource.getRepository(GuestHouseDetails_1.GuestHouseDetails);
                const gh = yield ghRepo.findOneBy({ id: numericId });
                if (!gh) {
                    return res.status(404).json({ success: false, message: `Property #${numericId} not found.` });
                }
                const { room_number, roomNumber, room_category = "Deluxe", capacity = 2, price_per_night = 1500, has_ac = false, bed_type = "Double Bed", floor = 1, room_size, room_status = "Available", description } = req.body;
                const finalRoomNum = String(room_number || roomNumber || "").trim();
                if (!finalRoomNum) {
                    return res.status(400).json({ success: false, message: "Room Number is required." });
                }
                const roomRepo = data_source_1.AppDataSource.getRepository(Room_1.Room);
                const dup = yield roomRepo.findOne({
                    where: { guest_house_id: numericId, roomNumber: finalRoomNum }
                });
                if (dup) {
                    return res.status(409).json({ success: false, message: `Room #${finalRoomNum} already exists in this property.` });
                }
                const titleStatus = String(room_status).charAt(0).toUpperCase() + String(room_status).slice(1);
                const targetCatId = (String(room_category).toLowerCase().includes("dorm") || Number(capacity) >= 8 || String(finalRoomNum).toLowerCase().includes("hall")) ? 3 : (Boolean(has_ac) ? 1 : 2);
                const newRoom = roomRepo.create({
                    roomNumber: finalRoomNum,
                    guest_house_id: numericId,
                    categoryId: targetCatId,
                    room_category,
                    capacity: Number(capacity) || 2,
                    price_per_night: Number(price_per_night) || 1500,
                    has_ac: Boolean(has_ac),
                    bed_type: String(bed_type || "Double Bed"),
                    floor: Number(floor) || 1,
                    room_size: room_size || undefined,
                    room_status: titleStatus,
                    status: titleStatus.toLowerCase(),
                    description
                });
                const saved = yield roomRepo.save(newRoom);
                yield logAudit("room", saved.id, "CREATE", null, saved, "Admin");
                res.status(201).json({
                    success: true,
                    message: `Room #${saved.roomNumber} created successfully.`,
                    data: saved
                });
            }
            catch (error) {
                console.error("Error adding room to guest house:", error);
                res.status(500).json({ success: false, message: "Failed to add room", error: error.message });
            }
        });
    }
    /**
     * PUT /api/guest-houses/:id/rooms/:roomId
     * Update room details
     */
    static updateRoom(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const rawRoomId = Array.isArray(req.params.roomId) ? req.params.roomId[0] : req.params.roomId;
                const roomId = Number(String(rawRoomId || "").replace(/\D/g, ""));
                if (!roomId) {
                    return res.status(400).json({ success: false, message: "Invalid room ID parameter." });
                }
                const roomRepo = data_source_1.AppDataSource.getRepository(Room_1.Room);
                const room = yield roomRepo.findOneBy({ id: roomId });
                if (!room) {
                    return res.status(404).json({ success: false, message: `Room #${roomId} not found.` });
                }
                const { room_number, roomNumber, room_category, capacity, price_per_night, has_ac, bed_type, floor, room_size, room_status, description } = req.body;
                const oldVal = Object.assign({}, room);
                if (room_number || roomNumber) {
                    room.roomNumber = String(room_number || roomNumber).trim();
                }
                if (room_category !== undefined)
                    room.room_category = room_category;
                if (capacity !== undefined)
                    room.capacity = Number(capacity);
                if (price_per_night !== undefined)
                    room.price_per_night = Number(price_per_night);
                if (has_ac !== undefined)
                    room.has_ac = Boolean(has_ac);
                if (bed_type !== undefined)
                    room.bed_type = String(bed_type);
                if (floor !== undefined)
                    room.floor = Number(floor);
                if (room_size !== undefined)
                    room.room_size = room_size;
                if (room_status !== undefined) {
                    const title = String(room_status).charAt(0).toUpperCase() + String(room_status).slice(1);
                    room.room_status = title;
                    room.status = title.toLowerCase();
                }
                if (description !== undefined)
                    room.description = description;
                const saved = yield roomRepo.save(room);
                yield logAudit("room", roomId, "UPDATE", oldVal, saved, "Admin");
                res.json({
                    success: true,
                    message: `Room #${saved.roomNumber} updated successfully.`,
                    data: saved
                });
            }
            catch (error) {
                console.error("Error updating room:", error);
                res.status(500).json({ success: false, message: "Failed to update room", error: error.message });
            }
        });
    }
    /**
     * DELETE /api/guest-houses/:id/rooms/:roomId
     * Delete a room
     */
    static deleteRoom(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const queryRunner = data_source_1.AppDataSource.createQueryRunner();
            yield queryRunner.connect();
            yield queryRunner.startTransaction();
            try {
                const rawRoomId = Array.isArray(req.params.roomId) ? req.params.roomId[0] : req.params.roomId;
                const roomId = Number(String(rawRoomId || "").replace(/\D/g, ""));
                if (!roomId) {
                    yield queryRunner.rollbackTransaction();
                    return res.status(400).json({ success: false, message: "Invalid room ID parameter." });
                }
                const room = yield queryRunner.manager.findOne(Room_1.Room, { where: { id: roomId } });
                if (!room) {
                    yield queryRunner.rollbackTransaction();
                    return res.status(404).json({ success: false, message: `Room #${roomId} not found.` });
                }
                // Clean up any bookings linked to this room
                const bookings = yield queryRunner.manager.find(Booking_1.Booking, {
                    where: { room: { id: roomId } },
                    relations: ["additionalGuests"]
                });
                for (const bkg of bookings) {
                    if (bkg.additionalGuests && bkg.additionalGuests.length > 0) {
                        yield queryRunner.manager.remove(bkg.additionalGuests);
                    }
                    yield queryRunner.manager.remove(bkg);
                }
                yield queryRunner.manager.remove(room);
                // Audit log
                const auditEntry = queryRunner.manager.create(AuditLog_1.AuditLog, {
                    entity: "room",
                    entity_id: String(roomId),
                    action: "DELETE",
                    old_value: JSON.stringify({ roomNumber: room.roomNumber }),
                    changed_by: "Admin"
                });
                yield queryRunner.manager.save(auditEntry);
                yield queryRunner.commitTransaction();
                res.json({
                    success: true,
                    message: `Room #${room.roomNumber} deleted successfully.`
                });
            }
            catch (error) {
                yield queryRunner.rollbackTransaction();
                console.error("Error deleting room:", error);
                res.status(500).json({ success: false, message: "Failed to delete room", error: error.message });
            }
            finally {
                yield queryRunner.release();
            }
        });
    }
}
exports.GuestHouseController = GuestHouseController;
