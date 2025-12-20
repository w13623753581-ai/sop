// HTTP客户端服务，作为AceBase WebSocket客户端的替代方案

console.log('🚀 [httpClient.ts] 模块已加载，开始初始化...');

import { useConnectionStore, ConnectionStatus } from '../store/connectionStore';
import { ACEBASE_CLIENT_CONFIG } from '../core/UnifiedConfigManager';

// HTTP客户端配置
interface HttpClientConfig {
  baseUrl: string;
  timeout: number;
  retryDelay: number;
  maxRetries: number;
}

// HTTP客户端管理器
class HttpClientManager {
  private baseUrl: string;
  private config: HttpClientConfig;
  private isConnected: boolean = false;
  private connectionListeners: Array<(connected: boolean) => void> = [];
  private reconnectAttempts: number = 0;
  private reconnectInterval: NodeJS.Timeout | null = null;

  constructor() {
    // 从配置管理器获取WebSocket URL，解析为HTTP URL
    const wsUrl = ACEBASE_CLIENT_CONFIG.url;
    const httpUrl = wsUrl.replace('ws://', 'http://').replace('wss://', 'https://');
    
    // 构建基础URL，移除可能的路径
    const url = new URL(httpUrl);
    
    // 修复端口问题：WebSocket端口通常是HTTP端口+1，所以健康检查应该使用HTTP端口
    // 这里我们将端口设置为HTTP端口（3030），而不是WebSocket端口（3031）
    const httpPort = parseInt(url.port, 10) - 1;
    this.baseUrl = `${url.protocol}//${url.hostname}:${httpPort}`;
    
    this.config = {
      baseUrl: this.baseUrl,
      timeout: 30000,
      retryDelay: 1000,
      maxRetries: 10
    };
    
    console.log('⚙️ HTTP客户端配置:');
    console.log('   - WebSocket URL:', wsUrl);
    console.log('   - 解析的HTTP URL:', httpUrl);
    console.log('   - 修复后的HTTP端口:', httpPort);
    console.log('   - 基础URL:', this.baseUrl);
    console.log('   - 超时时间:', this.config.timeout);
    console.log('   - 重试延迟:', this.config.retryDelay);
    console.log('   - 最大重试次数:', this.config.maxRetries);
    
    // 初始化连接状态
    this.updateConnectionStatus(ConnectionStatus.CONNECTING);
    
    // 立即测试连接
    this.testConnection();
    
    // 设置定期检查连接状态
    this.startConnectionMonitoring();
  }

  /**
   * 更新连接状态
   */
  private updateConnectionStatus(status: ConnectionStatus, error: Error | null = null) {
    useConnectionStore.getState().updateStatus({
      status: status,
      error: error ? error.message : null
    });
    
    if (status === ConnectionStatus.CONNECTED) {
      this.isConnected = true;
      this.notifyConnectionListeners(true);
    } else if (status === ConnectionStatus.DISCONNECTED) {
      this.isConnected = false;
      this.notifyConnectionListeners(false);
    }
  }

  /**
   * 通知连接状态监听器
   */
  private notifyConnectionListeners(connected: boolean) {
    this.connectionListeners.forEach(listener => {
      try {
        listener(connected);
      } catch (error) {
        console.error('❌ 通知连接监听器失败:', error);
      }
    });
  }

  /**
   * 测试连接状态
   */
  private async testConnection(): Promise<boolean> {
    try {
      console.log('🔄 正在测试HTTP连接...');
      
      // 构建完整的健康检查URL
      const healthUrl = `${this.baseUrl}/health`;
      console.log(`🔄 正在请求健康检查: ${healthUrl}`);
      
      // 使用AbortController实现超时
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);
      
      const response = await fetch(healthUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        },
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      console.log(`📋 健康检查响应: ${response.status} ${response.statusText}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ HTTP连接测试成功:', data);
        
        // 更新连接状态
        this.updateConnectionStatus(ConnectionStatus.CONNECTED);
        this.reconnectAttempts = 0;
        
        return true;
      } else {
        console.warn('⚠️ HTTP连接测试失败，状态码:', response.status);
        throw new Error(`HTTP连接失败，状态码: ${response.status}`);
      }
    } catch (error: any) {
      console.error('❌ HTTP连接测试失败:', error.message);
      
      // 更新连接状态
      this.updateConnectionStatus(ConnectionStatus.DISCONNECTED, error);
      
      // 尝试重连
      this.attemptReconnect();
      
      return false;
    }
  }

  /**
   * 尝试重连
   */
  private attemptReconnect() {
    if (this.reconnectAttempts >= this.config.maxRetries) {
      console.error('❌ 达到最大重连次数，停止重连');
      return;
    }
    
    this.reconnectAttempts++;
    const delay = this.config.retryDelay * Math.pow(1.5, this.reconnectAttempts - 1); // 指数退避
    
    console.log(`🔄 准备尝试第 ${this.reconnectAttempts} 次重连，延迟 ${delay}ms...`);
    
    setTimeout(() => {
      console.log(`🔄 正在进行第 ${this.reconnectAttempts} 次重连...`);
      this.testConnection();
    }, delay);
  }

  /**
   * 启动连接状态监控
   */
  private startConnectionMonitoring() {
    // 每30秒检查一次连接状态
    this.reconnectInterval = setInterval(() => {
      this.testConnection();
    }, 30000);
    
    console.log('⏱️ 已启动连接状态监控，每30秒检查一次');
  }

  /**
   * 获取客户端实例
   */
  getClient() {
    return {
      // 提供一个简化的API，用于与服务器通信
      get: async (path: string, params?: Record<string, any>) => {
        try {
          let url = `${this.baseUrl}${path}`;
          if (params) {
            const searchParams = new URLSearchParams(params).toString();
            url += `?${searchParams}`;
          }
          
          console.log(`🔄 发送HTTP GET请求: ${url}`);
          
          const startTime = Date.now();
          
          // 使用AbortController实现超时
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);
          
          const response = await fetch(url, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json'
            },
            signal: controller.signal
          });
          
          clearTimeout(timeoutId);
          
          const endTime = Date.now();
          const latency = endTime - startTime;
          
          console.log(`📋 HTTP GET响应: ${response.status} ${response.statusText}, 耗时: ${latency}ms`);
          
          if (!response.ok) {
            const errorText = await response.text();
            console.error(`❌ HTTP GET请求失败 (${path}): ${response.status} ${response.statusText}, 响应: ${errorText}`);
            throw new Error(`HTTP GET请求失败，状态码: ${response.status}, 响应: ${errorText}`);
          }
          
          const responseData = await response.json();
          console.log(`✅ HTTP GET请求成功 (${path}): 返回 ${Object.keys(responseData).length} 个键`);
          
          return responseData;
        } catch (error: any) {
          console.error(`❌ HTTP GET请求失败 (${path}):`, error.message);
          console.error(`🔍 错误详情:`, error);
          throw error;
        }
      },
      
      post: async (path: string, requestData?: any) => {
        try {
          const url = `${this.baseUrl}${path}`;
          console.log(`🔄 发送HTTP POST请求: ${url}`);
          console.log(`📋 请求数据: ${JSON.stringify(requestData, null, 2)}`);
          
          const startTime = Date.now();
          
          // 使用AbortController实现超时
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);
          
          const response = await fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: requestData ? JSON.stringify(requestData) : undefined,
            signal: controller.signal
          });
          
          clearTimeout(timeoutId);
          
          const endTime = Date.now();
          const latency = endTime - startTime;
          
          console.log(`📋 HTTP POST响应: ${response.status} ${response.statusText}, 耗时: ${latency}ms`);
          
          if (!response.ok) {
            const errorText = await response.text();
            console.error(`❌ HTTP POST请求失败 (${path}): ${response.status} ${response.statusText}, 响应: ${errorText}`);
            throw new Error(`HTTP POST请求失败，状态码: ${response.status}, 响应: ${errorText}`);
          }
          
          const responseData = await response.json();
          console.log(`✅ HTTP POST请求成功 (${path}):`, responseData);
          
          return responseData;
        } catch (error: any) {
          console.error(`❌ HTTP POST请求失败 (${path}):`, error.message);
          console.error(`🔍 错误详情:`, error);
          throw error;
        }
      }
    };
  }

  /**
   * 注册连接状态监听器
   */
  onConnectionChange(listener: (connected: boolean) => void) {
    this.connectionListeners.push(listener);
    // 立即通知当前连接状态
    listener(this.isConnected);
  }

  /**
   * 取消注册连接状态监听器
   */
  offConnectionChange(listener: (connected: boolean) => void) {
    this.connectionListeners = this.connectionListeners.filter(l => l !== listener);
  }

  /**
   * 获取当前连接状态
   */
  isConnectionActive(): boolean {
    return this.isConnected;
  }

  /**
   * 手动测试连接
   */
  async manualTestConnection(): Promise<boolean> {
    return this.testConnection();
  }

  /**
   * 清理资源
   */
  dispose() {
    if (this.reconnectInterval) {
      clearInterval(this.reconnectInterval);
      this.reconnectInterval = null;
    }
    console.log('🧹 HTTP客户端已清理');
  }
}

// 创建并导出HTTP客户端管理器实例
const httpClientManager = new HttpClientManager();

export { httpClientManager, HttpClientManager };