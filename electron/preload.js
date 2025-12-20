import { contextBridge, ipcRenderer } from 'electron';
// 定义渲染进程可访问的API
const electronApi = {
    // 获取应用信息
    getAppInfo: () => ipcRenderer.invoke('get-app-info'),
    // 窗口控制
    minimizeWindow: () => ipcRenderer.invoke('minimize-window'),
    maximizeWindow: () => ipcRenderer.invoke('maximize-window'),
    closeWindow: () => ipcRenderer.invoke('close-window'),
    hideWindow: () => ipcRenderer.invoke('hide-window'),
    // 连接状态监听（预留）
    onConnectionStatusChange: (callback) => {
        const listener = (event, status) => {
            callback(status);
        };
        ipcRenderer.on('connection-status-change', listener);
        return () => ipcRenderer.removeListener('connection-status-change', listener);
    },
};
// 暴露API给渲染进程
contextBridge.exposeInMainWorld('electronApi', electronApi);
