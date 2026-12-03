import { AppDataSource } from "../data-source";
import { Room } from "../entities/Room";
import { Booking } from "../entities/Booking";

export interface RoomStatusOverride {
    status: string;
    note?: string;
    updatedAt: string;
}

export class RoomStatusService {
    // In-memory status overrides for active admin sessions
    static overrides = new Map<number, RoomStatusOverride>();

    /**
     * Get today's local date string formatted as YYYY-MM-DD.
     */
    static getTodayString(): string {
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
    static async isRoomBookedOnDate(roomId: number, targetDate: string = this.getTodayString()): Promise<boolean> {
        const bookingRepo = AppDataSource.getRepository(Booking);
        const count = await bookingRepo.createQueryBuilder("b")
            .where("b.roomId = :roomId", { roomId })
            .andWhere("b.paymentStatus NOT IN (:...invalidStatuses)", { invalidStatuses: ["cancelled", "refunded"] })
            .andWhere("b.checkInDate <= :targetDate", { targetDate })
            .andWhere("b.checkOutDate > :targetDate", { targetDate })
            .getCount();

        return count > 0;
    }

    /**
     * Check if a room has any conflicting booking overlapping with the requested [checkInDate, checkOutDate].
     * Overlap formula: (b.checkInDate < checkOutDate AND b.checkOutDate > checkInDate)
     */
    static async getConflictingBooking(
        roomId: number, 
        checkInDate: string, 
        checkOutDate: string,
        excludeBookingId?: number
    ): Promise<Booking | null> {
        const bookingRepo = AppDataSource.getRepository(Booking);
        const qb = bookingRepo.createQueryBuilder("b")
            .where("b.roomId = :roomId", { roomId })
            .andWhere("b.paymentStatus NOT IN (:...invalidStatuses)", { invalidStatuses: ["cancelled", "refunded"] })
            .andWhere("b.checkInDate < :checkOutDate", { checkOutDate })
            .andWhere("b.checkOutDate > :checkInDate", { checkInDate });

        if (excludeBookingId) {
            qb.andWhere("b.id != :excludeBookingId", { excludeBookingId });
        }

        return await qb.getOne();
    }

    /**
     * Computes the effective status for a room for a given date range or today.
     * Preserves 'maintenance', 'cleaning', 'blocked'.
     */
    static async getEffectiveStatus(
        room: Room,
        checkInDate?: string,
        checkOutDate?: string
    ): Promise<"available" | "booked" | "maintenance"> {
        if (room.status === "maintenance" || room.status === "cleaning" || room.status === "blocked") {
            return "maintenance";
        }

        if (checkInDate && checkOutDate) {
            const conflict = await this.getConflictingBooking(room.id, checkInDate, checkOutDate);
            return conflict ? "booked" : "available";
        }

        if (room.status === "occupied" || room.status === "booked") {
            return "booked";
        }

        const isBookedToday = await this.isRoomBookedOnDate(room.id);
        return isBookedToday ? "booked" : "available";
    }

    /**
     * Synchronizes a single room's status in the database based on active bookings for today.
     * Preserves manual admin overrides and staff statuses ('maintenance', 'cleaning', 'blocked').
     */
    static async syncRoomStatus(roomId: number): Promise<void> {
        const roomRepo = AppDataSource.getRepository(Room);
        const room = await roomRepo.findOneBy({ id: roomId });
        if (
            !room || 
            room.status === "maintenance" || 
            room.status === "cleaning" || 
            room.status === "blocked" ||
            this.overrides.has(roomId)
        ) {
            return;
        }

        const isBooked = await this.isRoomBookedOnDate(roomId);
        const newStatus = isBooked ? "occupied" : "available";

        if (room.status !== newStatus) {
            room.status = newStatus as any;
            await roomRepo.save(room);
        }
    }

    /**
     * Synchronizes ALL rooms' status in the database based on whether they are booked today.
     * - Rooms with active bookings where checkInDate <= today < checkOutDate are set to 'occupied'.
     * - Rooms without active bookings today revert to 'available'.
     * - Preserves manual admin overrides and staff statuses ('maintenance', 'cleaning', 'blocked').
     */
    static async syncAllRoomStatuses(): Promise<void> {
        const roomRepo = AppDataSource.getRepository(Room);
        const bookingRepo = AppDataSource.getRepository(Booking);
        const today = this.getTodayString();

        const activeBookings = await bookingRepo.createQueryBuilder("b")
            .select("b.roomId", "roomId")
            .where("b.paymentStatus NOT IN (:...invalidStatuses)", { invalidStatuses: ["cancelled", "refunded"] })
            .andWhere("b.checkInDate <= :today", { today })
            .andWhere("b.checkOutDate > :today", { today })
            .getRawMany<{ roomId: number }>();

        const bookedRoomIds = new Set(activeBookings.map(b => Number(b.roomId)));

        const allRooms = await roomRepo.find();
        for (const room of allRooms) {
            // Preserve staff statuses and manual admin overrides
            if (
                room.status === "maintenance" || 
                room.status === "cleaning" || 
                room.status === "blocked" ||
                this.overrides.has(room.id)
            ) {
                continue;
            }

            const shouldBeBooked = bookedRoomIds.has(room.id);
            const expectedStatus = shouldBeBooked ? "occupied" : "available";

            if (room.status !== expectedStatus) {
                room.status = expectedStatus as any;
                try {
                    await roomRepo.save(room);
                } catch (saveErr) {
                    console.warn(`Could not sync status for room #${room.roomNumber}:`, (saveErr as Error).message);
                }
            }
        }
    }
}
