import React from 'react';
import { useConnectionStore, ConnectionStatus as ConnectionStatusEnum } from '../store/connectionStore';

interface ConnectionIndicatorProps {
  className?: string;
}

const ConnectionIndicator: React.FC<ConnectionIndicatorProps> = ({ className = '' }) => {
  const { status } = useConnectionStore();

  // 获取连接状态样式和文本
  const getStatusConfig = () => {
    switch (status) {
      case ConnectionStatusEnum.CONNECTED:
        return {
          dotClass: 'bg-green-500',
          textClass: 'text-green-600',
          text: '已连接',
          tooltip: '已成功连接到服务器'
        };
      case ConnectionStatusEnum.CONNECTING:
        return {
          dotClass: 'bg-yellow-500 animate-pulse',
          textClass: 'text-yellow-600',
          text: '连接中',
          tooltip: '正在连接到服务器...'
        };
      case ConnectionStatusEnum.ERROR:
        return {
          dotClass: 'bg-red-500',
          textClass: 'text-red-600',
          text: '连接错误',
          tooltip: '连接服务器失败'
        };
      default:
        return {
          dotClass: 'bg-gray-500',
          textClass: 'text-gray-600',
          text: '未连接',
          tooltip: '未连接到服务器'
        };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <div className={`connection-indicator flex items-center gap-2 cursor-help ${className}`} title={statusConfig.tooltip}>
      <span className={`inline-block w-3 h-3 rounded-full ${statusConfig.dotClass}`}></span>
      <span className={`text-sm font-medium ${statusConfig.textClass}`}>{statusConfig.text}</span>
    </div>
  );
};

export default ConnectionIndicator;
