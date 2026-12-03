import { Router } from "express";
import { BookingController } from "../controllers/BookingController";
import { authMiddleware, adminMiddleware, optionalAuthMiddleware } from "../middlewares/authMiddleware";

const router = Router();

// 1. ADMIN & STAFF can view and export booking details
router.get("/", authMiddleware, adminMiddleware, BookingController.getAllBookings);
router.get("/export", authMiddleware, adminMiddleware, BookingController.exportBookings);

// 2. Regular authenticated users can only view THEIR OWN bookings
router.get("/my-bookings", authMiddleware, BookingController.getMyBookings);

// 3. View individual booking by ID (Admin can view any, Guest can only view their own)
router.get("/:id", authMiddleware, BookingController.getBookingById);

// 4. Booking creation & initiation (Requires guest registration / authentication)
// POST /api/bookings: Direct booking with lead guest info & accompanying guests
router.post("/", authMiddleware, BookingController.createBooking);

// POST /api/bookings/initiate: Online payment flow with Razorpay order
router.post("/initiate", authMiddleware, BookingController.initiateBooking);

// POST /api/bookings/verify-payment
router.post("/verify-payment", authMiddleware, BookingController.verifyPayment);

// 5. Admin marks payment as done (paid_at, payment_mode, reference, payment_marked_by)
router.patch("/:id/payment", optionalAuthMiddleware, BookingController.markPaymentDone);

// 6. Admin decides / updates payment status (paid / pending)
router.patch("/:id/payment-status", authMiddleware, adminMiddleware, BookingController.updatePaymentStatus);

// 7. Cancel reservation (Guest can cancel their own, Admin can cancel any)
router.patch("/:id/cancel", authMiddleware, BookingController.cancelBooking);

export default router;
