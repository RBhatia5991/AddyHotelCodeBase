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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const User_1 = require("./entities/User");
const RoomCategory_1 = require("./entities/RoomCategory");
const Room_1 = require("./entities/Room");
const Booking_1 = require("./entities/Booking");
const SiteSetting_1 = require("./entities/SiteSetting");
const GuestInfo_1 = require("./entities/GuestInfo");
const GuestHouseDetails_1 = require("./entities/GuestHouseDetails");
const AuditLog_1 = require("./entities/AuditLog");
const SubAdminAssignment_1 = require("./entities/SubAdminAssignment");
const dotenv = __importStar(require("dotenv"));
dotenv.config({ path: __dirname + '/../.env' });
exports.AppDataSource = new typeorm_1.DataSource({
    type: "sqlite",
    database: process.env.DB_DATABASE || "database.sqlite",
    synchronize: false,
    logging: false,
    entities: [User_1.User, RoomCategory_1.RoomCategory, Room_1.Room, Booking_1.Booking, SiteSetting_1.SiteSetting, GuestInfo_1.GuestInfo, GuestHouseDetails_1.GuestHouseDetails, AuditLog_1.AuditLog, SubAdminAssignment_1.SubAdminAssignment],
    migrations: [__dirname + "/migrations/*.{ts,js}"],
    subscribers: [],
});
