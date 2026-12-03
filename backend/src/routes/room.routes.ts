import { Router } from "express";
import { RoomController } from "../controllers/RoomController";
import { GuestHouseController } from "../controllers/GuestHouseController";

const router = Router();

// GET /api/rooms - fetch all rooms with their categories (supports ?category=ac & ?status=available)
router.get("/", RoomController.getAllRooms);

// GET /api/rooms/categories - fetch all categories with nested rooms
router.get("/categories", RoomController.getAllCategories);

// GET /api/rooms/:id - fetch single room with its category
router.get("/:id", RoomController.getRoomById);

// PATCH /api/rooms/:id/status - change a room's status (Available / Occupied / Maintenance / Cleaning / Blocked)
router.patch("/:id/status", GuestHouseController.updateRoomStatus);

export default router;
