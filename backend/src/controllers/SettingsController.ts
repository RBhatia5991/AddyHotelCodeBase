import { Request, Response } from "express";
import path from "path";
import fs from "fs";
import { AppDataSource } from "../data-source";
import { SiteSetting } from "../entities/SiteSetting";

const ALLOWED_MIME_EXT: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif"
};

export class SettingsController {
    static async getSettings(req: Request, res: Response) {
        try {
            const settingsRepo = AppDataSource.getRepository(SiteSetting);
            const settings = await settingsRepo.find();

            // Convert array of {key, value} to an object {key: value}
            const settingsObject: Record<string, string> = {};
            settings.forEach(setting => {
                settingsObject[setting.key] = setting.value;
            });

            res.json(settingsObject);
        } catch (error) {
            console.error("Error fetching settings:", error);
            res.status(500).json({ message: "Failed to fetch settings" });
        }
    }

    static async updateSettings(req: Request, res: Response) {
        try {
            const settingsRepo = AppDataSource.getRepository(SiteSetting);
            const newSettings = req.body; // Expects an object { key: value }

            const keys = Object.keys(newSettings || {});
            for (const key of keys) {
                let setting = await settingsRepo.findOneBy({ key });
                if (!setting) {
                    setting = new SiteSetting();
                    setting.key = key;
                }
                setting.value = String(newSettings[key] ?? "");
                await settingsRepo.save(setting);
            }

            res.json({ message: "Settings updated successfully" });
        } catch (error) {
            console.error("Error updating settings:", error);
            res.status(500).json({ message: "Failed to update settings" });
        }
    }

    static async uploadImage(req: Request, res: Response) {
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

            const uploadsDir = path.join(__dirname, "../../uploads");
            if (!fs.existsSync(uploadsDir)) {
                fs.mkdirSync(uploadsDir, { recursive: true });
            }

            const uniqueName = `site-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
            const filePath = path.join(uploadsDir, uniqueName);
            fs.writeFileSync(filePath, buffer);

            const baseUrl = `${req.protocol}://${req.get("host")}`;
            return res.json({
                url: `${baseUrl}/uploads/${uniqueName}`,
                path: `/uploads/${uniqueName}`
            });
        } catch (error) {
            console.error("Error uploading image:", error);
            return res.status(500).json({ message: "Failed to upload image" });
        }
    }
}
