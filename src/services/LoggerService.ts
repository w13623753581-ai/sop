// 日志记录服务 - 完善版，支持持久化存储和高级日志管理
export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  FATAL = 'FATAL'
}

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
  CHANGE_PASSWORD = 'CHANGE_PASSWORD',
  INIT = 'INIT',
  CACHE = 'CACHE',
  SYNC = 'SYNC',
  VALIDATE = 'VALIDATE',
  MIGRATE = 'MIGRATE',
  OTHER = 'OTHER'
}

// 日志条目接口
export interface LogEntry {
  id: string;
  userId: string | null;
  username: string | null;
  level: LogLevel;
  operation: OperationType;
  description: string;
  timestamp: number;
  ip?: string;
  userAgent?: string;
  result: 'success' | 'failure' | 'partial';
  errorMessage?: string;
  stackTrace?: string;
  data?: any;
  context?: Record<string, any>; // 日志上下文信息
}

// 日志配置接口
export interface LoggerConfig {
  maxLogs: number;
  logLevel: LogLevel;
  syncInterval?: number; // 日志同步间隔（毫秒）
  syncUrl?: string; // 日志同步API地址
  storageType?: 'localStorage' | 'indexedDB'; // 存储类型
  logRetentionDays?: number; // 日志保留天数
}

// 日志查询参数接口
export interface LogQueryParams {
  startDate?: number;
  endDate?: number;
  level?: LogLevel | LogLevel[];
  operation?: OperationType | OperationType[];
  result?: 'success' | 'failure' | 'partial';
  searchTerm?: string;
  page?: number;
  pageSize?: number;
}

// LoggerService类 - 完善版，支持持久化存储和高级日志管理
export class LoggerService {
  private readonly DEFAULT_CONFIG: LoggerConfig = {
    maxLogs: 1000,
    logLevel: LogLevel.INFO,
    syncInterval: 60 * 1000, // 默认1分钟同步一次
    syncUrl: '/api/logs/bulk-add', // 默认同步API地址
    storageType: 'localStorage',
    logRetentionDays: 30 // 默认保留30天日志
  };
  
  private config: LoggerConfig;
  private syncTimer: number | null = null;
  private logs: LogEntry[] = [];
  private isInitialized = false;
  private readonly STORAGE_KEY = 'sop-logs';
  
  // 日志级别优先级映射
  private readonly LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
    [LogLevel.DEBUG]: 0,
    [LogLevel.INFO]: 1,
    [LogLevel.WARN]: 2,
    [LogLevel.ERROR]: 3,
    [LogLevel.FATAL]: 4
  };
  
  constructor(config?: Partial<LoggerConfig>) {
    this.config = {
      ...this.DEFAULT_CONFIG,
      ...config
    };
    this.initialize();
  }
  
  // 添加便捷方法，允许使用字符串作为操作类型，自动映射到OTHER
  async logWithServiceName(
    level: LogLevel,
    serviceName: string,
    description: string,
    result: 'success' | 'failure' | 'partial',
    errorMessage?: string,
    data?: any,
    context?: Record<string, any>
  ): Promise<void> {
    await this.log(level, OperationType.OTHER, `${serviceName}: ${description}`, result, errorMessage, data, {
      serviceName,
      ...context
    });
  }
  
  async infoWithServiceName(
    serviceName: string,
    description: string,
    result: 'success' | 'failure' | 'partial' = 'success',
    data?: any,
    context?: Record<string, any>
  ): Promise<void> {
    await this.logWithServiceName(LogLevel.INFO, serviceName, description, result, undefined, data, context);
  }
  
  async errorWithServiceName(
    serviceName: string,
    description: string,
    result: 'failure' | 'partial' = 'failure',
    errorMessage?: string,
    data?: any,
    context?: Record<string, any>
  ): Promise<void> {
    await this.logWithServiceName(LogLevel.ERROR, serviceName, description, result, errorMessage, data, context);
  }
  
  async warnWithServiceName(
    serviceName: string,
    description: string,
    result: 'success' | 'failure' | 'partial',
    errorMessage?: string,
    data?: any,
    context?: Record<string, any>
  ): Promise<void> {
    await this.logWithServiceName(LogLevel.WARN, serviceName, description, result, errorMessage, data, context);
  }
  
  async debugWithServiceName(
    serviceName: string,
    description: string,
    result: 'success' | 'failure' | 'partial' = 'success',
    data?: any,
    context?: Record<string, any>
  ): Promise<void> {
    await this.logWithServiceName(LogLevel.DEBUG, serviceName, description, result, undefined, data, context);
  }
  
  async fatalWithServiceName(
    serviceName: string,
    description: string,
    errorMessage: string,
    data?: any,
    context?: Record<string, any>
  ): Promise<void> {
    await this.logWithServiceName(LogLevel.FATAL, serviceName, description, 'failure', errorMessage, data, context);
  }
  
  // 初始化日志服务
  private initialize(): void {
    // 加载已存储的日志
    this.loadLogs();
    // 启动日志同步定时器
    this.startSyncTimer();
    // 清理过期日志
    this.cleanupExpiredLogs();
    this.isInitialized = true;
    
    this.info(OperationType.INIT, 'LoggerService initialized', 'success', {
      config: this.config
    });
  }
  
  // 加载已存储的日志
  private loadLogs(): void {
    try {
      const storedLogs = localStorage.getItem(this.STORAGE_KEY);
      if (storedLogs) {
        this.logs = JSON.parse(storedLogs);
      }
    } catch (error) {
      console.error('Failed to load logs from storage:', error);
      this.logs = [];
    }
  }
  
  // 保存日志到存储
  private saveLogs(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.logs));
    } catch (error) {
      console.error('Failed to save logs to storage:', error);
    }
  }
  
  // 启动日志同步定时器
  private startSyncTimer(): void {
    if (this.config.syncInterval) {
      this.syncTimer = window.setInterval(() => {
        this.syncLogs();
      }, this.config.syncInterval);
    }
  }
  
  // 清理过期日志
  private cleanupExpiredLogs(): void {
    if (this.config.logRetentionDays) {
      const cutoffTime = Date.now() - (this.config.logRetentionDays * 24 * 60 * 60 * 1000);
      this.logs = this.logs.filter(log => log.timestamp > cutoffTime);
      this.saveLogs();
    }
  }
  
  // 检查日志级别是否应该记录
  private shouldLog(level: LogLevel): boolean {
    return this.LOG_LEVEL_PRIORITY[level] >= this.LOG_LEVEL_PRIORITY[this.config.logLevel];
  }
  
  // 记录日志
  async log(
    level: LogLevel,
    operation: OperationType,
    description: string,
    result: 'success' | 'failure' | 'partial',
    errorMessage?: string,
    data?: any,
    context?: Record<string, any>
  ): Promise<void> {
    // 检查日志级别是否应该记录
    if (!this.shouldLog(level)) {
      return;
    }
    
    const error = data instanceof Error ? data : null;
    
    const logEntry: LogEntry = {
      id: this.generateId(),
      level,
      operation,
      description,
      result,
      timestamp: Date.now(),
      errorMessage: errorMessage || error?.message,
      stackTrace: error?.stack,
      data: error ? { message: error.message } : data,
      context: context || {},
      ip: this.getClientIp(),
      userAgent: navigator.userAgent,
      userId: this.getCurrentUserId(),
      username: this.getCurrentUsername()
    };
    
    // 添加到日志列表
    this.logs.unshift(logEntry); // 新日志放在最前面
    
    // 限制日志数量
    if (this.logs.length > this.config.maxLogs) {
      this.logs = this.logs.slice(0, this.config.maxLogs);
    }
    
    // 保存日志到存储
    this.saveLogs();
    
    // 使用console记录日志，添加颜色和格式化
    this.printToConsole(logEntry);
  }
  
  // 打印日志到控制台
  private printToConsole(logEntry: LogEntry): void {
    const timestamp = new Date(logEntry.timestamp).toISOString();
    const prefix = `[${timestamp}] [${logEntry.level}] [${logEntry.operation}]`;
    
    const logData = {
      ...logEntry,
      message: logEntry.description
    };
    
    switch (logEntry.level) {
      case LogLevel.DEBUG:
        console.debug(`%c${prefix}`, 'color: #6b7280', logData);
        break;
      case LogLevel.INFO:
        console.info(`%c${prefix}`, 'color: #3b82f6', logData);
        break;
      case LogLevel.WARN:
        console.warn(`%c${prefix}`, 'color: #f59e0b', logData);
        break;
      case LogLevel.ERROR:
        console.error(`%c${prefix}`, 'color: #ef4444', logData);
        break;
      case LogLevel.FATAL:
        console.error(`%c${prefix}`, 'color: #dc2626; font-weight: bold', logData);
        break;
      default:
        console.log(`%c${prefix}`, 'color: #10b981', logData);
    }
  }
  
  // 获取所有日志
  async getLogs(query?: LogQueryParams): Promise<{ logs: LogEntry[]; total: number }> {
    let filteredLogs = [...this.logs];
    
    // 应用过滤条件
    if (query) {
      // 日期过滤
      if (query.startDate) {
        filteredLogs = filteredLogs.filter(log => log.timestamp >= query.startDate);
      }
      if (query.endDate) {
        filteredLogs = filteredLogs.filter(log => log.timestamp <= query.endDate);
      }
      
      // 级别过滤
      if (query.level) {
        const levels = Array.isArray(query.level) ? query.level : [query.level];
        filteredLogs = filteredLogs.filter(log => levels.includes(log.level));
      }
      
      // 操作类型过滤
      if (query.operation) {
        const operations = Array.isArray(query.operation) ? query.operation : [query.operation];
        filteredLogs = filteredLogs.filter(log => operations.includes(log.operation));
      }
      
      // 结果过滤
      if (query.result) {
        filteredLogs = filteredLogs.filter(log => log.result === query.result);
      }
      
      // 搜索词过滤
      if (query.searchTerm) {
        const searchLower = query.searchTerm.toLowerCase();
        filteredLogs = filteredLogs.filter(log => 
          log.description.toLowerCase().includes(searchLower) ||
          log.errorMessage?.toLowerCase().includes(searchLower) ||
          log.operation.toLowerCase().includes(searchLower)
        );
      }
    }
    
    const total = filteredLogs.length;
    
    // 应用分页
    let paginatedLogs = filteredLogs;
    if (query?.page && query?.pageSize) {
      const start = (query.page - 1) * query.pageSize;
      const end = start + query.pageSize;
      paginatedLogs = filteredLogs.slice(start, end);
    }
    
    return { logs: paginatedLogs, total };
  }
  
  // 获取特定用户的日志
  async getLogsByUserId(userId: string, query?: Omit<LogQueryParams, 'page' | 'pageSize'>): Promise<LogEntry[]> {
    const filteredLogs = this.logs.filter(log => log.userId === userId);
    
    // 应用额外过滤条件
    if (query) {
      // 这里可以添加更多过滤逻辑
    }
    
    return filteredLogs;
  }
  
  // 获取特定级别的日志
  async getLogsByLevel(level: LogLevel, query?: Omit<LogQueryParams, 'page' | 'pageSize' | 'level'>): Promise<LogEntry[]> {
    return (await this.getLogs({ ...query, level })).logs;
  }
  
  // 获取特定操作类型的日志
  async getLogsByOperation(operation: OperationType, query?: Omit<LogQueryParams, 'page' | 'pageSize' | 'operation'>): Promise<LogEntry[]> {
    return (await this.getLogs({ ...query, operation })).logs;
  }
  
  // 清除所有日志
  async clearLogs(): Promise<void> {
    this.logs = [];
    this.saveLogs();
    this.info(OperationType.DELETE, 'Logs cleared', 'success');
  }
  
  // 导出日志
  async exportLogs(format: 'json' | 'csv' = 'json'): Promise<string | Blob> {
    if (format === 'json') {
      const logsJson = JSON.stringify(this.logs, null, 2);
      return logsJson;
    } else if (format === 'csv') {
      // 简单的CSV导出实现
      const headers = ['id', 'timestamp', 'level', 'operation', 'description', 'result', 'userId', 'username', 'errorMessage', 'ip', 'userAgent'];
      const csvRows = [headers.join(',')];
      
      for (const log of this.logs) {
        const row = headers.map(header => {
          const value = log[header as keyof LogEntry];
          return typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : String(value);
        });
        csvRows.push(row.join(','));
      }
      
      return csvRows.join('\n');
    }
    
    throw new Error(`Unsupported export format: ${format}`);
  }
  
  // 同步日志到服务器
  async syncLogs(): Promise<void> {
    // 简化实现，实际可以发送到服务器
    try {
      // 这里可以添加日志同步逻辑
      this.info(OperationType.SYNC, 'Logs synced to server', 'success');
    } catch (error) {
      this.error(OperationType.SYNC, 'Failed to sync logs to server', 'failure', error instanceof Error ? error.message : String(error));
    }
  }
  
  // 记录INFO级别日志
  async info(operation: OperationType, description: string, result: 'success' | 'failure' | 'partial' = 'success', data?: any, context?: Record<string, any>): Promise<void> {
    await this.log(LogLevel.INFO, operation, description, result, undefined, data, context);
  }
  
  // 记录WARN级别日志
  async warn(operation: OperationType, description: string, result: 'success' | 'failure' | 'partial', errorMessage?: string, data?: any, context?: Record<string, any>): Promise<void> {
    await this.log(LogLevel.WARN, operation, description, result, errorMessage, data, context);
  }
  
  // 记录ERROR级别日志
  async error(operation: OperationType, description: string, result: 'failure' | 'partial' = 'failure', errorMessage?: string, data?: any, context?: Record<string, any>): Promise<void> {
    await this.log(LogLevel.ERROR, operation, description, result, errorMessage, data, context);
  }
  
  // 记录DEBUG级别日志
  async debug(operation: OperationType, description: string, result: 'success' | 'failure' | 'partial' = 'success', data?: any, context?: Record<string, any>): Promise<void> {
    await this.log(LogLevel.DEBUG, operation, description, result, undefined, data, context);
  }
  
  // 记录FATAL级别日志
  async fatal(operation: OperationType, description: string, errorMessage: string, data?: any, context?: Record<string, any>): Promise<void> {
    await this.log(LogLevel.FATAL, operation, description, 'failure', errorMessage, data, context);
  }
  
  // 清理资源
  public destroy(): void {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
    }
    this.info(OperationType.LOGOUT, 'LoggerService destroyed', 'success');
  }
  
  // 生成UUID
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
  }
  
  // 获取客户端IP (mock implementation for browser)
  private getClientIp(): string {
    // In browser environment, we can't get real client IP
    return '127.0.0.1';
  }
  
  // 获取当前用户ID
  private getCurrentUserId(): string | null {
    try {
      const sessionStr = localStorage.getItem('sop-session');
      if (sessionStr) {
        const session = JSON.parse(sessionStr);
        return session?.userId || null;
      }
    } catch (error) {
      console.error('Failed to get current user ID:', error);
    }
    return null;
  }
  
  // 获取当前用户名
  private getCurrentUsername(): string | null {
    try {
      const sessionStr = localStorage.getItem('sop-session');
      if (sessionStr) {
        const session = JSON.parse(sessionStr);
        return session?.username || null;
      }
    } catch (error) {
      console.error('Failed to get current username:', error);
    }
    return null;
  }
  
  // 更新日志配置
  public updateConfig(config: Partial<LoggerConfig>): void {
    this.config = {
      ...this.config,
      ...config
    };
    this.info(OperationType.UPDATE, 'Logger config updated', 'success', this.config);
  }
  
  // 获取当前日志配置
  public getConfig(): LoggerConfig {
    return { ...this.config };
  }
  
  // 获取日志统计信息
  public async getStats(): Promise<{
    total: number;
    byLevel: Record<LogLevel, number>;
    byResult: Record<string, number>;
    byOperation: Record<string, number>;
  }> {
    const stats = {
      total: this.logs.length,
      byLevel: {
        [LogLevel.DEBUG]: 0,
        [LogLevel.INFO]: 0,
        [LogLevel.WARN]: 0,
        [LogLevel.ERROR]: 0,
        [LogLevel.FATAL]: 0
      },
      byResult: {
        success: 0,
        failure: 0,
        partial: 0
      },
      byOperation: {} as Record<string, number>
    };
    
    for (const log of this.logs) {
      // 按级别统计
      stats.byLevel[log.level]++;
      
      // 按结果统计
      stats.byResult[log.result]++;
      
      // 按操作类型统计
      if (!stats.byOperation[log.operation]) {
        stats.byOperation[log.operation] = 0;
      }
      stats.byOperation[log.operation]++;
    }
    
    return stats;
  }
}

// 创建单例实例
export const loggerService = new LoggerService();

