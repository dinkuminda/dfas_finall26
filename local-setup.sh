#!/usr/bin/env bash
# =========================================================================
# ICS IMMIGRATION ARCHIVAL SYSTEM - ONE-CLICK LOCAL NETWORK START SCRIPT
# =========================================================================
set -e

echo "========================================================================="
echo "   IMMIGRATION AND CITIZENSHIP SERVICE (ICS) — LOCAL SERVER SETUP"
echo "========================================================================="

# Check Node.js runtime
if ! command -v node &> /dev/null; then
    echo "❌ Error: Node.js 18+ is required to run the local server."
    exit 1
fi

echo "📦 1. Verifying environment dependencies..."
if [ ! -d "node_modules" ]; then
    echo "Installing project dependencies..."
    npm install
fi

# Detect Local Host IP address for Workstation Access
LAN_IP=$(hostname -I 2>/dev/null | awk '{print $1}' || ipconfig getifaddr en0 2>/dev/null || echo "127.0.0.1")

echo "🔒 2. Configuring Local Network Environment..."
if [ ! -f ".env" ]; then
    echo "Creating local .env from .env.example..."
    cp .env.example .env
fi

echo "🚀 3. Building local production bundles..."
npm run build

echo ""
echo "========================================================================="
echo "   ✅ ICS ARCHIVAL SERVER IS READY FOR LOCAL NETWORK USAGE"
echo "========================================================================="
echo "   • Local Host URL:         http://localhost:3000"
echo "   • Workstation LAN URL:    http://${LAN_IP}:3000"
echo "   • Local DB Target:        PostgreSQL (Port 5432)"
echo "   • Offline Pattern OCR:    ACTIVE (Air-Gapped Ready)"
echo "========================================================================="
echo ""
echo "Starting ICS Application Server..."
npm start
