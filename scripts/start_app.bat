@echo off
title SOP智能系统
echo 正在启动SOP智能系统...
echo.

REM 设置工作目录
cd /d "%~dp0.."

REM 检查Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo 未找到Node.js，尝试使用本地版本...
    if exist "tools\node\node.exe" (
        set NODE_PATH=tools\node\node.exe
        echo 使用本地Node.js
    ) else (
        echo 错误：未找到Node.js，无法启动应用
        pause
        exit /b 1
    )
) else (
    set NODE_PATH=node
    for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
    echo 使用系统Node.js: %NODE_VERSION%
)

REM 检查依赖
if not exist "node_modules" (
    echo 正在安装依赖...
    %NODE_PATH% npm install
    if %errorlevel% neq 0 (
        echo 警告：依赖安装可能失败，尝试继续...
    )
)

REM 启动应用
echo.
echo 正在启动SOP智能系统服务器 (端口5173)
echo 请保持此窗口打开，关闭窗口将停止服务
echo 浏览器将自动打开 http://localhost:5173
echo.

REM 延迟打开浏览器
start /b cmd /c "timeout /t 5 >nul && start http://localhost:5173"

REM 启动开发服务器
if exist "node_modules\vite\bin\vite.js" (
    %NODE_PATH% node_modules\vite\bin\vite.js --port 5173 --host
) else (
    echo 未找到Vite，尝试使用预构建版本...
    if exist "dist" (
        cd dist
        echo 正在启动预览服务器...
        if exist "python.exe" (
            python -m http.server 5173
        ) else (
            where python >nul 2>nul
            if %errorlevel% equ 0 (
                python -m http.server 5173
            ) else (
                echo 错误：无法启动预览服务器
                pause
            )
        )
    ) else (
        echo 错误：未找到应用文件
        pause
    )
)

echo.
echo 服务器已停止
pause