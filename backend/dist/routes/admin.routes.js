"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AdminController_1 = require("../controllers/AdminController");
const BookingController_1 = require("../controllers/BookingController");
const router = (0, express_1.Router)();
// GET /api/admin/overview: Returns live dynamic overview, rooms, bookings, and properties
router.get("/overview", AdminController_1.AdminController.getOverview);
// PATCH /api/admin/rooms/:id/status: Change status of a room
router.patch("/rooms/:id/status", AdminController_1.AdminController.updateRoomStatus);
// POST /api/admin/rooms/bulk-status: Bulk change room statuses
router.post("/rooms/bulk-status", AdminController_1.AdminController.bulkUpdateRoomStatus);
// PATCH /api/admin/bookings/:id/payment: Admin marks payment as done
router.patch("/bookings/:id/payment", BookingController_1.BookingController.markPaymentDone);
// PATCH /api/admin/bookings/:id/payment-status: Admin updates payment status
router.patch("/bookings/:id/payment-status", AdminController_1.AdminController.updateBookingPayment);
exports.default = router;
