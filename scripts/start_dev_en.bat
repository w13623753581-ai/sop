@echo off
chcp 65001 >nul
title SOP System Server

echo Starting SOP System Server...
echo Keep this window open to maintain service
echo.

REM Get parent directory of script
cd /d "%~dp0\.."

REM Check if package.json exists
if not exist "package.json" (
    echo ERROR: package.json not found
    echo Please run this script from project root
    pause
    exit /b 1
)

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo Dependency installation failed
        pause
        exit /b 1
    )
)

echo Starting development server...
echo Server URL: http://localhost:5173
echo.

REM Start development server
cmd /c "npm run dev"

REM If server exits, show message
echo.
echo Server stopped
pause