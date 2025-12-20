// AceBase客户端管理服务

console.log('🚀 [acebaseClient.ts] 模块已加载，开始初始化...');

import { AceBaseClient } from 'acebase-client';
import { useConnectionStore, ConnectionStatus } from '../store/connectionStore';
import { ACEBASE_CLIENT_CONFIG } from '../core/UnifiedConfigManager';

console.log('📦 [acebaseClient.ts] 导入完成，开始创建客户端管理器...');
console.log('📋 版本信息: acebase-client', AceBaseClient.version || '未知');
console.log('⚙️ 配置信息: ACEBASE_CLIENT_CONFIG', ACEBASE_CLIENT_CONFIG);

// AceBase客户端配置类型
interface AceBaseClientConfig {
  retryDelay: number;
  maxRetries: number;
  offlineMode: boolean;
  reconnectAttempts: number;
  reconnectDelay: number;
}

// 默认配置
const DEFAULT_CONFIG: AceBaseClientConfig = {
  retryDelay: 1000,
  maxRetries: 10, // 增加最大重试次数
  offlineMode: true,
  reconnectAttempts: 10, // 增加最大重连次数
  reconnectDelay: 1000 // 减少重连延迟
};

// AceBase客户端管理器
class AceBaseClientManager {
  private client: AceBaseClient | null = null;
  private config: AceBaseClientConfig;
  private isConnected: boolean = false;
  private connectionListeners: Array<(connected: boolean) => void> = [];
  private reconnectAttempts: number = 0;
  private reconnectTimeout: NodeJS.Timeout | null = null;

  constructor(config: Partial<AceBaseClientConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    console.log('⚙️ 配置信息:', this.config);
    this.initializeClient();
    this.setupConnectionListeners();
  }

  // 初始化AceBase客户端
  private async initializeClient() {
    // 设置初始连接状态为CONNECTING
    useConnectionStore.getState().updateStatus({
      status: ConnectionStatus.CONNECTING,
      error: null
    });

    try {
      // 使用配置管理器提供的WebSocket URL
      const wsUrl = ACEBASE_CLIENT_CONFIG.url;
      const dbname = 'sop_db'; // 与后端数据库名严格匹配

      // 解析WebSocket URL，提取主机和端口
      const url = new URL(wsUrl);
      const host = url.hostname;
      const port = parseInt(url.port, 10);
      const protocol = 'http'; // 使用HTTP协议，便于使用HTTP长轮询
      
      console.log('🔄 使用HTTP协议和HTTP长轮询');
      console.log('📋 传输方式优先级: polling, websocket');
      console.log('📋 这将在WebSocket连接失败时自动切换到HTTP长轮询');

      // 创建AceBase客户端实例
      console.log('🔄 正在创建AceBase客户端实例...');
      console.log(`📝 连接参数: host=${host}, port=${port}, dbname=${dbname}, protocol=${protocol}`);
      console.log(`⚙️ 配置来源: ACEBASE_CLIENT_CONFIG`);
      
      // 验证数据库名是否匹配后端配置
      if (dbname !== 'sop_db') {
        console.error('⚠️  数据库名不匹配，后端使用sop_db，当前配置为', dbname);
      }
      
      // 检查版本兼容性
      this.checkVersionCompatibility();
      
      // 检查WebSocket URL格式
      this.validateWebSocketUrl(wsUrl);
      
      // 直接使用配置对象创建客户端实例（推荐方式）
      console.log('📝 使用配置对象创建AceBase客户端实例...');
      console.log(`📋 连接参数详情:`);
      console.log(`   - 主机: ${host}`);
      console.log(`   - 端口: ${port}`);
      console.log(`   - 数据库名: ${dbname}`);
      console.log(`   - WebSocket URL: ${wsUrl}`);
      console.log(`   - 协议: ${protocol}`);
      
      // 创建AceBase客户端实例，启用自动连接
      console.time('HTTP连接耗时');
      console.log('🔄 开始创建AceBase客户端实例...');
      
      this.client = new AceBaseClient({
        host: host,
        port: port,
        dbname: dbname,
        protocol: protocol,
        autoConnect: true, // 启用自动连接
        logLevel: 'debug', // 提高日志级别，便于调试
        offlineMode: true, // 启用离线模式作为备选
        timeout: 30000, // 增加超时时间到30秒
        autoReconnect: true, // 启用自动重连
        reconnectDelay: 1000, // 重连延迟
        maxReconnectAttempts: 5, // 最大重连次数
        // 配置传输方式，将polling放在第一位，这样当WebSocket连接失败时，客户端会自动切换到HTTP长轮询
        transports: ['polling', 'websocket'],
        // 简化配置，移除可能导致问题的复杂配置
        sync: null,
        retry: null
      });
      
      console.log('⚙️ 客户端配置:');
      console.log('   - 传输方式:', ['polling', 'websocket']);
      console.log('   - 协议:', protocol);
      console.log('   - 自动连接:', true);
      console.log('   - 离线模式:', true);
      console.log('   - 超时时间:', 30000);
      console.log('   - 自动重连:', true);

      // 设置连接事件监听器
      this.setupClientListeners();
      
      // 直接设置连接状态为CONNECTING，等待连接结果
      console.log('🔄 已初始化AceBase客户端，正在尝试连接...');
      useConnectionStore.getState().updateStatus({
        status: ConnectionStatus.CONNECTING,
        error: null
      });
      
      console.log('✅ AceBase客户端已初始化，正在连接到服务器...');
      console.log('📋 连接配置总结:');
      console.log('   - 自动连接:', this.client.config.autoConnect);
      console.log('   - 日志级别:', this.client.config.logLevel);
      console.log('   - 离线模式:', this.client.config.offlineMode);
      console.log('   - 超时时间:', this.client.config.timeout);
      console.log('   - 自动重连:', this.client.config.autoReconnect);
      console.log('   - 重连延迟:', this.client.config.reconnectDelay);
      console.log('   - 最大重连次数:', this.client.config.maxReconnectAttempts);
      
    } catch (error) {
      console.error('❌ 初始化AceBase客户端失败', new Date().toISOString());
      console.error('🔍 错误详情:', error);
      console.error('📋 错误类型:', typeof error);
      if (error instanceof Error) {
        console.error('💬 错误消息:', error.message);
        console.error('📚 错误堆栈:', error.stack);
      } else {
        console.error('📋 原始错误:', JSON.stringify(error, null, 2));
      }
      useConnectionStore.getState().updateStatus({
        status: ConnectionStatus.ERROR, // 使用ERROR状态，正确反映连接问题
        error: `初始化AceBase客户端失败: ${error instanceof Error ? error.message : String(error)}`
      });
      
      // 设置isConnected为false，正确反映实际连接状态
      this.isConnected = false;
      this.notifyConnectionChange(false);
    }
  }

  // 设置客户端事件监听器
  private setupClientListeners() {
    if (!this.client) {
      console.error('❌ 无法设置客户端事件监听器，client为null');
      return;
    }

    console.log('🔧 正在设置AceBase客户端事件监听器...');

    // 连接成功事件
    this.client.on('connect', () => {
      // 清除连接超时定时器
      if ((this.client as any)._connectTimeout) {
        clearTimeout((this.client as any)._connectTimeout);
        (this.client as any)._connectTimeout = null;
      }
      
      console.timeEnd('HTTP连接耗时');
      console.log('✅ AceBase客户端连接成功', new Date().toISOString());
      
      // 添加传输方式日志
      const transport = (this.client as any).transport?.name || 'unknown';
      console.log(`📋 连接使用的传输方式: ${transport}`);
      
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.clearReconnectTimeout();
      useConnectionStore.getState().updateStatus({
        status: ConnectionStatus.CONNECTED,
        error: null
      });
      this.notifyConnectionChange(true);
    });

    // 连接失败事件
    this.client.on('connect_error', (error) => {
      console.timeEnd('HTTP连接耗时');
      console.error('❌ AceBase客户端连接失败', new Date().toISOString());
      console.error('🔍 错误详情:', error);
      console.error('📋 错误类型:', typeof error);
      if (error instanceof Error) {
        console.error('💬 错误消息:', error.message);
        console.error('📚 错误堆栈:', error.stack);
      } else {
        console.error('📋 原始错误:', JSON.stringify(error, null, 2));
      }
      
      // 记录传输方式相关信息
      const transport = (this.client as any).transport?.name || 'unknown';
      console.error(`📋 连接使用的传输方式: ${transport}`);
      console.error(`📋 可用的传输方式: ${(this.client as any).transports || 'unknown'}`);
      
      this.isConnected = false;
      useConnectionStore.getState().updateStatus({
        status: ConnectionStatus.ERROR,
        error: `连接失败: ${error instanceof Error ? error.message : String(error)}，使用的传输方式: ${transport}`
      });
      this.notifyConnectionChange(false);
      
      // 触发自动重连
      this.autoReconnect();
    });

    // 断开连接事件
    this.client.on('disconnect', (reason) => {
      console.log('🔌 AceBase客户端断开连接:', reason);
      this.isConnected = false;
      useConnectionStore.getState().updateStatus({
        status: ConnectionStatus.DISCONNECTED,
        error: `连接断开: ${reason}`
      });
      this.notifyConnectionChange(false);
      
      // 触发自动重连
      this.autoReconnect();
    });

    // 重连事件
    this.client.on('reconnect', (attempt) => {
      console.log(`🔄 AceBase客户端正在重连... 尝试次数: ${attempt}`);
      // 记录传输方式相关信息
      const transport = (this.client as any).transport?.name || 'unknown';
      console.log(`📋 重连使用的传输方式: ${transport}`);
      useConnectionStore.getState().updateStatus({
        status: ConnectionStatus.CONNECTING
      });
    });

    // 重连失败事件
    this.client.on('reconnect_failed', () => {
      console.error('❌ AceBase客户端重连失败');
      this.isConnected = false;
      useConnectionStore.getState().updateStatus({
        status: ConnectionStatus.ERROR,
        error: '连接重连失败'
      });
      this.notifyConnectionChange(false);
    });

    // 传输方式变化事件
    this.client.on('transport', (transport) => {
      console.log(`🔄 传输方式已变更为: ${transport.name}`);
      console.log(`📋 传输方式详情:`, transport);
    });

    // 添加连接状态变化事件
    this.client.on('connection_state_changed', (state) => {
      console.log('🔄 连接状态变化:', state);
      console.log('📋 当前客户端状态:', {
        isConnected: this.isConnected,
        reconnectAttempts: this.reconnectAttempts,
        readyState: this.client?.readyState || 'unknown'
      });
      
      // 更新连接状态
      if (state === 'connected') {
        console.timeEnd('WebSocket连接耗时');
        console.log('✅ 连接状态变化：已连接');
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.clearReconnectTimeout();
        useConnectionStore.getState().updateStatus({
          status: ConnectionStatus.CONNECTED,
          error: null
        });
        this.notifyConnectionChange(true);
      } else if (state === 'connecting') {
        console.log('🔄 连接状态变化：正在连接');
        this.isConnected = false;
        useConnectionStore.getState().updateStatus({
          status: ConnectionStatus.CONNECTING,
          error: null
        });
      } else if (state === 'disconnected') {
        console.log('🔌 连接状态变化：已断开连接');
        this.isConnected = false;
        useConnectionStore.getState().updateStatus({
          status: ConnectionStatus.DISCONNECTED,
          error: `WebSocket连接已断开: ${state}`
        });
        this.notifyConnectionChange(false);
        // 触发自动重连
        this.autoReconnect();
      } else if (state === 'disconnecting') {
        console.log('🔌 连接状态变化：正在断开连接');
        this.isConnected = false;
        useConnectionStore.getState().updateStatus({
          status: ConnectionStatus.DISCONNECTED,
          error: `WebSocket正在断开连接: ${state}`
        });
        this.notifyConnectionChange(false);
      } else {
        console.warn('⚠️  未知连接状态：', state);
      }
    });
    
    // 添加WebSocket事件监听
    const checkSocketAndAddListener = () => {
      if (this.client?.socket) {
        console.log('🔧 检测到WebSocket socket已创建，添加原生错误监听器');
        this.client.socket.on('error', (error) => {
          console.error('🔌 WebSocket原生错误', new Date().toISOString());
          console.error('🔍 错误详情:', error);
          console.error('📋 错误类型:', typeof error);
          if (error instanceof Error) {
            console.error('💬 错误消息:', error.message);
            console.error('📚 错误堆栈:', error.stack);
          } else {
            console.error('📋 原始错误:', JSON.stringify(error, null, 2));
          }
        });
        return true;
      }
      return false;
    };
    
    // 立即检查并添加监听器
    if (!checkSocketAndAddListener()) {
      // 如果socket还未创建，添加延迟检查
      console.log('⏳ WebSocket socket尚未创建，将在100ms后重试添加监听器');
      setTimeout(checkSocketAndAddListener, 100);
      setTimeout(checkSocketAndAddListener, 500);
      setTimeout(checkSocketAndAddListener, 1000);
    }
  }

  // 自动重连机制
  private autoReconnect() {
    if (this.reconnectAttempts >= this.config.reconnectAttempts) {
      console.error(`❌ 已达到最大重连次数 (${this.config.reconnectAttempts})，10秒后将重置重连计数并继续尝试`);
      // 10秒后重置重连计数并继续尝试
      setTimeout(() => {
        this.reconnectAttempts = 0;
        console.log('🔄 已重置重连计数，开始新的重连周期...');
        this.autoReconnect();
      }, 10000);
      return;
    }
    
    this.reconnectAttempts++;
    // 使用指数退避算法，避免频繁重试
    const delay = Math.min(30000, this.config.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1)) + Math.random() * 500;
    
    console.log(`🔄 正在尝试重连... 次数: ${this.reconnectAttempts}/${this.config.reconnectAttempts}, 延迟: ${Math.round(delay)}ms`);
    
    this.clearReconnectTimeout();
    this.reconnectTimeout = setTimeout(() => {
      console.log(`🔄 执行重连...`);
      useConnectionStore.getState().updateStatus({
        status: ConnectionStatus.CONNECTING,
        error: null
      });
      
      try {
        // 直接创建新的客户端实例，而不是尝试重新连接
        this.reconnect();
      } catch (error) {
        console.error('❌ 重连执行失败:', error);
        // 立即尝试下一次重连
        this.autoReconnect();
      }
    }, delay);
  }
  
  // 清除重连定时器
  private clearReconnectTimeout() {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
  }

  // 设置连接配置监听器
  private setupConnectionListeners() {
    // 监听connectionStore变化，当服务器配置改变时重新连接
    const unsubscribe = useConnectionStore.subscribe((state, prevState) => {
      // 检查服务器配置是否改变
      if (
        state.serverUrl !== prevState.serverUrl ||
        state.httpPort !== prevState.httpPort ||
        state.wsPort !== prevState.wsPort ||
        state.protocol !== prevState.protocol
      ) {
        console.log('🔄 服务器配置已改变，重新连接AceBase客户端');
        this.reconnect();
      }
    });

    // 保存取消订阅函数，以便在销毁时调用
    this.connectionListeners.push(() => unsubscribe());
  }

  // 重新连接AceBase客户端
  public reconnect() {
    // 断开现有连接
    if (this.client) {
      this.client.disconnect();
      this.client = null;
    }

    // 重新初始化客户端
    this.initializeClient();
  }

  // 获取AceBase客户端实例
  public getClient(): AceBaseClient | null {
    return this.client;
  }

  // 检查是否已连接
  public isClientConnected(): boolean {
    return this.isConnected;
  }

  // 添加连接状态监听器
  public onConnectionChange(listener: (connected: boolean) => void): void {
    this.connectionListeners.push(listener);
  }

  // 移除连接状态监听器
  public offConnectionChange(listener: (connected: boolean) => void): void {
    this.connectionListeners = this.connectionListeners.filter(l => l !== listener);
  }

  // 通知连接状态变化
  private notifyConnectionChange(connected: boolean): void {
    this.connectionListeners.forEach(listener => listener(connected));
  }

  // 销毁AceBase客户端
  public destroy(): void {
    if (this.client) {
      this.client.disconnect();
      this.client = null;
    }
    // 清空监听器
    this.connectionListeners = [];
  }

  // 检查版本兼容性
  private checkVersionCompatibility() {
    const clientVersion = AceBaseClient.version || '未知';
    console.log('📋 版本检查: acebase-client版本', clientVersion);
    
    // 版本兼容性检查
    // 已知acebase-client v1.x与acebase-server v1.x兼容
    // 如果发现版本不兼容，添加明确的错误提示
    try {
      const versionParts = clientVersion.split('.').map(Number);
      if (versionParts.length >= 2) {
        const majorVersion = versionParts[0];
        const minorVersion = versionParts[1];
        console.log('🔢 版本信息: 主版本', majorVersion, '次版本', minorVersion);
        
        // 添加版本兼容性提示
        if (majorVersion < 1) {
          console.warn('⚠️  检测到acebase-client版本可能不兼容，建议升级到v1.x');
        } else {
          console.log('✅ 版本兼容性检查通过');
        }
      }
    } catch (error) {
      console.error('❌ 版本解析失败:', error);
    }
  }

  // 验证WebSocket URL格式
  private validateWebSocketUrl(url: string) {
    try {
      const parsedUrl = new URL(url);
      if (!['ws:', 'wss:'].includes(parsedUrl.protocol)) {
        throw new Error(`无效的WebSocket协议: ${parsedUrl.protocol}`);
      }
      console.log('✅ WebSocket URL格式验证通过:', url);
      return true;
    } catch (error) {
      console.error('❌ WebSocket URL格式验证失败:', error);
      return false;
    }
  }

  // 测试基本WebSocket连接
  private testBasicWebSocketConnection(wsUrl: string) {
    console.log('🔧 正在测试基本WebSocket连接...', wsUrl);
    
    try {
      const ws = new WebSocket(wsUrl);
      let connectTimeout: NodeJS.Timeout;
      
      ws.onopen = () => {
        console.log('✅ 基本WebSocket连接成功！');
        clearTimeout(connectTimeout);
        ws.close();
      };
      
      ws.onmessage = (event) => {
        console.log('📩 收到WebSocket消息:', event.data);
      };
      
      ws.onerror = (error) => {
        console.error('❌ 基本WebSocket连接错误:', error);
        clearTimeout(connectTimeout);
      };
      
      ws.onclose = (event) => {
        console.log('🔌 基本WebSocket连接关闭:', event.code, event.reason);
      };
      
      // 设置连接超时
      connectTimeout = setTimeout(() => {
        console.error('⏱️  基本WebSocket连接超时');
        ws.close();
      }, 5000);
    } catch (error) {
      console.error('💥 基本WebSocket连接测试失败:', error);
    }
  }
}

// 直接创建全局AceBase客户端管理器实例
// 注意：在模块加载时，useConnectionStore已经初始化完成，所以可以直接使用
const acebaseClientManagerInstance = new AceBaseClientManager();

// 导出实例
export const acebaseClientManager = acebaseClientManagerInstance;
export type { AceBaseClientConfig };
