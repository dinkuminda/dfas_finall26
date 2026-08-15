# Local Network-Only Security Architecture & Operational Guide
**Project:** Immigration and Citizenship Service (ICS) — Digital File Archival & Evidence Structuring System  
**Deployment Target:** Intranet / LAN / On-Premise Air-Gapped Workstations  
**Document Classification:** Government Security Specification  

---

## 1. Executive Summary & Air-Gapped Threat Model

The **ICS Digital Archival & Evidence Structuring System** is engineered to operate strictly within isolated, on-premise local area networks (LAN) or fully air-gapped government intranet enclaves.

### 1.1 Core Security Tenets
1. **Zero External Dependencies:** No external CDNs, fonts, or telemetry scripts. All UI assets, icons, and libraries are locally bundled into static distributions.
2. **Offline Pattern Recognition Fallback:** In environments without internet access or when `GEMINI_API_KEY` is not provided, the server switches seamlessly to a local heuristic pattern-matching engine to parse applicant passports, ID numbers, expiry dates, and archival coordinates.
3. **Subnet-Level Ingress Restrictions:** When `LOCAL_NETWORK_ONLY=true` is enabled, all requests originating from non-private subnets (public IP space) are terminated with HTTP 403 Forbidden.
4. **Local Hardware Storage Isolation:** Scanned dossiers, document attachments, and PostgreSQL database files reside on encrypted local disks (`/var/ics/dossiers` and `/var/lib/postgresql/data`).

---

## 2. Local Network Topology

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

---

## 3. Configuration & Startup Options

### Option A: Direct Node.js + Local PostgreSQL (Fastest Bare-Metal)

1. **Configure Environment:**
   ```bash
   cp .env.example .env
   # Edit .env to ensure:
   LOCAL_NETWORK_ONLY=true
   AIR_GAPPED_MODE=true
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ics_immigration_db
   ```

2. **Initialize Schema & Seed Database:**
   ```bash
   # Using psql on your local machine:
   psql -U postgres -d ics_immigration_db -f ddl.sql
   ```

3. **Start Application Server:**
   ```bash
   npm run build
   npm start
   ```
   The server binds to `0.0.0.0:3000`. Workstations on the local network can open:  
   `http://<SERVER_LAN_IP>:3000` (e.g., `http://192.168.1.100:3000`).

---

### Option B: Fully Isolated Docker Compose Stack

Run the self-contained container stack with PostgreSQL and volume persistence:

```bash
docker compose -f docker-compose.local.yml up -d
```

- **PostgreSQL Database:** Automatically starts and runs `ddl.sql` on initialization.
- **Application:** Accessible over the local network on port `3000`.
- **Persistent Volumes:** Preserves all database tables and scanned file attachments.

---

## 4. Local Firewall Configuration

To prevent unauthorized cross-network access while allowing immigration office workstations:

### Linux (`ufw` Firewall)
```bash
# Allow local intranet subnet only (e.g., 192.168.1.0/24)
sudo ufw allow from 192.168.1.0/24 to any port 3000 proto tcp
sudo ufw allow from 192.168.1.0/24 to any port 5432 proto tcp

# Enable firewall
sudo ufw enable
sudo ufw status
```

### Windows Server (Windows Defender Firewall)
```powershell
New-NetFirewallRule -DisplayName "ICS Immigration Intranet Port 3000" `
  -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow `
  -RemoteAddress 192.168.1.0/24
```

---

## 5. Security & Authentication Safeguards

1. **5-Tier Role-Based Access Control:**
   - `Super Admin (System Configuration)`
   - `Admin (Administrative & Management Access)`
   - `Supervisor (Approval & Team Management)`
   - `Editor (Read + Write/Upload/Edit)`
   - `Viewer (Can ONLY Read/View files)`
2. **Bcrypt Password Storage:** Passwords hashed with `bcryptjs` using 10 salt rounds.
3. **SHA-256 Checksums:** Scanned files and dossiers calculate cryptographic hashes upon upload.
4. **Immutable Local Audit Trail:** All create, update, delete, and login events are permanently recorded in the local `audit_logs` table.

---

## 6. Automated Backup & Disaster Recovery

Run the included backup script on a local cron schedule (e.g., daily at midnight):

```bash
# Edit crontab
crontab -e

# Daily local backup at 00:00:
0 0 * * * /bin/bash /path/to/local-backup.sh >> /var/log/ics_backup.log 2>&1
```

Backups are saved to `/var/ics/local_backups/ics_archival_backup_YYYYMMDD_HHMMSS.sql.gz` and automatically rotated every 30 days.
