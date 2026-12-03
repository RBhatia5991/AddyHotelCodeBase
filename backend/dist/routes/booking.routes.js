"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const BookingController_1 = require("../controllers/BookingController");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const router = (0, express_1.Router)();
// 1. ADMIN & STAFF can view and export booking details
router.get("/", authMiddleware_1.authMiddleware, authMiddleware_1.adminMiddleware, BookingController_1.BookingController.getAllBookings);
router.get("/export", authMiddleware_1.authMiddleware, authMiddleware_1.adminMiddleware, BookingController_1.BookingController.exportBookings);
// 2. Regular authenticated users can only view THEIR OWN bookings
router.get("/my-bookings", authMiddleware_1.authMiddleware, BookingController_1.BookingController.getMyBookings);
// 3. View individual booking by ID (Admin can view any, Guest can only view their own)
router.get("/:id", authMiddleware_1.authMiddleware, BookingController_1.BookingController.getBookingById);
// 4. Booking creation & initiation (Requires guest registration / authentication)
// POST /api/bookings: Direct booking with lead guest info & accompanying guests
router.post("/", authMiddleware_1.authMiddleware, BookingController_1.BookingController.createBooking);
// POST /api/bookings/initiate: Online payment flow with Razorpay order
router.post("/initiate", authMiddleware_1.authMiddleware, BookingController_1.BookingController.initiateBooking);
// POST /api/bookings/verify-payment
router.post("/verify-payment", authMiddleware_1.authMiddleware, BookingController_1.BookingController.verifyPayment);
// 5. Admin marks payment as done (paid_at, payment_mode, reference, payment_marked_by)
router.patch("/:id/payment", authMiddleware_1.optionalAuthMiddleware, BookingController_1.BookingController.markPaymentDone);
// 6. Admin decides / updates payment status (paid / pending)
router.patch("/:id/payment-status", authMiddleware_1.authMiddleware, authMiddleware_1.adminMiddleware, BookingController_1.BookingController.updatePaymentStatus);
// 7. Cancel reservation (Guest can cancel their own, Admin can cancel any)
router.patch("/:id/cancel", authMiddleware_1.authMiddleware, BookingController_1.BookingController.cancelBooking);
exports.default = router;
