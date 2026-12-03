-- ============================================================================
-- DOWN MIGRATION (ROLLBACK): Drop guest house details and audit logs
-- ============================================================================

DROP INDEX IF EXISTS "idx_audit_log_entity";
DROP INDEX IF EXISTS "idx_booking_payment_status";
DROP INDEX IF EXISTS "idx_room_category";
DROP INDEX IF EXISTS "idx_room_guest_house";
DROP INDEX IF EXISTS "idx_guest_house_status";
DROP INDEX IF EXISTS "idx_guest_house_city";

DROP TABLE IF EXISTS "audit_log";
DROP TABLE IF EXISTS "m_guest_house_details";

-- In SQLite, to completely drop added columns from room and booking if needed:
-- (Standard SQLite versions prior to 3.35 recreate tables; modern SQLite supports DROP COLUMN)
-- The statements below safely reset the foreign key reference
UPDATE "room" SET "guest_house_id" = NULL;
