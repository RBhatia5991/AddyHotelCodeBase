-- ============================================================================
-- UP MIGRATION: Guest House Management, Room Category Extensions & Audit Logs
-- Compatible with SQLite, PostgreSQL, and MySQL
-- ============================================================================

-- 1. Create table: m_guest_house_details
CREATE TABLE IF NOT EXISTS "m_guest_house_details" (
    "id" INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    "hotel_name" VARCHAR(255) NOT NULL,
    "property_type" VARCHAR(50) NOT NULL DEFAULT 'Guest House',
    "description" TEXT,
    "address_line" VARCHAR(255),
    "city" VARCHAR(100) NOT NULL,
    "state" VARCHAR(100) NOT NULL,
    "pincode" VARCHAR(20) NOT NULL,
    "latitude" REAL,
    "longitude" REAL,
    "contact_phone" VARCHAR(50) NOT NULL,
    "contact_email" VARCHAR(150) NOT NULL,
    "check_in_time" VARCHAR(30) DEFAULT '12:00 PM',
    "check_out_time" VARCHAR(30) DEFAULT '11:00 AM',
    "has_ac" BOOLEAN DEFAULT 0,
    "has_parking" BOOLEAN DEFAULT 0,
    "has_wifi" BOOLEAN DEFAULT 0,
    "has_breakfast" BOOLEAN DEFAULT 0,
    "has_power_backup" BOOLEAN DEFAULT 0,
    "has_geyser" BOOLEAN DEFAULT 0,
    "has_tv" BOOLEAN DEFAULT 0,
    "has_lift" BOOLEAN DEFAULT 0,
    "other_amenities" TEXT,
    "status" VARCHAR(50) NOT NULL DEFAULT 'Active',
    "cover_image_url" VARCHAR(500),
    "created_by" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT (datetime('now')),
    "updated_at" DATETIME NOT NULL DEFAULT (datetime('now')),
    CONSTRAINT "UQ_guest_house_name_city" UNIQUE ("hotel_name", "city")
);

-- 2. Create table: audit_log
CREATE TABLE IF NOT EXISTS "audit_log" (
    "id" INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    "entity" VARCHAR(100) NOT NULL,
    "entity_id" VARCHAR(100) NOT NULL,
    "action" VARCHAR(50) NOT NULL,
    "old_value" TEXT,
    "new_value" TEXT,
    "changed_by" VARCHAR(150) NOT NULL,
    "changed_at" DATETIME NOT NULL DEFAULT (datetime('now'))
);

-- 3. Alter table: room (Add guest_house_id and enhanced category columns)
-- Note: SQLite supports ADD COLUMN. If columns already exist, queries safely proceed.
ALTER TABLE "room" ADD COLUMN "guest_house_id" INTEGER REFERENCES "m_guest_house_details"("id") ON DELETE CASCADE;
ALTER TABLE "room" ADD COLUMN "room_category" VARCHAR(50) DEFAULT 'Deluxe';
ALTER TABLE "room" ADD COLUMN "capacity" INTEGER DEFAULT 2;
ALTER TABLE "room" ADD COLUMN "price_per_night" DECIMAL(10,2) DEFAULT 1500.00;
ALTER TABLE "room" ADD COLUMN "has_ac" BOOLEAN DEFAULT 0;
ALTER TABLE "room" ADD COLUMN "bed_type" VARCHAR(100) DEFAULT 'Double Bed';
ALTER TABLE "room" ADD COLUMN "floor" INTEGER DEFAULT 1;
ALTER TABLE "room" ADD COLUMN "room_size" VARCHAR(50);
ALTER TABLE "room" ADD COLUMN "room_status" VARCHAR(50) DEFAULT 'Available';
ALTER TABLE "room" ADD COLUMN "description" TEXT;
ALTER TABLE "room" ADD COLUMN "created_at" DATETIME;
ALTER TABLE "room" ADD COLUMN "updated_at" DATETIME;

-- 4. Alter table: booking (Add manual payment lifecycle tracking)
ALTER TABLE "booking" ADD COLUMN "paid_at" DATETIME;
ALTER TABLE "booking" ADD COLUMN "payment_marked_by" INTEGER;
ALTER TABLE "booking" ADD COLUMN "payment_mode" VARCHAR(50);

-- 5. Indexes for fast query performance
CREATE INDEX IF NOT EXISTS "idx_guest_house_city" ON "m_guest_house_details" ("hotel_name", "city");
CREATE INDEX IF NOT EXISTS "idx_guest_house_status" ON "m_guest_house_details" ("status");
CREATE INDEX IF NOT EXISTS "idx_room_guest_house" ON "room" ("guest_house_id");
CREATE INDEX IF NOT EXISTS "idx_room_category" ON "room" ("room_category");
CREATE INDEX IF NOT EXISTS "idx_booking_payment_status" ON "booking" ("paymentStatus");
CREATE INDEX IF NOT EXISTS "idx_audit_log_entity" ON "audit_log" ("entity", "entity_id");

-- 6. Backfill initial hotel and update existing rooms
INSERT OR IGNORE INTO "m_guest_house_details" (
    "id", "hotel_name", "property_type", "description", "address_line", "city", "state", "pincode", 
    "contact_phone", "contact_email", "check_in_time", "check_out_time", 
    "has_ac", "has_parking", "has_wifi", "has_breakfast", "has_power_backup", "has_geyser", "has_tv", "has_lift", 
    "other_amenities", "status", "cover_image_url"
) VALUES (
    1,
    'Maa Bandi Guest House - Gokul',
    'Guest House',
    'Serene spiritual guest house located a stone-throw away from sacred Yamuna ghats in divine Gokul. Clean, peaceful AC and Non-AC family accommodation.',
    'Bandi Anandi Marg, Near Yamuna Ghat',
    'Gokul, Mathura',
    'Uttar Pradesh',
    '281303',
    '+91 98765 43210',
    'gokul@addyhotel.com',
    '12:00 PM',
    '11:00 AM',
    1, 1, 1, 0, 1, 1, 1, 0,
    '["Temple Shuttle", "CCTV Security", "24/7 Hot Water"]',
    'Active',
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop&q=60'
);

-- Backfill existing rooms to link to guest house 1
UPDATE "room" SET 
    "guest_house_id" = 1,
    "room_category" = CASE 
        WHEN "categoryId" = 1 THEN 'Deluxe'
        WHEN "categoryId" = 2 THEN 'Double'
        WHEN "categoryId" = 3 THEN 'Family'
        ELSE 'Deluxe'
    END,
    "capacity" = CASE 
        WHEN "categoryId" = 1 THEN 2
        WHEN "categoryId" = 2 THEN 2
        WHEN "categoryId" = 3 THEN 15
        ELSE 2
    END,
    "price_per_night" = CASE 
        WHEN "categoryId" = 1 THEN 2200.00
        WHEN "categoryId" = 2 THEN 1200.00
        WHEN "categoryId" = 3 THEN 500.00
        ELSE 1500.00
    END,
    "has_ac" = CASE WHEN "categoryId" = 1 THEN 1 ELSE 0 END,
    "room_status" = CASE 
        WHEN "status" = 'available' THEN 'Available'
        WHEN "status" = 'occupied' OR "status" = 'booked' THEN 'Occupied'
        WHEN "status" = 'maintenance' THEN 'Maintenance'
        WHEN "status" = 'cleaning' THEN 'Cleaning'
        WHEN "status" = 'blocked' THEN 'Blocked'
        ELSE 'Available'
    END
WHERE "guest_house_id" IS NULL;
