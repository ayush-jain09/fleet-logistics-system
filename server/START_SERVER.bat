@echo off
REM ============================================
REM FleetFlow Server Startup Script
REM ============================================

echo.
echo ========================================
echo    FleetFlow Server - Auto Startup
echo ========================================
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo [1/4] Installing dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install dependencies
        pause
        exit /b 1
    )
    echo [✓] Dependencies installed
)

echo.
echo [2/4] Starting MongoDB...
net start MongoDB >nul 2>&1
if %errorlevel% equ 0 (
    echo [✓] MongoDB started successfully
) else (
    echo [✗] MongoDB not running - make sure MongoDB Community Edition is installed
    echo    Download from: https://www.mongodb.com/try/download/community
)

echo.
echo [3/4] Checking database connection...
timeout /t 2 /nobreak >nul

echo.
echo [4/4] Starting Flask Server...
echo.
echo ========================================
echo    Server starting on port 4000...
echo    API: http://localhost:4000
echo    Health Check: http://localhost:4000/health
echo    DB Stats: http://localhost:4000/api/db-stats
echo ========================================
echo.

REM Start the server
call npm start

pause
