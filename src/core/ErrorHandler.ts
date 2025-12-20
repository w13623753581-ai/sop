/**
 * 错误处理器
 * 统一错误处理，提供错误分类和恢复机制
 */

class ErrorHandler {
  // 错误处理相关
  private errorHandlers: Map<string, Array<(errorInfo: any) => void>>;
  private globalErrorHandler: ((errorInfo: any) => void) | null;

  constructor() {
    // 错误处理相关
    this.errorHandlers = new Map();
    this.globalErrorHandler = null;
  }

  /**
   * 处理错误
   * @param error - 错误对象
   * @param context - 错误上下文
   */
  handle(error: Error, context: any = {}): any {
    const errorInfo = {
      id: Date.now() + Math.random(),
      timestamp: new Date(),
      error,
      context,
      type: this.classifyError(error),
      severity: this.determineSeverity(error, context)
    };

    // 执行特定类型错误处理器
    this.executeTypeHandler(errorInfo);

    // 执行全局错误处理器
    if (this.globalErrorHandler) {
      try {
        this.globalErrorHandler(errorInfo);
      } catch (handlerError) {
        console.error('全局错误处理器执行失败:', handlerError);
      }
    }

    // 尝试错误恢复
    this.attemptRecovery(errorInfo);

    return errorInfo;
  }

  /**
   * 错误分类
   * @param error - 错误对象
   * @returns 错误类型
   */
  classifyError(error: Error): string {
    if (error.name === 'TypeError') {
      return 'type_error';
    } else if (error.name === 'ReferenceError') {
      return 'reference_error';
    } else if (error.name === 'SyntaxError') {
      return 'syntax_error';
    } else if (error.name === 'RangeError') {
      return 'range_error';
    } else if (error.message.includes('network')) {
      return 'network_error';
    } else if (error.message.includes('timeout')) {
      return 'timeout_error';
    } else if (error.message.includes('permission')) {
      return 'permission_error';
    } else if (error.message.includes('storage')) {
      return 'storage_error';
    } else {
      return 'unknown_error';
    }
  }

  /**
   * 确定错误严重程度
   * @param error - 错误对象
   * @param context - 错误上下文
   * @returns 严重程度
   */
  determineSeverity(error: Error, context: any): string {
    const { isCritical = false, isRecoverable = true } = context;

    if (isCritical) {
      return 'critical';
    } else if (!isRecoverable) {
      return 'high';
    } else if (error.message.includes('warning')) {
      return 'low';
    } else {
      return 'medium';
    }
  }

  /**
   * 注册错误类型处理器
   * @param {string} type - 错误类型
   * @param {Function} handler - 处理器函数
   */
  registerTypeHandler(type: string, handler: (errorInfo: any) => void): void {
    if (!this.errorHandlers.has(type)) {
      this.errorHandlers.set(type, []);
    }
    this.errorHandlers.get(type)?.push(handler);
  }

  /**
   * 执行类型特定的错误处理器
   * @param {Object} errorInfo - 错误信息
   */
  executeTypeHandler(errorInfo: any): void {
    const handlers = this.errorHandlers.get(errorInfo.type) || [];
    
    handlers.forEach(handler => {
      try {
        handler(errorInfo);
      } catch (handlerError) {
        console.error(`错误类型处理器 ${errorInfo.type} 执行失败:`, handlerError);
      }
    });
  }

  /**
   * 设置全局错误处理器
   * @param {Function} handler - 全局处理器函数
   */
  setGlobalHandler(handler: (errorInfo: any) => void): void {
    this.globalErrorHandler = handler;
  }

  /**
   * 尝试错误恢复
   * @param {Object} errorInfo - 错误信息
   */
  attemptRecovery(errorInfo: any): void {
    const { type, severity } = errorInfo;

    if (severity === 'critical') {
      console.warn('[ErrorHandler] 严重错误，跳过自动恢复', errorInfo);
      return;
    }

    // 根据错误类型执行恢复策略
    switch (type) {
      case 'network_error':
        this.recoverNetworkError(errorInfo);
        break;
      case 'storage_error':
        this.recoverStorageError(errorInfo);
        break;
      case 'timeout_error':
        this.recoverTimeoutError(errorInfo);
        break;
      default:
        console.log(`[ErrorHandler] 无特定恢复策略的错误类型: ${type}`, errorInfo);
    }
  }

  /**
   * 网络错误恢复
   * @param {Object} errorInfo - 错误信息
   */
  recoverNetworkError(errorInfo: any): void {
    console.log('[ErrorHandler] 尝试网络错误恢复', errorInfo);
    // 可以在这里实现重试逻辑、离线模式切换等
  }

  /**
   * 存储错误恢复
   * @param {Object} errorInfo - 错误信息
   */
  recoverStorageError(errorInfo: any): void {
    console.log('[ErrorHandler] 尝试存储错误恢复', errorInfo);
    // 可以在这里实现存储清理、降级存储等
  }

  /**
   * 超时错误恢复
   * @param {Object} errorInfo - 错误信息
   */
  recoverTimeoutError(errorInfo: any): void {
    console.log('[ErrorHandler] 尝试超时错误恢复', errorInfo);
    // 可以在这里实现超时重试、降级处理等
  }

  /**
   * 创建包装函数，自动捕获错误
   * @param {Function} fn - 原始函数
   * @param {Object} context - 错误上下文
   * @returns {Function} 包装后的函数
   */
  wrap<T extends (...args: any[]) => any>(fn: T, context: any = {}): T {
    return ((...args: Parameters<T>): ReturnType<T> => {
      try {
        const result = fn(...args);
        
        // 如果返回的是Promise，处理异步错误
        if (result && typeof result.then === 'function') {
          return (result as Promise<any>).catch(error => {
            this.handle(error, { ...context, args });
            throw error;
          }) as ReturnType<T>;
        }
        
        return result;
      } catch (error) {
        this.handle(error as Error, { ...context, args });
        throw error;
      }
    }) as T;
  }

  /**
   * 清理资源
   */
  cleanup(): void {
    this.errorHandlers.clear();
    this.globalErrorHandler = null;
  }

  /**
   * 记录信息日志
   * @param message - 日志消息
   * @param context - 日志上下文
   * @param component - 组件名称
   */
  info(message: string, context: any = {}, component: string = ''): void {
    console.info(`[${component}] ${message}`, context);
  }

  /**
   * 记录警告日志
   * @param message - 日志消息
   * @param context - 日志上下文
   * @param component - 组件名称
   */
  warn(message: string, context: any = {}, component: string = ''): void {
    this.handle(new Error(message), { ...context, component, severity: 'low' });
  }

  /**
   * 记录错误日志
   * @param message - 日志消息
   * @param context - 日志上下文
   * @param component - 组件名称
   */
  error(message: string, context: any = {}, component: string = ''): void {
    this.handle(new Error(message), { ...context, component, severity: 'high' });
  }
}

// 创建全局错误处理器实例
const errorHandler = new ErrorHandler();

// 导出实例和类
export { ErrorHandler, errorHandler };

// 为了方便使用，也提供默认导出
export default errorHandler;