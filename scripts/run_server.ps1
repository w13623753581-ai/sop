# 设置编码
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

# 设置窗口标题
$Host.UI.RawUI.WindowTitle = "SOP智能系统服务器"

Write-Host "正在启动SOP智能系统服务器..." -ForegroundColor Green
Write-Host "请保持此窗口打开，关闭窗口将停止服务" -ForegroundColor Yellow
Write-Host ""

# 获取脚本所在目录
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$rootDir = Split-Path -Parent $scriptDir
$distDir = Join-Path $rootDir "dist"

# 检查dist目录是否存在
if (-not (Test-Path $distDir)) {
    Write-Host "错误：找不到dist目录" -ForegroundColor Red
    Read-Host "按任意键退出"
    exit 1
}

# 切换到dist目录
Set-Location $distDir

Write-Host "正在启动HTTP服务器 (端口5173)..." -ForegroundColor Green
Write-Host "服务器地址: http://localhost:5173" -ForegroundColor Cyan
Write-Host ""

# 使用Python启动服务器
try {
    python -m http.server 5173
} catch {
    Write-Host "服务器启动失败: $_" -ForegroundColor Red
}

Write-Host ""
Write-Host "服务器已停止" -ForegroundColor Yellow
Read-Host "按任意键退出"