"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const SettingsController_1 = require("../controllers/SettingsController");
const router = (0, express_1.Router)();
router.get("/", SettingsController_1.SettingsController.getSettings);
router.post("/", SettingsController_1.SettingsController.updateSettings);
router.post("/upload", SettingsController_1.SettingsController.uploadImage);
exports.default = router;
