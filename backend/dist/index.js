"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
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
require("reflect-metadata");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const data_source_1 = require("./data-source");
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const booking_routes_1 = __importDefault(require("./routes/booking.routes"));
const settings_routes_1 = __importDefault(require("./routes/settings.routes"));
const room_routes_1 = __importDefault(require("./routes/room.routes"));
const admin_routes_1 = __importDefault(require("./routes/admin.routes"));
const guestHouse_routes_1 = __importDefault(require("./routes/guestHouse.routes"));
const dashboard_routes_1 = __importDefault(require("./routes/dashboard.routes"));
const RoomStatusService_1 = require("./services/RoomStatusService");
const dotenv = __importStar(require("dotenv"));
dotenv.config({ path: __dirname + '/../.env' });
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json({ limit: "15mb" }));
const uploadsDir = path_1.default.join(__dirname, "../uploads");
if (!fs_1.default.existsSync(uploadsDir)) {
    fs_1.default.mkdirSync(uploadsDir, { recursive: true });
}
app.use("/uploads", express_1.default.static(uploadsDir));
app.use("/api/auth", auth_routes_1.default);
app.use("/api/bookings", booking_routes_1.default);
app.use("/api/settings", settings_routes_1.default);
app.use("/api/rooms", room_routes_1.default);
app.use("/api/admin", admin_routes_1.default);
app.use("/api/guest-houses", guestHouse_routes_1.default);
app.use("/api/dashboard", dashboard_routes_1.default);
app.get("/health", (req, res) => {
    res.json({ status: "OK", timestamp: new Date() });
});
const PORT = process.env.PORT || 5000;
data_source_1.AppDataSource.initialize().then(() => __awaiter(void 0, void 0, void 0, function* () {
    console.log("Database connection established.");
    // Configure SQLite Write-Ahead Logging (WAL) and 10s busy timeout to prevent database locks
    try {
        yield data_source_1.AppDataSource.query("PRAGMA journal_mode = WAL;");
        yield data_source_1.AppDataSource.query("PRAGMA busy_timeout = 10000;");
        console.log("SQLite WAL mode & 10s busy timeout enabled.");
    }
    catch (pragmaErr) {
        console.warn("Could not set SQLite pragmas:", pragmaErr);
    }
    // Initial synchronization of room statuses based on today's active bookings
    try {
        yield RoomStatusService_1.RoomStatusService.syncAllRoomStatuses();
        console.log("Room statuses synchronized with active booking dates.");
    }
    catch (err) {
        console.error("Failed to sync room statuses on startup:", err);
    }
    // Periodic synchronization every 10 minutes to auto-update statuses across check-in/out boundaries
    setInterval(() => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield RoomStatusService_1.RoomStatusService.syncAllRoomStatuses();
        }
        catch (err) {
            console.error("Error in periodic room status sync:", err);
        }
    }), 10 * 60 * 1000);
    const server = app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
    server.on('error', (err) => {
        console.error('Server error:', err);
    });
})).catch(error => {
    console.error("Database connection error:", error);
});
