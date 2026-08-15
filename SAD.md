# Software Architecture Document (SAD)
**Project:** Immigration and Citizenship Service (ICS) — Digital File Archival & Evidence Structuring System  
**Classification:** Government / Enterprise Production Architecture  
**Target Environment:** Cloud Run Containers / On-Premise & Desktop PostgreSQL / Supabase  
**Document Version:** 2.1.0  
**Last Updated:** 2026-08-15  

---

## 1. Executive Summary & Architectural Goals

The **ICS Digital File Archival & Evidence Structuring System** is a unified, high-security digital registry and evidence structuring platform designed for national immigration and citizenship authorities. The platform automates the transformation of physical document dossiers into structured, indexed, and cross-referenced relational records.

### 1.1 Key Architectural Principles
1. **Zero-Data-Loss Architecture:** Multi-tier persistence ensuring all records, document scans, and lineage logs are written atomically with cryptographic SHA-256 hashes.
2. **5-Tier Role-Based Access Control (RBAC):** Strict segregation of duties across system configuration, administrative management, supervision, data entry, and audit review.
3. **Dual PostgreSQL Execution Mode:** Production support for Cloud SQL PostgreSQL, local desktop PostgreSQL (Port 5432), and zero-config in-memory fallback for high availability.
4. **AI-Assisted OCR & Evidence Extraction:** Multimodal vision processing via Gemini API with human-in-the-loop validation for all extracted personal identification numbers (PID), serials, and shelf/box archive coordinates.
5. **Familial Hierarchy & Linking:** Native parent/child and guardian linkage for minors and dependents across Ethiopian Origin ID (EOID), Alien Passports, and Residence permits.

---

## 2. System Architecture & Component Model

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            CLIENT TIER (React 18 + Vite)                    │
│   ┌───────────────────────┬──────────────────────┬──────────────────────┐   │
│   │   5-Tier RBAC Guard   │  Interactive Table   │  Record Detail Modal │   │
│   │   Clearance Matrix    │  Search & Filtering  │  & Scanned Dossier   │   │
│   └───────────────────────┴──────────────────────┴──────────────────────┘   │
│   ┌───────────────────────┬──────────────────────┬──────────────────────┐   │
│   │  AI OCR Batch Ingest  │ User Account Admin   │  Postgres Diagnostic │   │
│   │  Evidence Structuring │ Permissions Matrix   │  & DDL SQL Generator │   │
│   └───────────────────────┴──────────────────────┴──────────────────────┘   │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ REST / JSON (HTTP Port 3000)
┌──────────────────────────────────────▼──────────────────────────────────────┐
│                    APPLICATION SERVER TIER (Node.js + Express)              │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │ Authentication & Session Gateway (Bcrypt + RBAC Clearance Resolver) │   │
│   ├─────────────────────────────────────────────────────────────────────┤   │
│   │ REST API Controllers:                                               │   │
│   │   • /api/visas             • /api/eoid          • /api/eritrean     │   │
│   │   • /api/alien-passports   • /api/residence     • /api/etd          │   │
│   │   • /api/attachments       • /api/audit-logs    • /api/users        │   │
│   ├─────────────────────────────────────────────────────────────────────┤   │
│   │ Gemini AI Processing Engine (Multimodal OCR & Schema Parsing)       │   │
│   └──────────────────────────────────┬──────────────────────────────────┘   │
└──────────────────────────────────────┼──────────────────────────────────────┘
                                       │ SQL / ORM Queries
┌──────────────────────────────────────▼──────────────────────────────────────┐
│                       PERSISTENCE & STORAGE TIER                            │
│   ┌──────────────────────────────────┬──────────────────────────────────┐   │
│   │      PostgreSQL Database         │      In-Memory Fallback DB       │   │
│   │   (Cloud SQL / Desktop 5432)     │   (Zero-Config Standalone Mode)  │   │
│   ├──────────────────────────────────┴──────────────────────────────────┤   │
│   │ Tables: users, visa_records, eoid_records, residence_records,       │   │
│   │         etd_records, eritrean_records, alien_passport_records,      │   │
│   │         record_attachments, audit_logs                              │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Role-Based Access Control (RBAC) 5-Tier Hierarchy

The access control architecture enforces a strict 5-tier role model with per-user module clearances:

| Role Title | Scope & Capabilities | Clearances & Access Matrix |
| :--- | :--- | :--- |
| **`Super Admin (System Configuration)`** | Root system access. Manages system configurations, DDL migrations, security locks, and user permissions across all modules. | All Modules (`*`), Full Access, User Admin, DB Engine |
| **`Admin (Administrative & Management Access)`** | Administrative and team management. Full user provisioning, module clearances, and complete record CRUD operations. | All Cleared Modules, Full Access (`Add, View, Edit, Delete, Export`) |
| **`Supervisor (Approval & Team Management)`** | Operational oversight. Approves case files, verifies structured evidence, creates/edits records, and exports reports. | Cleared Modules, (`Add, View, Edit, Export`) |
| **`Editor (Read + Write/Upload/Edit)`** | Front-line data entry and archival scanning. Uploads documents, creates new applicant records, and edits details. | Cleared Modules, (`Add, View, Edit`) |
| **`Viewer (Can ONLY Read/View files)`** | Read-only inspection. Searches archives, inspects dossiers, and views scanned documents without write/delete permissions. | Cleared Modules, (`View`) |

---

## 4. Database Schema Specification

### 4.1 Entity Relationship Diagram (ERD)

```
                              ┌──────────────────────┐
                              │        users         │
                              ├──────────────────────┤
                              │ id (PK, UUID)        │
                              │ email (UQ)           │
                              │ role (5-Tier)        │
                              │ clearances, is_locked│
                              └──────────┬───────────┘
                                         │ Logs Action
                                         ▼
                              ┌──────────────────────┐
                              │      audit_logs      │
                              ├──────────────────────┤
                              │ id (PK, UUID)        │
                              │ user_name, action    │
                              │ module, timestamp    │
                              └──────────────────────┘

       ┌─────────────────────────────────┼─────────────────────────────────┐
       │                                 │                                 │
┌──────┴───────────────┐      ┌──────────┴───────────┐      ┌──────────────┴───────┐
│     visa_records     │      │     eoid_records     │      │  residence_records   │
├──────────────────────┤      ├──────────────────────┤      ├──────────────────────┤
│ id (PK, UUID)        │      │ id (PK, UUID)        │      │ id (PK, UUID)        │
│ personal_id_no       │      │ personal_id_no       │      │ personal_id_no       │
│ passport_number      │      │ passport_number      │      │ passport_number      │
│ visa_number          │      │ eoid_number          │      │ residence_id_number  │
│ full_name            │      │ guardian_id (FK self)│      │ full_name            │
│ shelf_no, box_number │      │ shelf_no, box_number │      │ shelf_no, box_number │
└──────────────┬───────┘      └──────────┬───────────┘      └──────────────┬───────┘
               │                         │                                 │
               └─────────────────────────┼─────────────────────────────────┘
                                         │ 1:N Linked Files
                                         ▼
                              ┌──────────────────────┐
                              │  record_attachments  │
                              ├──────────────────────┤
                              │ id (PK, UUID)        │
                              │ record_id, module    │
                              │ file_name, file_data │
                              │ sha256_hash, status  │
                              └──────────────────────┘
```

---

## 5. Security & Compliance Safeguards

1. **Authentication & Password Security:** Passwords hashed with `bcrypt` (10 salt rounds).
2. **Account Protection:** Automatic account lockout triggered after 5 consecutive failed attempts.
3. **Audit Logging:** Every CREATE, UPDATE, DELETE, and LOGIN event is logged in `audit_logs` with IP address and timestamp.
4. **Data Isolation:** Server-side API keys (`GEMINI_API_KEY`, `DATABASE_URL`) are isolated from the client runtime.
5. **Checksum Verification:** All digital scans calculate a SHA-256 hash upon upload to ensure evidence integrity.

---

## 6. Local Network-Only & Air-Gapped Security Architecture

The platform supports strict local intranet and completely air-gapped deployments:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                 ISOLATED IMMIGRATION INTRANET / VLAN (192.168.1.0/24)       │
│                                                                             │
│  ┌───────────────────────┐   ┌───────────────────────┐                      │
│  │ Officer Workstation 1 │   │ Officer Workstation 2 │  (Edge Clients)      │
│  │ (192.168.1.20)        │   │ (192.168.1.21)        │                      │
│  └───────────┬───────────┘   └───────────┬───────────┘                      │
│              │                           │                                  │
│              └─────────────┬─────────────┘                                  │
│                            │ HTTP/HTTPS Port 3000 / 443                     │
│                            ▼                                                │
│              ┌───────────────────────────┐                                  │
│              │   Host Server / Appliance │                                  │
│              │   (192.168.1.100)         │                                  │
│              ├───────────────────────────┤                                  │
│              │  • Nginx Reverse Proxy    │ (Port 80/443, SSL Termination)   │
│              │  • ICS Node.js App Server │ (Port 3000, Ingress Gateway)     │
│              │  • Local PostgreSQL 16    │ (Port 5432, Encrypted Volume)    │
│              │  • Local Archive Volume   │ (/var/ics/dossiers)              │
│              └───────────────────────────┘                                  │
└─────────────────────────────────────────────────────────────────────────────┘
```

1. **Private Subnet Enforcement:** When `LOCAL_NETWORK_ONLY=true` is enabled, the server validates client IPs against RFC1918 private subnets (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `127.0.0.1`), terminating all non-LAN requests.
2. **Offline Pattern Extraction Fallback:** If internet access is unavailable or `GEMINI_API_KEY` is not present, the system activates an offline heuristic parser to extract applicant names, passport numbers, personal IDs, dates, and shelf/box locations without external API calls.
3. **Local Docker Stack:** Provided in `docker-compose.local.yml` with dedicated PostgreSQL 16, automatic `ddl.sql` database initialization, and persistent disk volumes.
4. **Automated Local Backups:** Provided in `local-backup.sh` for rotational `pg_dump` backups saved to local storage with automatic 30-day retention policies.

