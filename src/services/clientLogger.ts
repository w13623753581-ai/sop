// 客户端日志器，用于浏览器环境
// 实现与winstonLogger相同的接口，但使用原生console方法

// 定义日志级别
export enum LogLevel {
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
  DEBUG = 'debug'
}

// 定义操作类型
export enum OperationType {
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  REGISTER = 'REGISTER',
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  READ = 'READ',
  IMPORT = 'IMPORT',
  EXPORT = 'EXPORT',
  RESET_PASSWORD = 'RESET_PASSWORD',
  CHANGE_PASSWORD = 'CHANGE_PASSWORD'
}

// 客户端日志器服务
export class ClientLoggerService {
  private readonly DEFAULT_CONFIG = {
    maxLogs: 1000,
    logLevel: LogLevel.INFO as LogLevel,
    syncInterval: 60 * 1000, // 1 minute
    syncUrl: '/api/logs/bulk-add'
  };
  
  private config: any;
  private syncTimer: number | null = null;
  
  constructor(config?: Partial<any>) {
    this.config = {
      ...this.DEFAULT_CONFIG,
      ...config
    };
    this.init();
  }

  private init() {
    // 初始化日志系统
    console.log('🔧 ClientLoggerService initialized with config:', this.config);
  }

  // 记录操作日志
  public operationLog(
    operation: OperationType,
    resource: string,
    success: boolean,
    userId?: string,
    extra?: any
  ) {
    const log = {
      timestamp: new Date().toISOString(),
      operation,
      resource,
      success,
      userId,
      extra
    };
    console.info('📋 Operation Log:', log);
    return log;
  }

  // 记录信息日志
  public info(message: string, context?: any) {
    console.info('ℹ️ INFO:', message, context || '');
  }

  // 记录警告日志
  public warn(message: string, context?: any) {
    console.warn('⚠️ WARN:', message, context || '');
  }

  // 记录错误日志
  public error(message: string, error?: any) {
    console.error('❌ ERROR:', message, error || '');
    if (error?.stack) {
      console.error('📋 Stack Trace:', error.stack);
    }
  }

  // 记录调试日志
  public debug(message: string, context?: any) {
    if (this.config.logLevel === LogLevel.DEBUG) {
      console.debug('🐛 DEBUG:', message, context || '');
    }
  }

  // 启动日志同步
  public startSync() {
    this.stopSync();
    this.syncTimer = window.setInterval(() => {
      this.syncLogs();
    }, this.config.syncInterval);
    console.log('🔄 Log sync started, interval:', this.config.syncInterval);
  }

  // 停止日志同步
  public stopSync() {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
      console.log('⏹️ Log sync stopped');
    }
  }

  // 同步日志到服务器
  private syncLogs() {
    // 这里实现日志同步逻辑
    console.log('📤 Syncing logs to server...');
    // 实际项目中，这里会发送日志到服务器
  }

  // 销毁日志器
  public destroy() {
    this.stopSync();
    console.log('💥 ClientLoggerService destroyed');
  }
}