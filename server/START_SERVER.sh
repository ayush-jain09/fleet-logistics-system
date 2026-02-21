#!/bin/bash

# ============================================
# FleetFlow Server Startup Script (Mac/Linux)
# ============================================

echo ""
echo "========================================"
echo "    FleetFlow Server - Auto Startup"
echo "========================================"
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "[1/4] Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "ERROR: Failed to install dependencies"
        exit 1
    fi
    echo "[✓] Dependencies installed"
fi

echo ""
echo "[2/4] Starting MongoDB..."
# For Mac with Homebrew
if which brew &> /dev/null; then
    brew services start mongodb-community 2>/dev/null
    if [ $? -eq 0 ]; then
        echo "[✓] MongoDB started successfully"
    fi
fi

echo ""
echo "[3/4] Waiting for MongoDB..."
sleep 2

echo ""
echo "[4/4] Starting Node.js Server..."
echo ""
echo "========================================"
echo "    Server starting on port 4000..."
echo "    API: http://localhost:4000"
echo "    Health Check: http://localhost:4000/health"
echo "    DB Stats: http://localhost:4000/api/db-stats"
echo "========================================"
echo ""

# Start the server
npm start
