import { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage } from 'electron';
import path from 'path';
import os from 'os';
// 定义主窗口类型
let mainWindow = null;
let tray = null;
// 创建主窗口
const createWindow = () => {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        title: 'SOP智能系统',
        icon: path.join(__dirname, '../icon.ico'),
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: false,
            webSecurity: false, // 允许跨域请求，开发环境使用
        },
    });
    // 加载应用
    if (app.isPackaged) {
        // 生产环境加载本地文件
        mainWindow.loadFile(path.join(__dirname, '../index.html'));
    }
    else {
        // 开发环境加载Vite开发服务器
        mainWindow.loadURL('http://localhost:5173');
        // 开发环境打开开发者工具
        mainWindow.webContents.openDevTools();
    }
    // 窗口关闭事件
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
    // 窗口最小化到托盘
    mainWindow.on('minimize', (event) => {
        event.preventDefault();
        mainWindow?.hide();
    });
};
// 创建系统托盘
const createTray = () => {
    const iconPath = path.join(__dirname, '../icon.ico');
    const trayIcon = nativeImage.createFromPath(iconPath);
    tray = new Tray(trayIcon);
    const contextMenu = Menu.buildFromTemplate([
        {
            label: '显示窗口',
            click: () => {
                mainWindow?.show();
            },
        },
        {
            label: '退出应用',
            click: () => {
                app.quit();
            },
        },
    ]);
    tray.setToolTip('SOP智能系统');
    tray.setContextMenu(contextMenu);
    // 点击托盘图标显示窗口
    tray.on('click', () => {
        mainWindow?.show();
    });
};
// 应用准备就绪
app.whenReady().then(() => {
    createWindow();
    createTray();
    // macOS 特定处理
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});
// 窗口全部关闭时退出应用（Windows和Linux）
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
// 主进程与渲染进程通信
ipcMain.handle('get-app-info', () => {
    return {
        name: app.getName(),
        version: app.getVersion(),
        isPackaged: app.isPackaged,
        platform: process.platform,
        arch: process.arch,
        os: os.platform(),
        osVersion: os.release(),
    };
});
ipcMain.handle('minimize-window', () => {
    mainWindow?.minimize();
    return true;
});
ipcMain.handle('maximize-window', () => {
    if (mainWindow?.isMaximized()) {
        mainWindow.restore();
    }
    else {
        mainWindow?.maximize();
    }
    return true;
});
ipcMain.handle('close-window', () => {
    mainWindow?.close();
    return true;
});
ipcMain.handle('hide-window', () => {
    mainWindow?.hide();
    return true;
});
// 应用退出时清理资源
app.on('before-quit', () => {
    tray?.destroy();
});
