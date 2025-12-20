import React from 'react';
import { useConnectionStore, ConnectionStatus } from '../../store/connectionStore';

const ServerSettings: React.FC = () => {
  const {
    serverUrl,
    httpPort,
    wsPort,
    protocol,
    status,
    updateConfig,
    getHttpUrl,
    getWsUrl
  } = useConnectionStore();

  // 处理配置更新
  const handleConfigChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    updateConfig({
      [name]: type === 'number' ? parseInt(value) : value
    });
  };

  // 获取连接状态显示文本和颜色
  const getStatusInfo = () => {
    switch (status) {
      case ConnectionStatus.CONNECTED:
        return { text: '已连接', color: 'text-green-600' };
      case ConnectionStatus.CONNECTING:
        return { text: '连接中', color: 'text-yellow-600' };
      case ConnectionStatus.ERROR:
        return { text: '连接错误', color: 'text-red-600' };
      default:
        return { text: '未连接', color: 'text-gray-600' };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <div className="server-settings-container p-6 bg-white rounded-lg shadow-md">
      <h2 className="settings-title text-2xl font-bold mb-6">服务器连接配置</h2>
      
      {/* 连接状态 */}
      <div className="connection-status mb-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">当前连接状态</h3>
        <div className="flex items-center gap-2">
          <span className={`inline-block w-3 h-3 rounded-full ${status === ConnectionStatus.CONNECTED ? 'bg-green-500' : status === ConnectionStatus.CONNECTING ? 'bg-yellow-500' : 'bg-red-500'}`}></span>
          <span className={`font-medium ${statusInfo.color}`}>{statusInfo.text}</span>
        </div>
      </div>
      
      {/* 配置表单 */}
      <div className="settings-form space-y-6">
        {/* 协议选择 */}
        <div className="setting-item">
          <label className="setting-label block text-sm font-medium text-gray-700 mb-1">
            协议
          </label>
          <select
            name="protocol"
            value={protocol}
            onChange={handleConfigChange}
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="http">HTTP</option>
            <option value="https">HTTPS</option>
          </select>
        </div>
        
        {/* 服务器地址 */}
        <div className="setting-item">
          <label className="setting-label block text-sm font-medium text-gray-700 mb-1">
            服务器地址
          </label>
          <input
            type="text"
            name="serverUrl"
            value={serverUrl}
            onChange={handleConfigChange}
            placeholder="例如：localhost 或 192.168.1.100 或 example.com"
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        {/* 端口设置 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* HTTP端口 */}
          <div className="setting-item">
            <label className="setting-label block text-sm font-medium text-gray-700 mb-1">
              HTTP端口
            </label>
            <input
              type="number"
              name="httpPort"
              value={httpPort}
              onChange={handleConfigChange}
              placeholder="例如：3030"
              className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          {/* WebSocket端口 */}
          <div className="setting-item">
            <label className="setting-label block text-sm font-medium text-gray-700 mb-1">
              WebSocket端口
            </label>
            <input
              type="number"
              name="wsPort"
              value={wsPort}
              onChange={handleConfigChange}
              placeholder="例如：3031"
              className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        
        {/* 连接URL预览 */}
        <div className="connection-urls mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-lg font-semibold mb-3">连接URL预览</h3>
          <div className="space-y-2">
            <div>
              <span className="text-sm font-medium text-gray-600">HTTP API地址：</span>
              <code className="ml-2 bg-white px-2 py-1 rounded text-sm font-mono">{getHttpUrl()}</code>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-600">WebSocket地址：</span>
              <code className="ml-2 bg-white px-2 py-1 rounded text-sm font-mono">{getWsUrl()}</code>
            </div>
          </div>
        </div>
      </div>
      
      {/* 提示信息 */}
      <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-md text-sm text-blue-800">
        <strong>提示：</strong>配置更改后将立即生效，应用将尝试连接到新的服务器地址。
      </div>
    </div>
  );
};

export default ServerSettings;
