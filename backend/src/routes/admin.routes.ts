import { Router } from "express";
import { AdminController } from "../controllers/AdminController";
import { BookingController } from "../controllers/BookingController";

const router = Router();

// GET /api/admin/overview: Returns live dynamic overview, rooms, bookings, and properties
router.get("/overview", AdminController.getOverview);

// PATCH /api/admin/rooms/:id/status: Change status of a room
router.patch("/rooms/:id/status", AdminController.updateRoomStatus);

// POST /api/admin/rooms/bulk-status: Bulk change room statuses
router.post("/rooms/bulk-status", AdminController.bulkUpdateRoomStatus);

// PATCH /api/admin/bookings/:id/payment: Admin marks payment as done
router.patch("/bookings/:id/payment", BookingController.markPaymentDone);

// PATCH /api/admin/bookings/:id/payment-status: Admin updates payment status
router.patch("/bookings/:id/payment-status", AdminController.updateBookingPayment);

export default router;
