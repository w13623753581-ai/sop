import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';

// 加载状态项接口
interface LoadingItem {
  key: string;
  message?: string;
  startTime: number;
}

// 加载状态上下文接口
interface LoadingContextType {
  isLoading: boolean;
  loadingItems: LoadingItem[];
  startLoading: (key: string, message?: string) => void;
  stopLoading: (key: string) => void;
  clearAllLoading: () => void;
  getLoadingMessage: () => string | undefined;
}

// 创建上下文
const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

// 加载状态提供者组件
interface LoadingProviderProps {
  children: ReactNode;
}

export const LoadingProvider: React.FC<LoadingProviderProps> = ({ children }) => {
  const [loadingItems, setLoadingItems] = useState<LoadingItem[]>([]);

  // 开始加载
  const startLoading = useCallback((key: string, message?: string) => {
    setLoadingItems(prev => {
      // 检查是否已存在相同key的加载项
      const existingIndex = prev.findIndex(item => item.key === key);
      if (existingIndex !== -1) {
        // 如果已存在，更新消息和时间
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          message,
          startTime: Date.now()
        };
        return updated;
      } else {
        // 如果不存在，添加新的加载项
        return [...prev, { key, message, startTime: Date.now() }];
      }
    });
  }, []);

  // 停止加载
  const stopLoading = useCallback((key: string) => {
    setLoadingItems(prev => prev.filter(item => item.key !== key));
  }, []);

  // 清除所有加载状态
  const clearAllLoading = useCallback(() => {
    setLoadingItems([]);
  }, []);

  // 获取当前显示的加载消息
  const getLoadingMessage = useCallback(() => {
    if (loadingItems.length === 0) return undefined;
    // 返回最近添加的加载项的消息
    return loadingItems[loadingItems.length - 1].message;
  }, [loadingItems]);

  const value = {
    isLoading: loadingItems.length > 0,
    loadingItems,
    startLoading,
    stopLoading,
    clearAllLoading,
    getLoadingMessage
  };

  return (
    <LoadingContext.Provider value={value}>
      {children}
    </LoadingContext.Provider>
  );
};

// 自定义钩子，用于访问加载上下文
export const useLoading = (): LoadingContextType => {
  const context = useContext(LoadingContext);
  if (context === undefined) {
    throw new Error('useLoading must be used within a LoadingProvider');
  }
  return context;
};
