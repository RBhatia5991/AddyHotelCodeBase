import { Router } from "express";
import { GuestHouseController } from "../controllers/GuestHouseController";

const router = Router();

// Guest House CRUD & Quick Toggles
router.get("/", GuestHouseController.getGuestHouses);
router.get("/:id", GuestHouseController.getGuestHouseById);
router.post("/", GuestHouseController.createGuestHouse);
router.put("/:id", GuestHouseController.updateGuestHouse);
router.delete("/:id", GuestHouseController.deleteGuestHouse);
router.patch("/:id/amenities", GuestHouseController.updateAmenities);
router.patch("/:id/status", GuestHouseController.updateStatus);

// Rooms Sub-Resource CRUD
router.get("/:id/rooms", GuestHouseController.getRoomsByGuestHouse);
router.post("/:id/rooms", GuestHouseController.addRoomToGuestHouse);
router.put("/:id/rooms/:roomId", GuestHouseController.updateRoom);
router.delete("/:id/rooms/:roomId", GuestHouseController.deleteRoom);

export default router;
