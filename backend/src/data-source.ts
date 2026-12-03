import "reflect-metadata";
import { DataSource } from "typeorm";
import { User } from "./entities/User";
import { RoomCategory } from "./entities/RoomCategory";
import { Room } from "./entities/Room";
import { Booking } from "./entities/Booking";
import { SiteSetting } from "./entities/SiteSetting";
import { GuestInfo } from "./entities/GuestInfo";
import { GuestHouseDetails } from "./entities/GuestHouseDetails";
import { AuditLog } from "./entities/AuditLog";
import { SubAdminAssignment } from "./entities/SubAdminAssignment";
import * as dotenv from "dotenv";

dotenv.config({ path: __dirname + '/../.env' });

export const AppDataSource = new DataSource({
    type: "sqlite" as any,
    database: process.env.DB_DATABASE || "database.sqlite",
    synchronize: false,
    logging: false,
    entities: [User, RoomCategory, Room, Booking, SiteSetting, GuestInfo, GuestHouseDetails, AuditLog, SubAdminAssignment],
    migrations: [__dirname + "/migrations/*.{ts,js}"],
    subscribers: [],
});
