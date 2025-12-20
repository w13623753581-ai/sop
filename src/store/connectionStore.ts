import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// 连接状态枚举
export enum ConnectionStatus {
  DISCONNECTED = 'disconnected',
  CONNECTING = 'connecting',
  CONNECTED = 'connected',
  ERROR = 'error'
}

// 连接配置类型
export interface ConnectionConfig {
  serverUrl: string;
  httpPort: number;
  wsPort: number;
  protocol: 'http' | 'https';
}

// 连接状态类型
export interface ConnectionState {
  status: ConnectionStatus;
  latency: number | null;
  error: string | null;
}

// Store状态类型
export interface ConnectionStore extends ConnectionConfig, ConnectionState {
  // 配置更新方法
  updateConfig: (config: Partial<ConnectionConfig>) => void;
  // 连接状态更新方法
  updateStatus: (status: Partial<ConnectionState>) => void;
  // 重置配置到默认值
  resetConfig: () => void;
  // 获取完整的HTTP URL
  getHttpUrl: () => string;
  // 获取完整的WebSocket URL
  getWsUrl: () => string;
}

// 默认配置
const DEFAULT_CONFIG: ConnectionConfig = {
  serverUrl: 'localhost',
  httpPort: 3030,
  wsPort: 3031,
  protocol: 'http'
};

// 默认状态
const DEFAULT_STATE: ConnectionState = {
  status: ConnectionStatus.DISCONNECTED,
  latency: null,
  error: null
};

// 创建连接配置store
export const useConnectionStore = create<ConnectionStore>()(
  persist(
    (set, get) => ({
      ...DEFAULT_CONFIG,
      ...DEFAULT_STATE,
      
      updateConfig: (config) => set(config),
      
      updateStatus: (status) => set(status),
      
      resetConfig: () => set({
        ...DEFAULT_CONFIG,
        ...DEFAULT_STATE
      }),
      
      getHttpUrl: () => {
        const { protocol, serverUrl, httpPort } = get();
        return `${protocol}://${serverUrl}:${httpPort}`;
      },
      
      getWsUrl: () => {
        const { protocol, serverUrl, httpPort, wsPort } = get();
        const wsProtocol = protocol === 'https' ? 'wss' : 'ws';
        // 根据后端配置，WebSocket端口应该是HTTP端口+1，确保与后端一致
        const actualWsPort = wsPort || httpPort + 1;
        console.log('🌐 WebSocket URL生成:', {
          protocol, serverUrl, httpPort, wsPort, actualWsPort
        });
        return `${wsProtocol}://${serverUrl}:${actualWsPort}`;
      }
    }),
    {
      name: 'sop-connection-config',
      version: 1
    }
  )
);
