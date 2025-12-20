import React from 'react';
import { useConnectionStore, ConnectionStatus as ConnectionStatusEnum } from '../store/connectionStore';

const ConnectionStatus: React.FC = () => {
  const { status, error, getHttpUrl, getWsUrl } = useConnectionStore();

  // 获取连接状态显示信息
  const getStatusInfo = () => {
    switch (status) {
      case ConnectionStatusEnum.CONNECTED:
        return {
          text: '已连接',
          color: 'bg-green-500',
          message: '已成功连接到服务器'
        };
      case ConnectionStatusEnum.CONNECTING:
        return {
          text: '连接中',
          color: 'bg-yellow-500',
          message: '正在连接到服务器...'
        };
      case ConnectionStatusEnum.ERROR:
        return {
          text: '连接错误',
          color: 'bg-red-500',
          message: error || '连接服务器失败'
        };
      default:
        return {
          text: '未连接',
          color: 'bg-gray-500',
          message: '未连接到服务器'
        };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <div className="connection-status-component p-4 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">服务器连接状态</h2>
      
      {/* 连接状态指示器 */}
      <div className="connection-indicator mb-4 flex items-center gap-3">
        <span className={`inline-block w-4 h-4 rounded-full ${statusInfo.color} animate-pulse`}></span>
        <div>
          <div className="font-medium">{statusInfo.text}</div>
          <div className="text-sm text-gray-600">{statusInfo.message}</div>
        </div>
      </div>
      
      {/* 连接详情 */}
      <div className="connection-details space-y-2">
        <div className="detail-item">
          <span className="text-sm font-medium text-gray-600">HTTP API地址：</span>
          <code className="ml-2 bg-gray-100 px-2 py-1 rounded text-sm font-mono">{getHttpUrl()}</code>
        </div>
        <div className="detail-item">
          <span className="text-sm font-medium text-gray-600">WebSocket地址：</span>
          <code className="ml-2 bg-gray-100 px-2 py-1 rounded text-sm font-mono">{getWsUrl()}</code>
        </div>
        <div className="detail-item">
          <span className="text-sm font-medium text-gray-600">连接状态：</span>
          <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium ${status === ConnectionStatusEnum.CONNECTED ? 'bg-green-100 text-green-800' : status === ConnectionStatusEnum.CONNECTING ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
            {statusInfo.text}
          </span>
        </div>
      </div>
      
      {/* 连接错误信息 */}
      {error && (
        <div className="connection-error mt-4 p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-800">
          <strong>错误信息：</strong>{error}
        </div>
      )}
    </div>
  );
};

export default ConnectionStatus;
