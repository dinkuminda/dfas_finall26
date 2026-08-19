-- =========================================================================
-- IMMIGRATION AND CITIZENSHIP SERVICE (ICS)
-- PRODUCTION DATA DEFINITION LANGUAGE (DDL) SCHEMA SCRIPT
-- =========================================================================
-- Database Engine: PostgreSQL 13+ (Cloud SQL / Desktop / Docker / Supabase)
-- Charset: UTF8
-- Generated for: Digital File Archival & Evidence Structuring System (ICS-DFAS)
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
    role VARCHAR(100) NOT NULL DEFAULT 'Viewer (Can ONLY Read/View files)',
    department VARCHAR(100) NOT NULL DEFAULT 'Immigration Evidence Structuring',
    password_hash TEXT,
    clearances TEXT DEFAULT '["visas","eritrean","eoid","eoid_minor","residence","residence_cancellation","etd","alien_passport"]',
    permission VARCHAR(255) DEFAULT 'View',
    failed_attempts INTEGER NOT NULL DEFAULT 0,
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_is_active ON users(is_active);

-- =========================================================================
-- 2. VISA RECORDS TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS visa_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    visa_number VARCHAR(100),
    passport_number VARCHAR(100),
    first_name VARCHAR(100),
    middle_name VARCHAR(100),
    last_name VARCHAR(100),
    full_name VARCHAR(255) NOT NULL,
    nationality VARCHAR(100),
    citizenship VARCHAR(100),
    visa_type VARCHAR(100) DEFAULT 'Tourist',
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
CREATE INDEX IF NOT EXISTS idx_visa_shelf_box ON visa_records(shelf_no, box_number);

-- =========================================================================
-- 3. EOID (ETHIOPIAN ORIGIN ID) & MINOR GUARDIAN HIERARCHY TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS eoid_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    eoid_number VARCHAR(100),
    passport_number VARCHAR(100),
    first_name VARCHAR(100),
    middle_name VARCHAR(100),
    last_name VARCHAR(100),
    full_name VARCHAR(255) NOT NULL,
    nationality VARCHAR(100),
    citizenship VARCHAR(100),
    organization VARCHAR(255),
    issue_date VARCHAR(50),
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    remarks TEXT,
    eoid_type VARCHAR(100) NOT NULL DEFAULT 'Normal',
    guardian_id UUID REFERENCES eoid_records(id) ON DELETE SET NULL,
    guardian_first_name VARCHAR(100),
    guardian_middle_name VARCHAR(100),
    guardian_last_name VARCHAR(100),
    guardian_full_name VARCHAR(255),
    guardian_passport_number VARCHAR(100),
    guardian_relationship VARCHAR(100),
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

CREATE INDEX IF NOT EXISTS idx_eoid_number ON eoid_records(eoid_number);
CREATE INDEX IF NOT EXISTS idx_eoid_passport ON eoid_records(passport_number);
CREATE INDEX IF NOT EXISTS idx_eoid_name ON eoid_records(full_name);
CREATE INDEX IF NOT EXISTS idx_eoid_guardian ON eoid_records(guardian_id);
CREATE INDEX IF NOT EXISTS idx_eoid_type ON eoid_records(eoid_type);
CREATE INDEX IF NOT EXISTS idx_eoid_shelf_box ON eoid_records(shelf_no, box_number);

-- =========================================================================
-- 4. RESIDENCE ID & PERMIT RECORDS TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS residence_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    residence_id_number VARCHAR(100),
    passport_number VARCHAR(100),
    first_name VARCHAR(100),
    middle_name VARCHAR(100),
    last_name VARCHAR(100),
    full_name VARCHAR(255) NOT NULL,
    nationality VARCHAR(100),
    citizenship VARCHAR(100),
    residence_type VARCHAR(100) NOT NULL DEFAULT 'Temporary',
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

CREATE INDEX IF NOT EXISTS idx_residence_number ON residence_records(residence_id_number);
CREATE INDEX IF NOT EXISTS idx_residence_passport ON residence_records(passport_number);
CREATE INDEX IF NOT EXISTS idx_residence_name ON residence_records(full_name);
CREATE INDEX IF NOT EXISTS idx_residence_shelf_box ON residence_records(shelf_no, box_number);

-- =========================================================================
-- 5. RESIDENCE CANCELLATION RECORDS TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS residence_cancellation_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shelf_no VARCHAR(100),
    box_number VARCHAR(100),
    first_name VARCHAR(100),
    middle_name VARCHAR(100),
    last_name VARCHAR(100),
    full_name VARCHAR(255) NOT NULL,
    citizenship VARCHAR(100),
    nationality VARCHAR(100),
    sex VARCHAR(20),
    date_of_record VARCHAR(100),
    birth_date VARCHAR(100),
    personal_id_no VARCHAR(100),
    request_number VARCHAR(100),
    service_type VARCHAR(100) DEFAULT 'Residence ID Cancellation',
    service_provided VARCHAR(255) DEFAULT 'Residence ID Cancellation',
    status VARCHAR(50) NOT NULL DEFAULT 'Cancelled',
    notes TEXT,
    remarks TEXT,
    created_by VARCHAR(255) DEFAULT 'System Admin',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_residence_cancel_req ON residence_cancellation_records(request_number);
CREATE INDEX IF NOT EXISTS idx_residence_cancel_name ON residence_cancellation_records(full_name);
CREATE INDEX IF NOT EXISTS idx_residence_cancel_pid ON residence_cancellation_records(personal_id_no);
CREATE INDEX IF NOT EXISTS idx_residence_cancel_shelf_box ON residence_cancellation_records(shelf_no, box_number);

-- =========================================================================
-- 6. EMERGENCY TRAVEL DOCUMENTS (ETD) TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS etd_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    etd_number VARCHAR(100),
    passport_number VARCHAR(100),
    first_name VARCHAR(100),
    middle_name VARCHAR(100),
    last_name VARCHAR(100),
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

CREATE INDEX IF NOT EXISTS idx_etd_number ON etd_records(etd_number);
CREATE INDEX IF NOT EXISTS idx_etd_passport ON etd_records(passport_number);
CREATE INDEX IF NOT EXISTS idx_etd_name ON etd_records(full_name);
CREATE INDEX IF NOT EXISTS idx_etd_shelf_box ON etd_records(shelf_no, box_number);

-- =========================================================================
-- 7. ERITREAN ID REGISTRY TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS eritrean_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    eritrean_id_number VARCHAR(100),
    passport_number VARCHAR(100),
    first_name VARCHAR(100),
    middle_name VARCHAR(100),
    last_name VARCHAR(100),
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

CREATE INDEX IF NOT EXISTS idx_eritrean_id_num ON eritrean_records(eritrean_id_number);
CREATE INDEX IF NOT EXISTS idx_eritrean_passport ON eritrean_records(passport_number);
CREATE INDEX IF NOT EXISTS idx_eritrean_name ON eritrean_records(full_name);
CREATE INDEX IF NOT EXISTS idx_eritrean_pid ON eritrean_records(personal_id_no);
CREATE INDEX IF NOT EXISTS idx_eritrean_shelf_box ON eritrean_records(shelf_no, box_number);

-- =========================================================================
-- 8. ALIEN PASSPORT REGISTRY TABLE
-- =========================================================================
CREATE TABLE IF NOT EXISTS alien_passport_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alien_passport_number VARCHAR(100),
    passport_number VARCHAR(100),
    first_name VARCHAR(100),
    middle_name VARCHAR(100),
    last_name VARCHAR(100),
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

CREATE INDEX IF NOT EXISTS idx_alien_pass_num ON alien_passport_records(alien_passport_number);
CREATE INDEX IF NOT EXISTS idx_alien_passport ON alien_passport_records(passport_number);
CREATE INDEX IF NOT EXISTS idx_alien_name ON alien_passport_records(full_name);
CREATE INDEX IF NOT EXISTS idx_alien_shelf_box ON alien_passport_records(shelf_no, box_number);

-- =========================================================================
-- 9. AUDIT LOGS TABLE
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
-- 10. RECORD ATTACHMENTS & DIGITAL EVIDENCE MATRIX TABLE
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
    uploaded_by VARCHAR(255) DEFAULT 'System Admin',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_attachments_rec_id ON record_attachments(record_id);
CREATE INDEX IF NOT EXISTS idx_attachments_module ON record_attachments(module);
CREATE INDEX IF NOT EXISTS idx_attachments_sha ON record_attachments(sha256_hash);

-- =========================================================================
-- 11. AUTOMATED UPDATED_AT TRIGGER FUNCTION
-- =========================================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
    t text;
BEGIN
    FOR t IN 
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN ('users', 'visa_records', 'eoid_records', 'residence_records', 'residence_cancellation_records', 'etd_records', 'eritrean_records', 'alien_passport_records', 'record_attachments')
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON %I;', t, t);
        EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();', t, t);
    END LOOP;
END;
$$;

-- =========================================================================
-- 12. SEED DEFAULT USERS
-- =========================================================================
INSERT INTO users (email, full_name, role, department, clearances, permission)
VALUES 
  ('admin@ics.gov.et', 'Primary System Administrator', 'Super Admin (System Configuration)', 'ICT & Archival Directorate', '["visas","eritrean","eoid","eoid_minor","residence","residence_cancellation","etd","alien_passport"]', 'Full Access'),
  ('supervisor@ics.gov.et', 'Records Supervisor', 'Supervisor (Approval & Team Management)', 'Immigration Evidence Structuring', '["visas","eritrean","eoid","residence","residence_cancellation","etd","alien_passport"]', 'Add, Edit, View'),
  ('officer@ics.gov.et', 'Archive Ingestion Officer', 'Editor (Read + Write/Upload/Edit)', 'Registry Archive Unit', '["visas","eritrean","eoid","residence","etd"]', 'Add, Edit, View')
ON CONFLICT (email) DO NOTHING;
