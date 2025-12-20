# SOP智能系统启动脚本
Write-Host "正在启动SOP智能系统..." -ForegroundColor Green
Write-Host ""

# 设置工作目录
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $root

# 设置窗口标题
$Host.UI.RawUI.WindowTitle = "SOP智能系统"

# 检查Node.js
$nodeExe = "node"
if (!(Get-Command $nodeExe -ErrorAction SilentlyContinue)) {
    Write-Host "未找到Node.js，尝试使用本地版本..." -ForegroundColor Yellow
    $localNode = Join-Path $root "tools\node\node.exe"
    if (Test-Path $localNode) {
        $nodeExe = $localNode
        Write-Host "使用本地Node.js" -ForegroundColor Green
    } else {
        Write-Host "错误：未找到Node.js，无法启动应用" -ForegroundColor Red
        Read-Host "按Enter键退出"
        exit 1
    }
} else {
    $nodeVersion = & $nodeExe --version 2>$null
    Write-Host "使用系统Node.js: $nodeVersion" -ForegroundColor Green
}

# 检查依赖
if (!(Test-Path "node_modules")) {
    Write-Host "正在安装依赖..." -ForegroundColor Yellow
    & $nodeExe npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "警告：依赖安装可能失败，尝试继续..." -ForegroundColor Yellow
    }
}

# 启动应用
Write-Host ""
Write-Host "正在启动SOP智能系统服务器 (端口5173)" -ForegroundColor Green
Write-Host "请保持此窗口打开，关闭窗口将停止服务" -ForegroundColor Cyan
Write-Host "浏览器将自动打开 http://localhost:5173" -ForegroundColor Cyan
Write-Host ""

# 延迟打开浏览器
Start-Job -ScriptBlock {
    Start-Sleep -Seconds 5
    Start-Process "http://localhost:5173"
} | Out-Null

# 启动开发服务器
$viteJs = Join-Path $root "node_modules\vite\bin\vite.js"
if (Test-Path $viteJs) {
    try {
        & $nodeExe $viteJs --port 5173 --host
    } catch {
        Write-Host "服务器启动出错: $_" -ForegroundColor Red
        Write-Host "尝试使用备用方案..." -ForegroundColor Yellow
    }
} else {
    Write-Host "未找到Vite，尝试使用预构建版本..." -ForegroundColor Yellow
    $distDir = Join-Path $root "dist"
    if (Test-Path $distDir) {
        Set-Location $distDir
        Write-Host "正在启动预览服务器..." -ForegroundColor Yellow
        
        # 尝试使用Python启动服务器
        if (Get-Command python -ErrorAction SilentlyContinue) {
            & python -m http.server 5173
        } else {
            Write-Host "错误：无法启动预览服务器" -ForegroundColor Red
            Read-Host "按Enter键退出"
        }
    } else {
        Write-Host "错误：未找到应用文件" -ForegroundColor Red
        Read-Host "按Enter键退出"
    }
}

Write-Host ""
Write-Host "服务器已停止" -ForegroundColor Yellow
Read-Host "按Enter键退出"