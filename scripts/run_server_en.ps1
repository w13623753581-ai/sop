# Simple SOP Server Launcher
$Host.UI.RawUI.WindowTitle = "SOP System Server"

Write-Host "Starting SOP System Server..." -ForegroundColor Green
Write-Host "Keep this window open to maintain service" -ForegroundColor Yellow
Write-Host ""

# Get script directory
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$rootDir = Split-Path -Parent $scriptDir
$distDir = Join-Path $rootDir "dist"

# Check if dist directory exists
if (-not (Test-Path $distDir)) {
    Write-Host "ERROR: dist directory not found" -ForegroundColor Red
    Read-Host "Press any key to exit"
    exit 1
}

# Change to dist directory
Set-Location $distDir

Write-Host "Starting HTTP server (port 5173)..." -ForegroundColor Green
Write-Host "Server URL: http://localhost:5173" -ForegroundColor Cyan
Write-Host ""

# Start server with Python
try {
    python -m http.server 5173
} catch {
    Write-Host "Server failed to start: $_" -ForegroundColor Red
}

Write-Host ""
Write-Host "Server stopped" -ForegroundColor Yellow
Read-Host "Press any key to exit"