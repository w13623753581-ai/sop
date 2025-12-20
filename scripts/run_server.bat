@echo off
chcp 65001 >nul
title SOP智能系统服务器

echo 正在启动SOP智能系统服务器...
echo 请保持此窗口打开，关闭窗口将停止服务
echo.

REM 获取脚本所在目录的上级目录
cd /d "%~dp0\.."

REM 检查dist目录是否存在
if not exist "dist" (
    echo 错误：找不到dist目录
    pause
    exit /b 1
)

REM 切换到dist目录
cd dist

REM 尝试使用Python启动HTTP服务器
echo 正在启动HTTP服务器 (端口5173)...
echo 服务器地址: http://localhost:5173
echo.

REM 使用Python启动服务器
python -m http.server 5173

REM 如果Python服务器退出，显示错误信息
echo.
echo 服务器已停止
pause