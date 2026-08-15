-- =========================================================================
-- IMMIGRATION AND CITIZENSHIP SERVICES (ICS)
-- Complete PostgreSQL Database Schema DDL Script
-- Compatible with PostgreSQL 13+ (Cloud SQL / Local PostgreSQL)
-- =========================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'officer',
  department VARCHAR(100) NOT NULL DEFAULT 'Immigration Evidence Structuring',
  password_hash TEXT,
  clearances TEXT,
  permission VARCHAR(255) DEFAULT 'View',
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  is_locked BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. VISA RECORDS TABLE
CREATE TABLE IF NOT EXISTS visa_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visa_number VARCHAR(100),
  passport_number VARCHAR(100),
  full_name VARCHAR(255) NOT NULL,
  nationality VARCHAR(100),
  citizenship VARCHAR(100),
  visa_type VARCHAR(100),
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
  created_by VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. EOID RECORDS TABLE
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
  eoid_type VARCHAR(100) NOT NULL DEFAULT 'Normal EOID',
  guardian_id UUID REFERENCES eoid_records(id) ON DELETE SET NULL,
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
  created_by VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. RESIDENCE RECORDS TABLE
CREATE TABLE IF NOT EXISTS residence_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  residence_id_number VARCHAR(100),
  passport_number VARCHAR(100),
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
  created_by VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. ETD RECORDS TABLE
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
  created_by VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. ERITREAN RECORDS TABLE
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
  created_by VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7. ALIEN PASSPORT RECORDS TABLE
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
  created_by VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8. AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255),
  user_name VARCHAR(255) NOT NULL,
  action VARCHAR(100) NOT NULL,
  module VARCHAR(100) NOT NULL,
  details TEXT,
  ip_address VARCHAR(50),
  timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9. RECORD ATTACHMENTS TABLE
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
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
