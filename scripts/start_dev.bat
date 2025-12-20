@echo off
chcp 65001 >nul
title SOP智能系统服务器

echo 正在启动SOP智能系统服务器...
echo 请保持此窗口打开，关闭窗口将停止服务
echo.

REM 获取脚本所在目录的上级目录
cd /d "%~dp0\.."

REM 检查package.json是否存在
if not exist "package.json" (
    echo 错误：找不到package.json文件
    echo 请确保在项目根目录运行此脚本
    pause
    exit /b 1
)

REM 检查node_modules是否存在
if not exist "node_modules" (
    echo 正在安装依赖...
    call npm install
    if errorlevel 1 (
        echo 依赖安装失败
        pause
        exit /b 1
    )
)

echo 正在启动开发服务器...
echo 服务器地址: http://localhost:5173
echo.

REM 启动开发服务器
cmd /c "npm run dev"

REM 如果服务器退出，显示信息
echo.
echo 服务器已停止
pause