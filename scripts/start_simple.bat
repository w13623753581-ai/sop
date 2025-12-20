@echo off
chcp 65001 >nul
title SOP智能系统
echo Starting SOP System...
echo.

cd /d "%~dp0.."

REM Check if Node.js exists
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo Node.js not found, checking local version...
    if exist "tools\node\node.exe" (
        set "PATH=%~dp0..\tools\node;%PATH%"
        echo Using local Node.js
    ) else (
        echo ERROR: Node.js not found
        pause
        exit /b 1
    )
)

REM Check dependencies
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
)

REM Start the application
echo.
echo Starting SOP System Server (Port 5173)
echo Keep this window open
echo Browser will open http://localhost:5173
echo.

REM Open browser after delay
timeout /t 5 /nobreak >nul
start http://localhost:5173

REM Start server
if exist "node_modules\vite\bin\vite.js" (
    call npx vite --port 5173 --host
) else (
    echo Vite not found, checking dist folder...
    if exist "dist" (
        cd dist
        call python -m http.server 5173
    ) else (
        echo ERROR: Application files not found
        pause
    )
)

pause