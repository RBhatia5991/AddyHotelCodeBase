import "reflect-metadata";
import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { AppDataSource } from "./data-source";
import authRoutes from "./routes/auth.routes";
import bookingRoutes from "./routes/booking.routes";
import settingsRoutes from "./routes/settings.routes";
import roomRoutes from "./routes/room.routes";
import adminRoutes from "./routes/admin.routes";
import guestHouseRoutes from "./routes/guestHouse.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import { RoomStatusService } from "./services/RoomStatusService";
import * as dotenv from "dotenv";

dotenv.config({ path: __dirname + '/../.env' });

const app = express();
app.use(cors());
app.use(express.json({ limit: "15mb" }));

const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use("/uploads", express.static(uploadsDir));

app.use("/api/auth", authRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/guest-houses", guestHouseRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.get("/health", (req, res) => {
    res.json({ status: "OK", timestamp: new Date() });
});

const PORT = process.env.PORT || 5000;

AppDataSource.initialize().then(async () => {
    console.log("Database connection established.");

    // Configure SQLite Write-Ahead Logging (WAL) and 10s busy timeout to prevent database locks
    try {
        await AppDataSource.query("PRAGMA journal_mode = WAL;");
        await AppDataSource.query("PRAGMA busy_timeout = 10000;");
        console.log("SQLite WAL mode & 10s busy timeout enabled.");
    } catch (pragmaErr) {
        console.warn("Could not set SQLite pragmas:", pragmaErr);
    }

    // Initial synchronization of room statuses based on today's active bookings
    try {
        await RoomStatusService.syncAllRoomStatuses();
        console.log("Room statuses synchronized with active booking dates.");
    } catch (err) {
        console.error("Failed to sync room statuses on startup:", err);
    }

    // Periodic synchronization every 10 minutes to auto-update statuses across check-in/out boundaries
    setInterval(async () => {
        try {
            await RoomStatusService.syncAllRoomStatuses();
        } catch (err) {
            console.error("Error in periodic room status sync:", err);
        }
    }, 10 * 60 * 1000);

    const server = app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
    server.on('error', (err) => {
        console.error('Server error:', err);
    });
}).catch(error => {
    console.error("Database connection error:", error);
});
