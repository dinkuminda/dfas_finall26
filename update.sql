-- =========================================================================
-- IMMIGRATION AND CITIZENSHIP SERVICE (ICS)
-- DATABASE SCHEMA MIGRATION & UPDATE SQL SCRIPT
-- =========================================================================
-- Target Table: eoid_records (Ethiopian Origin ID / Yellow Card)
-- Engine: PostgreSQL 13+ (Cloud SQL / Docker / Desktop / Supabase)
-- Purpose: Safely update existing databases to the latest EOID schema
--          without losing existing data or attachments.
-- =========================================================================

-- Enable required cryptographic and UUID extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -------------------------------------------------------------------------
-- 1. SAFE IDEMPOTENT SCHEMA UPDATE (ALTER TABLE)
-- -------------------------------------------------------------------------

-- Ensure base table exists
CREATE TABLE IF NOT EXISTS eoid_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Add all required schema columns if they do not already exist
ALTER TABLE eoid_records 
    ADD COLUMN IF NOT EXISTS eoid_number VARCHAR(100),
    ADD COLUMN IF NOT EXISTS passport_number VARCHAR(100),
    ADD COLUMN IF NOT EXISTS nationality VARCHAR(100),
    ADD COLUMN IF NOT EXISTS citizenship VARCHAR(100),
    ADD COLUMN IF NOT EXISTS organization VARCHAR(255),
    ADD COLUMN IF NOT EXISTS issue_date VARCHAR(50),
    ADD COLUMN IF NOT EXISTS status VARCHAR(50) NOT NULL DEFAULT 'Active',
    ADD COLUMN IF NOT EXISTS remarks TEXT,
    ADD COLUMN IF NOT EXISTS eoid_type VARCHAR(100) NOT NULL DEFAULT 'Normal EOID',
    ADD COLUMN IF NOT EXISTS guardian_id UUID REFERENCES eoid_records(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS guardian_full_name VARCHAR(255),
    ADD COLUMN IF NOT EXISTS guardian_passport_number VARCHAR(100),
    ADD COLUMN IF NOT EXISTS guardian_relationship VARCHAR(100),
    ADD COLUMN IF NOT EXISTS dob VARCHAR(50),
    ADD COLUMN IF NOT EXISTS sex VARCHAR(20),
    ADD COLUMN IF NOT EXISTS shelf_no VARCHAR(100),
    ADD COLUMN IF NOT EXISTS box_number VARCHAR(100),
    ADD COLUMN IF NOT EXISTS personal_id_no VARCHAR(100),
    ADD COLUMN IF NOT EXISTS request_number VARCHAR(100),
    ADD COLUMN IF NOT EXISTS service_provided VARCHAR(255),
    ADD COLUMN IF NOT EXISTS date VARCHAR(100),
    ADD COLUMN IF NOT EXISTS notes TEXT,
    ADD COLUMN IF NOT EXISTS created_by VARCHAR(255) DEFAULT 'System Admin';

-- -------------------------------------------------------------------------
-- 2. PERFORMANCE INDEXES
-- -------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_eoid_number ON eoid_records(eoid_number);
CREATE INDEX IF NOT EXISTS idx_eoid_passport ON eoid_records(passport_number);
CREATE INDEX IF NOT EXISTS idx_eoid_pid ON eoid_records(personal_id_no);
CREATE INDEX IF NOT EXISTS idx_eoid_name ON eoid_records(full_name);
CREATE INDEX IF NOT EXISTS idx_eoid_guardian ON eoid_records(guardian_id);
CREATE INDEX IF NOT EXISTS idx_eoid_type ON eoid_records(eoid_type);
CREATE INDEX IF NOT EXISTS idx_eoid_status ON eoid_records(status);
CREATE INDEX IF NOT EXISTS idx_eoid_shelf_box ON eoid_records(shelf_no, box_number);

-- -------------------------------------------------------------------------
-- 3. AUTOMATIC UPDATED_AT TRIGGER FUNCTION
-- -------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION update_timestamp_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS trg_update_eoid_timestamp ON eoid_records;
CREATE TRIGGER trg_update_eoid_timestamp
    BEFORE UPDATE ON eoid_records
    FOR EACH ROW
    EXECUTE FUNCTION update_timestamp_column();

-- -------------------------------------------------------------------------
-- 4. EXAMPLE DML: RECORD UPDATE STATEMENT
-- -------------------------------------------------------------------------
-- UPDATE eoid_records
-- SET 
--     eoid_number = 'EOID-100234',
--     passport_number = 'EP0192837',
--     full_name = 'ABEBE BEKELE',
--     nationality = 'ETHIOPIAN',
--     citizenship = 'UNITED STATES',
--     organization = 'Diaspora Association',
--     issue_date = '2026-08-18',
--     status = 'Active',
--     remarks = 'Standard verified renewal',
--     eoid_type = 'Normal EOID',
--     dob = '1985-05-12',
--     sex = 'M',
--     shelf_no = 'Shelf A3',
--     box_number = 'EOID-B1-02',
--     personal_id_no = 'PID-EOID-100002',
--     request_number = 'REQ-00122',
--     service_provided = 'EOID Issuance',
--     date = '2026-08-18',
--     notes = 'Physical documents archived in Shelf A3 / Box EOID-B1-02',
--     updated_at = CURRENT_TIMESTAMP
-- WHERE id = '<RECORD_UUID>';
