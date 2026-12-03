import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1793030560214 implements MigrationInterface {
    name = 'InitialSchema1793030560214'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. User table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "user" (
                "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
                "firstName" varchar NOT NULL,
                "lastName" varchar NOT NULL,
                "email" varchar NOT NULL,
                "phone" varchar NOT NULL,
                "role" varchar NOT NULL DEFAULT ('guest'),
                "otpSecret" varchar,
                "otpExpiry" datetime,
                "createdAt" datetime NOT NULL DEFAULT (datetime('now')),
                "updatedAt" datetime NOT NULL DEFAULT (datetime('now')),
                CONSTRAINT "UQ_e12875dfb3b1d92d7d7c5377e22" UNIQUE ("email"),
                CONSTRAINT "UQ_8e1f623798118e629b46a9e6299" UNIQUE ("phone")
            )
        `);

        // 2. RoomCategory table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "room_category" (
                "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
                "name" varchar NOT NULL,
                "description" text NOT NULL,
                "capacity" integer NOT NULL,
                "baseRate" decimal(10,2) NOT NULL,
                "amenities" text,
                "images" text
            )
        `);

        // 3. Room table (references room_category)
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "room" (
                "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
                "roomNumber" varchar NOT NULL,
                "status" varchar NOT NULL DEFAULT ('available'),
                "categoryId" integer,
                CONSTRAINT "FK_714dff0be75b1eee27b381f4c44" FOREIGN KEY ("categoryId") REFERENCES "room_category" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
            )
        `);

        // 4. Booking table (references user and room)
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "booking" (
                "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
                "bookingReference" varchar NOT NULL,
                "checkInDate" date NOT NULL,
                "checkOutDate" date NOT NULL,
                "guests" integer NOT NULL,
                "totalAmount" decimal(10,2) NOT NULL,
                "paymentStatus" varchar NOT NULL DEFAULT ('pending'),
                "razorpayOrderId" varchar,
                "razorpayPaymentId" varchar,
                "createdAt" datetime NOT NULL DEFAULT (datetime('now')),
                "updatedAt" datetime NOT NULL DEFAULT (datetime('now')),
                "userId" integer,
                "roomId" integer,
                CONSTRAINT "UQ_42e9736dacaa1a827c049b46685" UNIQUE ("bookingReference"),
                CONSTRAINT "FK_336b3f4a235460dc93645fbf222" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION,
                CONSTRAINT "FK_769a5e375729258fd0bbfc0a456" FOREIGN KEY ("roomId") REFERENCES "room" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
            )
        `);

        // 5. SiteSetting table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "site_setting" (
                "key" varchar PRIMARY KEY NOT NULL,
                "value" text NOT NULL
            )
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS "booking"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "room"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "room_category"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "user"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "site_setting"`);
    }
}
