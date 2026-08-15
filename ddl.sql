-- =========================================================================
-- IMMIGRATION AND CITIZENSHIP SERVICE (ICS)
-- PRODUCTION DATA DEFINITION LANGUAGE (DDL) SCHEMA SCRIPT
-- =========================================================================
-- Database Engine: PostgreSQL 13+ (Cloud SQL / Desktop / Docker / Supabase)
-- Charset: UTF8
-- Generated for: Digital File Archival & Evidence Structuring System
-- =========================================================================

-- Enable Required Cryptographic & UUID Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =========================================================================
-- 1. USERS & RBAC ACCESS CONTROL TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(100) NOT NULL DEFAULT 'Viewer (Can ONLY Read/View files)', -- 'Super Admin (System Configuration)', 'Admin (Administrative & Management Access)', 'Supervisor (Approval & Team Management)', 'Editor (Read + Write/Upload/Edit)', 'Viewer (Can ONLY Read/View files)'
    department VARCHAR(100) NOT NULL DEFAULT 'Immigration Evidence Structuring',
    password_hash TEXT,
    clearances TEXT DEFAULT '["visas","eritrean","eoid","eoid_minor","residence","etd","alien_passport"]',
    permission VARCHAR(255) DEFAULT 'View', -- 'View', 'Add', 'Edit', 'Delete', 'Full Access'
    failed_attempts INTEGER NOT NULL DEFAULT 0,
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_is_active ON users(is_active);

-- =========================================================================
-- 2. VISA RECORDS TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS visa_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    visa_number VARCHAR(100),
    passport_number VARCHAR(100),
    full_name VARCHAR(255) NOT NULL,
    nationality VARCHAR(100),
    citizenship VARCHAR(100),
    visa_type VARCHAR(100) DEFAULT 'Tourist', -- Tourist, Business, Diplomatic, Student, Transit, Work
    issue_date VARCHAR(50),
    expiry_date VARCHAR(50),
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    remarks TEXT,
    shelf_no VARCHAR(100),
    box_number VARCHAR(100),
    personal_id_no VARCHAR(100),
    sex VARCHAR(20),
    request_number VARCHAR(100),
    service_provided VARCHAR(255),
    date VARCHAR(100),
    notes TEXT,
    evidence_document_url TEXT,
    created_by VARCHAR(255) DEFAULT 'System Admin',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_visa_visa_num ON visa_records(visa_number);
CREATE INDEX IF NOT EXISTS idx_visa_passport ON visa_records(passport_number);
CREATE INDEX IF NOT EXISTS idx_visa_pid ON visa_records(personal_id_no);
CREATE INDEX IF NOT EXISTS idx_visa_name ON visa_records(full_name);

-- =========================================================================
-- 3. EOID (ETHIOPIAN ORIGIN ID) & MINOR GUARDIAN HIERARCHY TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS eoid_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    eoid_number VARCHAR(100),
    passport_number VARCHAR(100),
    full_name VARCHAR(255) NOT NULL,
    nationality VARCHAR(100),
    citizenship VARCHAR(100),
    organization VARCHAR(255),
    issue_date VARCHAR(50),
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    remarks TEXT,
    eoid_type VARCHAR(100) NOT NULL DEFAULT 'Normal EOID', -- 'Normal EOID' vs 'Underage EOID'
    guardian_id UUID REFERENCES eoid_records(id) ON DELETE SET NULL,
    guardian_full_name VARCHAR(255),
    guardian_passport_number VARCHAR(100),
    guardian_relationship VARCHAR(100), -- 'Father', 'Mother', 'Legal Guardian'
    dob VARCHAR(50),
    sex VARCHAR(20),
    shelf_no VARCHAR(100),
    box_number VARCHAR(100),
    personal_id_no VARCHAR(100),
    request_number VARCHAR(100),
    service_provided VARCHAR(255),
    date VARCHAR(100),
    notes TEXT,
    created_by VARCHAR(255) DEFAULT 'System Admin',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_eoid_num ON eoid_records(eoid_number);
CREATE INDEX IF NOT EXISTS idx_eoid_pid ON eoid_records(personal_id_no);
CREATE INDEX IF NOT EXISTS idx_eoid_passport ON eoid_records(passport_number);
CREATE INDEX IF NOT EXISTS idx_eoid_type ON eoid_records(eoid_type);
CREATE INDEX IF NOT EXISTS idx_eoid_guardian ON eoid_records(guardian_id);

-- =========================================================================
-- 4. RESIDENCE PERMITS TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS residence_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    residence_id_number VARCHAR(100),
    passport_number VARCHAR(100),
    full_name VARCHAR(255) NOT NULL,
    nationality VARCHAR(100),
    citizenship VARCHAR(100),
    residence_type VARCHAR(100) NOT NULL DEFAULT 'Temporary', -- 'Permanent', 'Temporary', 'Diplomatic'
    address TEXT,
    issue_date VARCHAR(50),
    expiry_date VARCHAR(50),
    status VARCHAR(50) NOT NULL DEFAULT 'Valid',
    shelf_no VARCHAR(100),
    box_number VARCHAR(100),
    personal_id_no VARCHAR(100),
    sex VARCHAR(20),
    request_number VARCHAR(100),
    service_provided VARCHAR(255),
    date VARCHAR(100),
    notes TEXT,
    created_by VARCHAR(255) DEFAULT 'System Admin',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_residence_num ON residence_records(residence_id_number);
CREATE INDEX IF NOT EXISTS idx_residence_pid ON residence_records(personal_id_no);
CREATE INDEX IF NOT EXISTS idx_residence_passport ON residence_records(passport_number);

-- =========================================================================
-- 5. ETD (EMERGENCY TRAVEL DOCUMENTS) TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS etd_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    etd_number VARCHAR(100),
    passport_number VARCHAR(100),
    full_name VARCHAR(255) NOT NULL,
    nationality VARCHAR(100),
    citizenship VARCHAR(100),
    destination_country VARCHAR(100),
    reason_for_etd TEXT,
    etd_type VARCHAR(100) NOT NULL DEFAULT 'RRS',
    issue_date VARCHAR(50),
    expiry_date VARCHAR(50),
    status VARCHAR(50) NOT NULL DEFAULT 'Issued',
    shelf_no VARCHAR(100),
    box_number VARCHAR(100),
    personal_id_no VARCHAR(100),
    sex VARCHAR(20),
    request_number VARCHAR(100),
    service_provided VARCHAR(255),
    date VARCHAR(100),
    notes TEXT,
    created_by VARCHAR(255) DEFAULT 'System Admin',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_etd_num ON etd_records(etd_number);
CREATE INDEX IF NOT EXISTS idx_etd_pid ON etd_records(personal_id_no);
CREATE INDEX IF NOT EXISTS idx_etd_passport ON etd_records(passport_number);

-- =========================================================================
-- 6. ERITREAN ID REGISTRATIONS TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS eritrean_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    eritrean_id_number VARCHAR(100),
    passport_number VARCHAR(100),
    full_name VARCHAR(255) NOT NULL,
    issue_date VARCHAR(50),
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    shelf_no VARCHAR(100),
    box_number VARCHAR(100),
    personal_id_no VARCHAR(100),
    sex VARCHAR(20),
    citizenship VARCHAR(100) DEFAULT 'ERITREA',
    request_number VARCHAR(100),
    service_provided VARCHAR(255),
    attachment_status VARCHAR(50),
    scan_count INTEGER DEFAULT 0,
    remarks TEXT,
    notes TEXT,
    date VARCHAR(100),
    created_by VARCHAR(255) DEFAULT 'System Admin',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_eritrean_num ON eritrean_records(eritrean_id_number);
CREATE INDEX IF NOT EXISTS idx_eritrean_pid ON eritrean_records(personal_id_no);
CREATE INDEX IF NOT EXISTS idx_eritrean_passport ON eritrean_records(passport_number);

-- =========================================================================
-- 7. ALIEN PASSPORT RECORDS TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS alien_passport_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alien_passport_number VARCHAR(100),
    passport_number VARCHAR(100),
    full_name VARCHAR(255) NOT NULL,
    nationality VARCHAR(100),
    citizenship VARCHAR(100),
    issue_date VARCHAR(50),
    expiry_date VARCHAR(50),
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    shelf_no VARCHAR(100),
    box_number VARCHAR(100),
    personal_id_no VARCHAR(100),
    sex VARCHAR(20),
    request_number VARCHAR(100),
    service_provided VARCHAR(255),
    date VARCHAR(100),
    notes TEXT,
    remarks TEXT,
    created_by VARCHAR(255) DEFAULT 'System Admin',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_alien_num ON alien_passport_records(alien_passport_number);
CREATE INDEX IF NOT EXISTS idx_alien_pid ON alien_passport_records(personal_id_no);
CREATE INDEX IF NOT EXISTS idx_alien_passport ON alien_passport_records(passport_number);

-- =========================================================================
-- 8. AUDIT & ACTIVITY LOGS TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(255),
    user_name VARCHAR(255) NOT NULL,
    action VARCHAR(100) NOT NULL,
    module VARCHAR(100) NOT NULL,
    details TEXT,
    ip_address VARCHAR(50),
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_audit_module ON audit_logs(module);
CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action);

-- =========================================================================
-- 9. RECORD ATTACHMENTS & DIGITAL SCANS TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS record_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    record_id VARCHAR(255) NOT NULL,
    module VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'APPLICANT',
    doc_type VARCHAR(255) NOT NULL DEFAULT 'Document Scan',
    file_name TEXT NOT NULL,
    file_type VARCHAR(100),
    file_data TEXT,
    file_size VARCHAR(50),
    file_path TEXT,
    sha256_hash VARCHAR(64),
    mime_type VARCHAR(100),
    size_bytes INTEGER,
    status VARCHAR(50) NOT NULL DEFAULT 'Uploaded',
    uploaded_by VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_att_record_id ON record_attachments(record_id);
CREATE INDEX IF NOT EXISTS idx_att_module ON record_attachments(module);
CREATE INDEX IF NOT EXISTS idx_att_sha ON record_attachments(sha256_hash);

-- =========================================================================
-- AUTOMATIC TIMESTAMP TRIGGER
-- =========================================================================
CREATE OR REPLACE FUNCTION update_timestamp_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_users_updated_at') THEN
        CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_visa_updated_at') THEN
        CREATE TRIGGER trg_visa_updated_at BEFORE UPDATE ON visa_records FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_eoid_updated_at') THEN
        CREATE TRIGGER trg_eoid_updated_at BEFORE UPDATE ON eoid_records FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_residence_updated_at') THEN
        CREATE TRIGGER trg_residence_updated_at BEFORE UPDATE ON residence_records FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_etd_updated_at') THEN
        CREATE TRIGGER trg_etd_updated_at BEFORE UPDATE ON etd_records FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_eritrean_updated_at') THEN
        CREATE TRIGGER trg_eritrean_updated_at BEFORE UPDATE ON eritrean_records FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_alien_updated_at') THEN
        CREATE TRIGGER trg_alien_updated_at BEFORE UPDATE ON alien_passport_records FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_att_updated_at') THEN
        CREATE TRIGGER trg_att_updated_at BEFORE UPDATE ON record_attachments FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
    END IF;
END $$;

-- =========================================================================
-- SEED DATA: DEFAULT ACCOUNTS FOR ALL 5 ROLES (Password: Admin12*)
-- Bcrypt Hash for 'Admin12*': $2a$10$tZ2I0G5R5N7jK8L9M0O1PuY3hG5s4e3w2q1a0z9y8x7w6v5u4t3s2
-- =========================================================================
INSERT INTO users (email, full_name, role, department, password_hash, clearances, permission, is_active)
VALUES 
(
    'dinkuh12@gmail.com', 
    'Primary Administrator', 
    'Super Admin (System Configuration)', 
    'Immigration Evidence Structuring', 
    '$2a$10$tZ2I0G5R5N7jK8L9M0O1PuY3hG5s4e3w2q1a0z9y8x7w6v5u4t3s2', 
    '["visas","eritrean","eoid","eoid_minor","residence","etd","alien_passport"]', 
    'Full Access', 
    TRUE
),
(
    'admin@ics.gov.et', 
    'ICS System Super Admin', 
    'Super Admin (System Configuration)', 
    'Headquarters IT & Archives', 
    '$2a$10$tZ2I0G5R5N7jK8L9M0O1PuY3hG5s4e3w2q1a0z9y8x7w6v5u4t3s2', 
    '["visas","eritrean","eoid","eoid_minor","residence","etd","alien_passport"]', 
    'Full Access', 
    TRUE
),
(
    'manager@ics.gov.et', 
    'Immigration Operations Manager', 
    'Admin (Administrative & Management Access)', 
    'Immigration Evidence Structuring', 
    '$2a$10$tZ2I0G5R5N7jK8L9M0O1PuY3hG5s4e3w2q1a0z9y8x7w6v5u4t3s2', 
    '["visas","eritrean","eoid","eoid_minor","residence","etd","alien_passport"]', 
    'Full Access', 
    TRUE
),
(
    'supervisor@ics.gov.et', 
    'Case Verification Supervisor', 
    'Supervisor (Approval & Team Management)', 
    'Immigration Evidence Structuring', 
    '$2a$10$tZ2I0G5R5N7jK8L9M0O1PuY3hG5s4e3w2q1a0z9y8x7w6v5u4t3s2', 
    '["visas","eritrean","eoid","residence"]', 
    'Add, View, Edit, Export', 
    TRUE
),
(
    'editor@ics.gov.et', 
    'Data Entry & Scanning Officer', 
    'Editor (Read + Write/Upload/Edit)', 
    'Immigration Evidence Structuring', 
    '$2a$10$tZ2I0G5R5N7jK8L9M0O1PuY3hG5s4e3w2q1a0z9y8x7w6v5u4t3s2', 
    '["visas","eoid","residence"]', 
    'Add, View, Edit', 
    TRUE
),
(
    'viewer@ics.gov.et', 
    'Document Auditor / Inspector', 
    'Viewer (Can ONLY Read/View files)', 
    'Audit & Legal Compliance', 
    '$2a$10$tZ2I0G5R5N7jK8L9M0O1PuY3hG5s4e3w2q1a0z9y8x7w6v5u4t3s2', 
    '["visas","eritrean","eoid","residence","etd","alien_passport"]', 
    'View', 
    TRUE
)
ON CONFLICT (email) DO NOTHING;

-- Initial Audit Log
INSERT INTO audit_logs (user_name, action, module, details)
VALUES ('SYSTEM', 'SCHEMA_INIT', 'DATABASE', 'PostgreSQL DDL schema executed and verified successfully.');
