/**
 * 错误处理器
 * 统一错误处理，提供错误分类、日志记录和恢复机制
 */
class ErrorHandler {
  constructor() {
    this.errorLog = [];
    this.errorHandlers = new Map();
    this.globalErrorHandler = null;
    this.maxLogSize = 1000;
    this.enableLogging = true;
  }

  /**
   * 处理错误
   * @param {Error} error - 错误对象
   * @param {Object} context - 错误上下文
   */
  handle(error, context = {}) {
    const errorInfo = {
      id: Date.now() + Math.random(),
      timestamp: new Date(),
      error,
      context,
      type: this.classifyError(error),
      severity: this.determineSeverity(error, context)
    };

    // 记录错误日志
    if (this.enableLogging) {
      this.logError(errorInfo);
    }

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
   * @param {Error} error - 错误对象
   * @returns {string} 错误类型
   */
  classifyError(error) {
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
   * @param {Error} error - 错误对象
   * @param {Object} context - 错误上下文
   * @returns {string} 严重程度
   */
  determineSeverity(error, context) {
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
   * 记录错误日志
   * @param {Object} errorInfo - 错误信息
   */
  logError(errorInfo) {
    const logEntry = {
      ...errorInfo,
      stack: errorInfo.error.stack,
      message: errorInfo.error.message
    };

    this.errorLog.push(logEntry);

    // 限制日志大小
    if (this.errorLog.length > this.maxLogSize) {
      this.errorLog = this.errorLog.slice(-this.maxLogSize);
    }

    // 控制台输出
    console.group(`[ErrorHandler] ${errorInfo.type} (${errorInfo.severity})`);
    console.error('错误信息:', errorInfo.error.message);
    console.error('时间:', errorInfo.timestamp);
    console.error('上下文:', errorInfo.context);
    if (errorInfo.error.stack) {
      console.error('堆栈:', errorInfo.error.stack);
    }
    console.groupEnd();
  }

  /**
   * 注册错误类型处理器
   * @param {string} type - 错误类型
   * @param {Function} handler - 处理器函数
   */
  registerTypeHandler(type, handler) {
    if (!this.errorHandlers.has(type)) {
      this.errorHandlers.set(type, []);
    }
    this.errorHandlers.get(type).push(handler);
  }

  /**
   * 执行类型特定的错误处理器
   * @param {Object} errorInfo - 错误信息
   */
  executeTypeHandler(errorInfo) {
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
  setGlobalHandler(handler) {
    this.globalErrorHandler = handler;
  }

  /**
   * 尝试错误恢复
   * @param {Object} errorInfo - 错误信息
   */
  attemptRecovery(errorInfo) {
    const { type, severity, context } = errorInfo;

    if (severity === 'critical') {
      console.warn('[ErrorHandler] 严重错误，跳过自动恢复');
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
        console.log(`[ErrorHandler] 无特定恢复策略的错误类型: ${type}`);
    }
  }

  /**
   * 网络错误恢复
   * @param {Object} errorInfo - 错误信息
   */
  recoverNetworkError(errorInfo) {
    console.log('[ErrorHandler] 尝试网络错误恢复');
    // 可以在这里实现重试逻辑、离线模式切换等
  }

  /**
   * 存储错误恢复
   * @param {Object} errorInfo - 错误信息
   */
  recoverStorageError(errorInfo) {
    console.log('[ErrorHandler] 尝试存储错误恢复');
    // 可以在这里实现存储清理、降级存储等
  }

  /**
   * 超时错误恢复
   * @param {Object} errorInfo - 错误信息
   */
  recoverTimeoutError(errorInfo) {
    console.log('[ErrorHandler] 尝试超时错误恢复');
    // 可以在这里实现超时重试、降级处理等
  }

  /**
   * 获取错误日志
   * @param {Object} options - 查询选项
   * @returns {Array} 错误日志
   */
  getErrorLog(options = {}) {
    const { 
      type = null, 
      severity = null, 
      limit = 100, 
      startTime = null, 
      endTime = null 
    } = options;

    let filteredLog = this.errorLog;

    if (type) {
      filteredLog = filteredLog.filter(entry => entry.type === type);
    }

    if (severity) {
      filteredLog = filteredLog.filter(entry => entry.severity === severity);
    }

    if (startTime) {
      filteredLog = filteredLog.filter(entry => entry.timestamp >= startTime);
    }

    if (endTime) {
      filteredLog = filteredLog.filter(entry => entry.timestamp <= endTime);
    }

    return filteredLog.slice(-limit);
  }

  /**
   * 获取错误统计
   * @param {Object} options - 查询选项
   * @returns {Object} 错误统计
   */
  getErrorStats(options = {}) {
    const { startTime = null, endTime = null } = options;
    
    let filteredLog = this.errorLog;

    if (startTime) {
      filteredLog = filteredLog.filter(entry => entry.timestamp >= startTime);
    }

    if (endTime) {
      filteredLog = filteredLog.filter(entry => entry.timestamp <= endTime);
    }

    const stats = {
      total: filteredLog.length,
      byType: {},
      bySeverity: {},
      recent: filteredLog.slice(-10)
    };

    filteredLog.forEach(entry => {
      stats.byType[entry.type] = (stats.byType[entry.type] || 0) + 1;
      stats.bySeverity[entry.severity] = (stats.bySeverity[entry.severity] || 0) + 1;
    });

    return stats;
  }

  /**
   * 清除错误日志
   * @param {Object} options - 清除选项
   */
  clearErrorLog(options = {}) {
    const { before = null, type = null, severity = null } = options;

    if (before || type || severity) {
      this.errorLog = this.errorLog.filter(entry => {
        if (before && entry.timestamp < before) return false;
        if (type && entry.type !== type) return false;
        if (severity && entry.severity !== severity) return false;
        return true;
      });
    } else {
      this.errorLog = [];
    }

    console.log('[ErrorHandler] 错误日志已清除');
  }

  /**
   * 启用/禁用日志记录
   * @param {boolean} enabled - 是否启用
   */
  setLogging(enabled) {
    this.enableLogging = enabled;
  }

  /**
   * 设置日志大小限制
   * @param {number} size - 最大日志条目数
   */
  setMaxLogSize(size) {
    this.maxLogSize = size;
    if (this.errorLog.length > size) {
      this.errorLog = this.errorLog.slice(-size);
    }
  }

  /**
   * 创建包装函数，自动捕获错误
   * @param {Function} fn - 原始函数
   * @param {Object} context - 错误上下文
   * @returns {Function} 包装后的函数
   */
  wrap(fn, context = {}) {
    return (...args) => {
      try {
        const result = fn(...args);
        
        // 如果返回的是Promise，处理异步错误
        if (result && typeof result.then === 'function') {
          return result.catch(error => {
            this.handle(error, { ...context, args });
            throw error;
          });
        }
        
        return result;
      } catch (error) {
        this.handle(error, { ...context, args });
        throw error;
      }
    };
  }

  /**
   * 清理资源
   */
  cleanup() {
    this.clearErrorLog();
    this.errorHandlers.clear();
    this.globalErrorHandler = null;
    console.log('[ErrorHandler] 错误处理器已清理');
  }
}

// 创建全局错误处理器实例
const errorHandler = new ErrorHandler();

// 导出实例和类
export { ErrorHandler, errorHandler };

// 为了方便使用，也提供默认导出
export default errorHandler;