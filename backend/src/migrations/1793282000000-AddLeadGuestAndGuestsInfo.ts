import { MigrationInterface, QueryRunner } from "typeorm";

export class AddLeadGuestAndGuestsInfo1793282000000 implements MigrationInterface {
    name = 'AddLeadGuestAndGuestsInfo1793282000000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. Add lead guest identification columns to user table if not present
        const hasIdType = await queryRunner.hasColumn("user", "idType");
        if (!hasIdType) {
            await queryRunner.query(`ALTER TABLE "user" ADD COLUMN "idType" varchar`);
        }

        const hasIdNumber = await queryRunner.hasColumn("user", "idNumber");
        if (!hasIdNumber) {
            await queryRunner.query(`ALTER TABLE "user" ADD COLUMN "idNumber" varchar`);
        }

        // 2. Create guests_info table with One-to-Many mapping to user
        await queryRunner.query(`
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
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS "guests_info"`);
        // SQLite doesn't natively drop columns without recreating tables in older versions,
        // but dropping the table guests_info is sufficient for rollback.
    }
}
