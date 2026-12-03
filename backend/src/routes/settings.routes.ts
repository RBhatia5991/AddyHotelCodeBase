import { Router } from "express";
import { SettingsController } from "../controllers/SettingsController";

const router = Router();

router.get("/", SettingsController.getSettings);
router.post("/", SettingsController.updateSettings);
router.post("/upload", SettingsController.uploadImage);

export default router;
