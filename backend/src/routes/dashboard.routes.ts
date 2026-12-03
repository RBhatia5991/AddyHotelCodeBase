import { Router } from "express";
import { DashboardController } from "../controllers/DashboardController";
import { authMiddleware, adminMiddleware, superAdminOnlyMiddleware } from "../middlewares/authMiddleware";

const router = Router();

// GET /api/dashboard/summary?propertyId=&from=&to=
router.get("/summary", authMiddleware, adminMiddleware, DashboardController.getSummary);

// GET /api/dashboard/room-status?propertyId=&from=&to=
router.get("/room-status", authMiddleware, adminMiddleware, DashboardController.getRoomStatus);

// GET /api/dashboard/payment-status?propertyId=&from=&to=
router.get("/payment-status", authMiddleware, adminMiddleware, DashboardController.getPaymentStatus);

// GET /api/dashboard/properties-breakdown?from=&to= (Super Admin only, 403 for Sub-Admin)
router.get("/properties-breakdown", authMiddleware, superAdminOnlyMiddleware, DashboardController.getPropertiesBreakdown);

export default router;
