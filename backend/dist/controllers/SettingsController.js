"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SettingsController = void 0;
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const data_source_1 = require("../data-source");
const SiteSetting_1 = require("../entities/SiteSetting");
const ALLOWED_MIME_EXT = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif"
};
class SettingsController {
    static getSettings(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const settingsRepo = data_source_1.AppDataSource.getRepository(SiteSetting_1.SiteSetting);
                const settings = yield settingsRepo.find();
                // Convert array of {key, value} to an object {key: value}
                const settingsObject = {};
                settings.forEach(setting => {
                    settingsObject[setting.key] = setting.value;
                });
                res.json(settingsObject);
            }
            catch (error) {
                console.error("Error fetching settings:", error);
                res.status(500).json({ message: "Failed to fetch settings" });
            }
        });
    }
    static updateSettings(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const settingsRepo = data_source_1.AppDataSource.getRepository(SiteSetting_1.SiteSetting);
                const newSettings = req.body; // Expects an object { key: value }
                const keys = Object.keys(newSettings || {});
                for (const key of keys) {
                    let setting = yield settingsRepo.findOneBy({ key });
                    if (!setting) {
                        setting = new SiteSetting_1.SiteSetting();
                        setting.key = key;
                    }
                    setting.value = String((_a = newSettings[key]) !== null && _a !== void 0 ? _a : "");
                    yield settingsRepo.save(setting);
                }
                res.json({ message: "Settings updated successfully" });
            }
            catch (error) {
                console.error("Error updating settings:", error);
                res.status(500).json({ message: "Failed to update settings" });
            }
        });
    }
    static uploadImage(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { dataUrl } = req.body || {};
                if (typeof dataUrl !== "string") {
                    return res.status(400).json({ message: "Missing image dataUrl" });
                }
                const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
                if (!match) {
                    return res.status(400).json({ message: "Invalid image data format" });
                }
                const mime = match[1].toLowerCase();
                const ext = ALLOWED_MIME_EXT[mime];
                if (!ext) {
                    return res.status(400).json({ message: "Unsupported image format. Use JPG, PNG, or WebP." });
                }
                const buffer = Buffer.from(match[2], "base64");
                if (buffer.length > 10 * 1024 * 1024) {
                    return res.status(400).json({ message: "Image exceeds 10 MB limit" });
                }
                const uploadsDir = path_1.default.join(__dirname, "../../uploads");
                if (!fs_1.default.existsSync(uploadsDir)) {
                    fs_1.default.mkdirSync(uploadsDir, { recursive: true });
                }
                const uniqueName = `site-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
                const filePath = path_1.default.join(uploadsDir, uniqueName);
                fs_1.default.writeFileSync(filePath, buffer);
                const baseUrl = `${req.protocol}://${req.get("host")}`;
                return res.json({
                    url: `${baseUrl}/uploads/${uniqueName}`,
                    path: `/uploads/${uniqueName}`
                });
            }
            catch (error) {
                console.error("Error uploading image:", error);
                return res.status(500).json({ message: "Failed to upload image" });
            }
        });
    }
}
exports.SettingsController = SettingsController;
