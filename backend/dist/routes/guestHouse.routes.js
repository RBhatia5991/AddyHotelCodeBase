"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const GuestHouseController_1 = require("../controllers/GuestHouseController");
const router = (0, express_1.Router)();
// Guest House CRUD & Quick Toggles
router.get("/", GuestHouseController_1.GuestHouseController.getGuestHouses);
router.get("/:id", GuestHouseController_1.GuestHouseController.getGuestHouseById);
router.post("/", GuestHouseController_1.GuestHouseController.createGuestHouse);
router.put("/:id", GuestHouseController_1.GuestHouseController.updateGuestHouse);
router.delete("/:id", GuestHouseController_1.GuestHouseController.deleteGuestHouse);
router.patch("/:id/amenities", GuestHouseController_1.GuestHouseController.updateAmenities);
router.patch("/:id/status", GuestHouseController_1.GuestHouseController.updateStatus);
// Rooms Sub-Resource CRUD
router.get("/:id/rooms", GuestHouseController_1.GuestHouseController.getRoomsByGuestHouse);
router.post("/:id/rooms", GuestHouseController_1.GuestHouseController.addRoomToGuestHouse);
router.put("/:id/rooms/:roomId", GuestHouseController_1.GuestHouseController.updateRoom);
router.delete("/:id/rooms/:roomId", GuestHouseController_1.GuestHouseController.deleteRoom);
exports.default = router;
