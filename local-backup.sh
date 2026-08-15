#!/usr/bin/env bash
# =========================================================================
# ICS IMMIGRATION ARCHIVAL SYSTEM - AUTOMATED LOCAL DATABASE BACKUP
# =========================================================================
set -e

BACKUP_DIR="${BACKUP_DIR:-/var/ics/local_backups}"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="${BACKUP_DIR}/ics_archival_backup_${TIMESTAMP}.sql.gz"

mkdir -p "$BACKUP_DIR"

DB_NAME="${DB_NAME:-ics_immigration_db}"
DB_USER="${DB_USER:-postgres}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"

echo "🔄 Initiating automated local backup of database '${DB_NAME}'..."

if command -v pg_dump &> /dev/null; then
    PGPASSWORD="${DB_PASSWORD:-postgres}" pg_dump -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$DB_NAME" | gzip > "$BACKUP_FILE"
    echo "✅ Backup successfully created at: $BACKUP_FILE"
    
    # Retain backups for 30 days (cleanup older archives)
    find "$BACKUP_DIR" -name "ics_archival_backup_*.sql.gz" -mtime +30 -delete
    echo "🧹 Rotational cleanup: older archives (>30 days) removed."
else
    echo "⚠️ pg_dump binary not found in PATH. Ensure PostgreSQL client utilities are installed."
fi
