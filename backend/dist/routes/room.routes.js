"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const RoomController_1 = require("../controllers/RoomController");
const GuestHouseController_1 = require("../controllers/GuestHouseController");
const router = (0, express_1.Router)();
// GET /api/rooms - fetch all rooms with their categories (supports ?category=ac & ?status=available)
router.get("/", RoomController_1.RoomController.getAllRooms);
// GET /api/rooms/categories - fetch all categories with nested rooms
router.get("/categories", RoomController_1.RoomController.getAllCategories);
// GET /api/rooms/:id - fetch single room with its category
router.get("/:id", RoomController_1.RoomController.getRoomById);
// PATCH /api/rooms/:id/status - change a room's status (Available / Occupied / Maintenance / Cleaning / Blocked)
router.patch("/:id/status", GuestHouseController_1.GuestHouseController.updateRoomStatus);
exports.default = router;
