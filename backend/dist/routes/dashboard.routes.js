"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const DashboardController_1 = require("../controllers/DashboardController");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const router = (0, express_1.Router)();
// GET /api/dashboard/summary?propertyId=&from=&to=
router.get("/summary", authMiddleware_1.authMiddleware, authMiddleware_1.adminMiddleware, DashboardController_1.DashboardController.getSummary);
// GET /api/dashboard/room-status?propertyId=&from=&to=
router.get("/room-status", authMiddleware_1.authMiddleware, authMiddleware_1.adminMiddleware, DashboardController_1.DashboardController.getRoomStatus);
// GET /api/dashboard/payment-status?propertyId=&from=&to=
router.get("/payment-status", authMiddleware_1.authMiddleware, authMiddleware_1.adminMiddleware, DashboardController_1.DashboardController.getPaymentStatus);
// GET /api/dashboard/properties-breakdown?from=&to= (Super Admin only, 403 for Sub-Admin)
router.get("/properties-breakdown", authMiddleware_1.authMiddleware, authMiddleware_1.superAdminOnlyMiddleware, DashboardController_1.DashboardController.getPropertiesBreakdown);
exports.default = router;
