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
exports.RoomController = void 0;
const data_source_1 = require("../data-source");
const Room_1 = require("../entities/Room");
const RoomCategory_1 = require("../entities/RoomCategory");
const RoomStatusService_1 = require("../services/RoomStatusService");
class RoomController {
    /**
     * GET /api/rooms
     * Fetches all rooms with their associated category.
     * Synchronizes and calculates status based on active bookings between checkin and checkout dates.
     * Optional query parameters:
     * - category: 'ac' | 'non-ac' | 'hall'
     * - status: 'available' | 'maintenance' | 'booked'
     * - checkIn: 'YYYY-MM-DD'
     * - checkOut: 'YYYY-MM-DD'
     */
    static getAllRooms(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { category, status, checkIn, checkOut } = req.query;
                const roomRepo = data_source_1.AppDataSource.getRepository(Room_1.Room);
                const queryBuilder = roomRepo.createQueryBuilder("room")
                    .leftJoinAndSelect("room.category", "category")
                    .orderBy("room.id", "ASC");
                if (category) {
                    queryBuilder.andWhere("category.name = :category", { category: String(category).toLowerCase() });
                }
                // If a specific date range is queried, evaluate effective status dynamically for that range
                if (checkIn && checkOut) {
                    const rooms = yield queryBuilder.getMany();
                    const evaluatedRooms = yield Promise.all(rooms.map((room) => __awaiter(this, void 0, void 0, function* () {
                        const effectiveStatus = yield RoomStatusService_1.RoomStatusService.getEffectiveStatus(room, String(checkIn), String(checkOut));
                        return Object.assign(Object.assign({}, room), { status: effectiveStatus });
                    })));
                    const filtered = status
                        ? evaluatedRooms.filter(r => r.status === String(status).toLowerCase())
                        : evaluatedRooms;
                    return res.json({
                        success: true,
                        count: filtered.length,
                        data: filtered
                    });
                }
                // If no specific date range, filter by synchronized status (today's active status)
                if (status) {
                    queryBuilder.andWhere("room.status = :status", { status: String(status).toLowerCase() });
                }
                const rawRooms = yield queryBuilder.getMany();
                // Safety net: Ensure every room always has a resolved category with images
                const categoryRepo = data_source_1.AppDataSource.getRepository(RoomCategory_1.RoomCategory);
                const allCats = yield categoryRepo.find();
                const catMap = new Map(allCats.map(c => [c.name.toLowerCase(), c]));
                const rooms = rawRooms.map(r => {
                    if (r.category)
                        return r;
                    const roomCat = String(r.room_category || '').toLowerCase();
                    const isHall = roomCat.includes('dorm') || Number(r.capacity) >= 8 || String(r.roomNumber).toLowerCase().includes('hall');
                    const resolvedCat = isHall
                        ? (catMap.get('hall') || allCats.find(c => c.name === 'hall'))
                        : (r.has_ac
                            ? (catMap.get('ac') || allCats.find(c => c.name === 'ac'))
                            : (catMap.get('non-ac') || allCats.find(c => c.name === 'non-ac')));
                    return Object.assign(Object.assign({}, r), { category: resolvedCat });
                });
                res.json({
                    success: true,
                    count: rooms.length,
                    data: rooms
                });
            }
            catch (error) {
                console.error("Error fetching rooms:", error);
                res.status(500).json({
                    success: false,
                    message: "Failed to fetch rooms with categories",
                    error: error.message
                });
            }
        });
    }
    /**
     * GET /api/rooms/categories
     * Fetches all room categories with their nested rooms.
     * Always ensures nested room statuses reflect active bookings.
     */
    static getAllCategories(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const categoryRepo = data_source_1.AppDataSource.getRepository(RoomCategory_1.RoomCategory);
                const categories = yield categoryRepo.find({
                    relations: { rooms: true },
                    order: { id: "ASC" }
                });
                res.json({
                    success: true,
                    count: categories.length,
                    data: categories
                });
            }
            catch (error) {
                console.error("Error fetching room categories:", error);
                res.status(500).json({
                    success: false,
                    message: "Failed to fetch room categories",
                    error: error.message
                });
            }
        });
    }
    /**
     * GET /api/rooms/:id
     * Fetches a single room by ID with its category.
     * Optional checkIn & checkOut to check status for specific dates.
     */
    static getRoomById(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { id } = req.params;
                const { checkIn, checkOut, propertyId, guestHouseId } = req.query;
                const targetGhId = propertyId ? Number(propertyId) : (guestHouseId ? Number(guestHouseId) : undefined);
                const roomRepo = data_source_1.AppDataSource.getRepository(Room_1.Room);
                let room = null;
                if (isNaN(Number(id))) {
                    const catLower = String(id).toLowerCase();
                    const qb = roomRepo.createQueryBuilder("room")
                        .leftJoinAndSelect("room.category", "category")
                        .leftJoinAndSelect("room.guestHouse", "guestHouse");
                    if (catLower === 'hall') {
                        qb.where("(LOWER(category.name) = 'hall' OR LOWER(room.room_category) LIKE '%hall%' OR LOWER(room.room_category) LIKE '%dorm%' OR room.capacity >= 8)");
                    }
                    else if (catLower === 'ac') {
                        qb.where("(LOWER(category.name) = 'ac' OR room.has_ac = :hasAc)", { hasAc: true })
                            .andWhere("(LOWER(category.name) != 'hall' AND LOWER(room.room_category) NOT LIKE '%dorm%' AND (room.capacity IS NULL OR room.capacity < 8))");
                    }
                    else {
                        qb.where("(LOWER(category.name) = 'non-ac' OR room.has_ac = :hasAc)", { hasAc: false })
                            .andWhere("(LOWER(category.name) != 'hall' AND LOWER(room.room_category) NOT LIKE '%dorm%' AND (room.capacity IS NULL OR room.capacity < 8))");
                    }
                    if (targetGhId) {
                        qb.andWhere("room.guest_house_id = :ghId", { ghId: targetGhId });
                    }
                    // 1. Try to find an available room in this category and property
                    room = yield qb.clone().andWhere("room.status = 'available'").getOne();
                    // 2. If no room strictly available, fallback to any active room in this category and property
                    if (!room) {
                        room = yield qb.getOne();
                    }
                }
                else {
                    room = yield roomRepo.findOne({
                        where: { id: Number(id) },
                        relations: { category: true, guestHouse: true }
                    });
                }
                if (!room) {
                    return res.status(404).json({
                        success: false,
                        message: `Room or category "${id}" not found`
                    });
                }
                if (checkIn && checkOut) {
                    const effectiveStatus = yield RoomStatusService_1.RoomStatusService.getEffectiveStatus(room, String(checkIn), String(checkOut));
                    room.status = effectiveStatus;
                }
                res.json({
                    success: true,
                    data: room
                });
            }
            catch (error) {
                console.error("Error fetching room by ID:", error);
                res.status(500).json({
                    success: false,
                    message: "Failed to fetch room details",
                    error: error.message
                });
            }
        });
    }
}
exports.RoomController = RoomController;
