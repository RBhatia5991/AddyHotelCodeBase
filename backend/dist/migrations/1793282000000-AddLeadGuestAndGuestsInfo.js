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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddLeadGuestAndGuestsInfo1793282000000 = void 0;
class AddLeadGuestAndGuestsInfo1793282000000 {
    constructor() {
        this.name = 'AddLeadGuestAndGuestsInfo1793282000000';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            // 1. Add lead guest identification columns to user table if not present
            const hasIdType = yield queryRunner.hasColumn("user", "idType");
            if (!hasIdType) {
                yield queryRunner.query(`ALTER TABLE "user" ADD COLUMN "idType" varchar`);
            }
            const hasIdNumber = yield queryRunner.hasColumn("user", "idNumber");
            if (!hasIdNumber) {
                yield queryRunner.query(`ALTER TABLE "user" ADD COLUMN "idNumber" varchar`);
            }
            // 2. Create guests_info table with One-to-Many mapping to user
            yield queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "guests_info" (
                "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
                "fullName" varchar NOT NULL,
                "phone" varchar,
                "email" varchar,
                "idType" varchar NOT NULL,
                "idNumber" varchar NOT NULL,
                "createdAt" datetime NOT NULL DEFAULT (datetime('now')),
                "updatedAt" datetime NOT NULL DEFAULT (datetime('now')),
                "userId" integer,
                "bookingId" integer,
                CONSTRAINT "FK_guests_info_user" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE NO ACTION,
                CONSTRAINT "FK_guests_info_booking" FOREIGN KEY ("bookingId") REFERENCES "booking" ("id") ON DELETE CASCADE ON UPDATE NO ACTION
            )
        `);
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.query(`DROP TABLE IF EXISTS "guests_info"`);
            // SQLite doesn't natively drop columns without recreating tables in older versions,
            // but dropping the table guests_info is sufficient for rollback.
        });
    }
}
exports.AddLeadGuestAndGuestsInfo1793282000000 = AddLeadGuestAndGuestsInfo1793282000000;
