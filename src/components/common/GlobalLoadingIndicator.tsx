import React from 'react';
import { Spin, Typography, ConfigProvider } from 'antd';
import { useLoading } from './LoadingContext';

const { Text } = Typography;

/**
 * 全局加载指示器组件
 * 基于 LoadingContext 显示全局加载状态
 */
export const GlobalLoadingIndicator: React.FC = () => {
  const { isLoading, getLoadingMessage } = useLoading();
  
  if (!isLoading) {
    return null;
  }
  
  const loadingMessage = getLoadingMessage() || '加载中...';
  
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#3b82f6',
        },
      }}
    >
      <div className="global-loading-indicator fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30 backdrop-blur-sm">
        <div className="bg-white rounded-lg p-8 shadow-xl flex flex-col items-center">
          <Spin size="large" tip={loadingMessage} />
          <Text className="mt-4 text-gray-600 text-center">{loadingMessage}</Text>
        </div>
      </div>
    </ConfigProvider>
  );
};
