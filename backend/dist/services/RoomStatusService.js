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
exports.RoomStatusService = void 0;
const data_source_1 = require("../data-source");
const Room_1 = require("../entities/Room");
const Booking_1 = require("../entities/Booking");
class RoomStatusService {
    /**
     * Get today's local date string formatted as YYYY-MM-DD.
     */
    static getTodayString() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    }
    /**
     * Check if a room is booked on a specific date (checkIn <= targetDate < checkOut).
     * Considers all confirmed/paid/pending bookings (excludes cancelled/refunded).
     */
    static isRoomBookedOnDate(roomId_1) {
        return __awaiter(this, arguments, void 0, function* (roomId, targetDate = this.getTodayString()) {
            const bookingRepo = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
            const count = yield bookingRepo.createQueryBuilder("b")
                .where("b.roomId = :roomId", { roomId })
                .andWhere("b.paymentStatus NOT IN (:...invalidStatuses)", { invalidStatuses: ["cancelled", "refunded"] })
                .andWhere("b.checkInDate <= :targetDate", { targetDate })
                .andWhere("b.checkOutDate > :targetDate", { targetDate })
                .getCount();
            return count > 0;
        });
    }
    /**
     * Check if a room has any conflicting booking overlapping with the requested [checkInDate, checkOutDate].
     * Overlap formula: (b.checkInDate < checkOutDate AND b.checkOutDate > checkInDate)
     */
    static getConflictingBooking(roomId, checkInDate, checkOutDate, excludeBookingId) {
        return __awaiter(this, void 0, void 0, function* () {
            const bookingRepo = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
            const qb = bookingRepo.createQueryBuilder("b")
                .where("b.roomId = :roomId", { roomId })
                .andWhere("b.paymentStatus NOT IN (:...invalidStatuses)", { invalidStatuses: ["cancelled", "refunded"] })
                .andWhere("b.checkInDate < :checkOutDate", { checkOutDate })
                .andWhere("b.checkOutDate > :checkInDate", { checkInDate });
            if (excludeBookingId) {
                qb.andWhere("b.id != :excludeBookingId", { excludeBookingId });
            }
            return yield qb.getOne();
        });
    }
    /**
     * Computes the effective status for a room for a given date range or today.
     * Preserves 'maintenance', 'cleaning', 'blocked'.
     */
    static getEffectiveStatus(room, checkInDate, checkOutDate) {
        return __awaiter(this, void 0, void 0, function* () {
            if (room.status === "maintenance" || room.status === "cleaning" || room.status === "blocked") {
                return "maintenance";
            }
            if (checkInDate && checkOutDate) {
                const conflict = yield this.getConflictingBooking(room.id, checkInDate, checkOutDate);
                return conflict ? "booked" : "available";
            }
            if (room.status === "occupied" || room.status === "booked") {
                return "booked";
            }
            const isBookedToday = yield this.isRoomBookedOnDate(room.id);
            return isBookedToday ? "booked" : "available";
        });
    }
    /**
     * Synchronizes a single room's status in the database based on active bookings for today.
     * Preserves manual admin overrides and staff statuses ('maintenance', 'cleaning', 'blocked').
     */
    static syncRoomStatus(roomId) {
        return __awaiter(this, void 0, void 0, function* () {
            const roomRepo = data_source_1.AppDataSource.getRepository(Room_1.Room);
            const room = yield roomRepo.findOneBy({ id: roomId });
            if (!room ||
                room.status === "maintenance" ||
                room.status === "cleaning" ||
                room.status === "blocked" ||
                this.overrides.has(roomId)) {
                return;
            }
            const isBooked = yield this.isRoomBookedOnDate(roomId);
            const newStatus = isBooked ? "occupied" : "available";
            if (room.status !== newStatus) {
                room.status = newStatus;
                yield roomRepo.save(room);
            }
        });
    }
    /**
     * Synchronizes ALL rooms' status in the database based on whether they are booked today.
     * - Rooms with active bookings where checkInDate <= today < checkOutDate are set to 'occupied'.
     * - Rooms without active bookings today revert to 'available'.
     * - Preserves manual admin overrides and staff statuses ('maintenance', 'cleaning', 'blocked').
     */
    static syncAllRoomStatuses() {
        return __awaiter(this, void 0, void 0, function* () {
            const roomRepo = data_source_1.AppDataSource.getRepository(Room_1.Room);
            const bookingRepo = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
            const today = this.getTodayString();
            const activeBookings = yield bookingRepo.createQueryBuilder("b")
                .select("b.roomId", "roomId")
                .where("b.paymentStatus NOT IN (:...invalidStatuses)", { invalidStatuses: ["cancelled", "refunded"] })
                .andWhere("b.checkInDate <= :today", { today })
                .andWhere("b.checkOutDate > :today", { today })
                .getRawMany();
            const bookedRoomIds = new Set(activeBookings.map(b => Number(b.roomId)));
            const allRooms = yield roomRepo.find();
            for (const room of allRooms) {
                // Preserve staff statuses and manual admin overrides
                if (room.status === "maintenance" ||
                    room.status === "cleaning" ||
                    room.status === "blocked" ||
                    this.overrides.has(room.id)) {
                    continue;
                }
                const shouldBeBooked = bookedRoomIds.has(room.id);
                const expectedStatus = shouldBeBooked ? "occupied" : "available";
                if (room.status !== expectedStatus) {
                    room.status = expectedStatus;
                    try {
                        yield roomRepo.save(room);
                    }
                    catch (saveErr) {
                        console.warn(`Could not sync status for room #${room.roomNumber}:`, saveErr.message);
                    }
                }
            }
        });
    }
}
exports.RoomStatusService = RoomStatusService;
// In-memory status overrides for active admin sessions
RoomStatusService.overrides = new Map();
