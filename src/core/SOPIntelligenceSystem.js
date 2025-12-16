import { EventEmitter } from '../utils/EventEmitter.js';

// 导入所有智能子系统
import { MicroserviceRegistry } from '../microservices/MicroserviceRegistry.js';
import { AIIntegrationManager } from '../ai/AIIntegrationManager.js';
import { IntelligentReminderEngine } from '../reminders/IntelligentReminderEngine.js';
import { NaturalLanguageProcessor } from '../nlp/NaturalLanguageProcessor.js';
import { BehaviorPredictionModel } from '../ml/BehaviorPredictionModel.js';

export class SOPIntelligenceSystem extends EventEmitter {
  constructor() {
    super();
    this.initialized = false;
    this.services = new Map();
    this.systemHealth = new Map();
    this.performanceMetrics = new Map();
    this.userSessions = new Map();
    this.globalContext = new Map();
    
    // 添加AI调用频率控制
    this.aiCallHistory = new Map();
    
    // 添加数据缓存
    this.dataCache = new Map();
    
    this.config = {
      enableMicroservices: true,
      enableAIIntegration: true,
      enableSmartReminders: true,
      enableNLP: true,
      enableMLPredictions: true,
      enableRealTimeProcessing: true,
      enableFaultTolerance: true,
      enablePerformanceMonitoring: true,
      enableAICallThrottling: true, // 启用AI调用节流
      enableDataCaching: true, // 启用数据缓存
      systemCheckInterval: 30000, // 30秒
      metricsRetentionTime: 24 * 60 * 60 * 1000, // 24小时
      maxUserSessions: 1000,
      sessionTimeout: 30 * 60 * 1000, // 30分钟
      aiCallThrottleLimit: 10, // 每分钟最大AI调用次数
      aiCallThrottleWindow: 60000, // 节流窗口大小（毫秒）
      dataCacheDuration: 5 * 60 * 1000, // 数据缓存时间（5分钟）
      maxCacheSize: 100 // 最大缓存项数量
    };
    
    this.initializeSubsystems();
  }
  
  async initializeSubsystems() {
    try {
      this.log('初始化 SOP 智能系统...');
      
      // 初始化微服务注册表
      if (this.config.enableMicroservices) {
        this.microserviceRegistry = new MicroserviceRegistry();
        await this.microserviceRegistry.initialize();
        this.services.set('microserviceRegistry', this.microserviceRegistry);
        this.log('微服务注册表初始化完成');
      }
      
      // 初始化AI集成管理器
      if (this.config.enableAIIntegration) {
        this.aiIntegrationManager = new AIIntegrationManager();
        await this.aiIntegrationManager.initialize();
        this.services.set('aiIntegrationManager', this.aiIntegrationManager);
        this.log('AI集成管理器初始化完成');
      }
      
      // 初始化智能提醒引擎
      if (this.config.enableSmartReminders) {
        this.intelligentReminderEngine = new IntelligentReminderEngine();
        await this.intelligentReminderEngine.initialize();
        this.services.set('intelligentReminderEngine', this.intelligentReminderEngine);
        this.log('智能提醒引擎初始化完成');
      }
      
      // 初始化自然语言处理器
      if (this.config.enableNLP) {
        this.naturalLanguageProcessor = new NaturalLanguageProcessor();
        await this.naturalLanguageProcessor.initialize();
        this.services.set('naturalLanguageProcessor', this.naturalLanguageProcessor);
        this.log('自然语言处理器初始化完成');
      }
      
      // 初始化机器学习行为预测模型
      if (this.config.enableMLPredictions) {
        this.behaviorPredictionModel = new BehaviorPredictionModel();
        await this.behaviorPredictionModel.initialize();
        this.services.set('behaviorPredictionModel', this.behaviorPredictionModel);
        this.log('机器学习行为预测模型初始化完成');
      }
      
      // 设置系统间通信
      await this.setupInterSystemCommunication();
      
      // 启动系统健康检查
      if (this.config.enableFaultTolerance) {
        this.startSystemHealthCheck();
      }
      
      // 启动性能监控
      if (this.config.enablePerformanceMonitoring) {
        this.startPerformanceMonitoring();
      }
      
      this.initialized = true;
      this.emit('initialized');
      this.log('SOP 智能系统初始化完成');
      
    } catch (error) {
      this.error('SOP 智能系统初始化失败:', error);
      this.emit('initializationFailed', error);
      throw error;
    }
  }
  
  async setupInterSystemCommunication() {
    // 设置AI集成管理器与智能提醒引擎的通信
    if (this.aiIntegrationManager && this.intelligentReminderEngine) {
      this.aiIntegrationManager.on('assistantResponse', (data) => {
        // AI助手响应时，智能提醒引擎可以调整提醒策略
        this.intelligentReminderEngine.processAIResponse(data);
      });
      
      this.intelligentReminderEngine.on('reminderTriggered', (data) => {
        // 提醒触发时，AI助手可以提供上下文相关的建议
        this.aiIntegrationManager.processReminderEvent(data);
      });
    }
    
    // 设置NLP处理器与AI集成管理器的通信
    if (this.naturalLanguageProcessor && this.aiIntegrationManager) {
      this.naturalLanguageProcessor.on('intentRecognized', (data) => {
        // 识别用户意图后，AI助手可以提供相应的响应
        this.aiIntegrationManager.processUserIntent(data);
      });
    }
    
    // 设置行为预测模型与各系统的通信
    if (this.behaviorPredictionModel) {
      this.behaviorPredictionModel.on('behaviorPredicted', (data) => {
        // 行为预测结果可以用于调整提醒策略和AI响应
        if (this.intelligentReminderEngine) {
          this.intelligentReminderEngine.processBehaviorPrediction(data);
        }
        if (this.aiIntegrationManager) {
          this.aiIntegrationManager.processBehaviorPrediction(data);
        }
      });
    }
    
    // 设置微服务注册表与AI集成管理器的通信
    if (this.microserviceRegistry && this.aiIntegrationManager) {
      this.microserviceRegistry.on('serviceHealthChanged', (data) => {
        // 服务健康状态变化时，AI助手可以通知用户
        this.aiIntegrationManager.processServiceHealthChange(data);
      });
    }
  }
  
  startSystemHealthCheck() {
    this.healthCheckInterval = setInterval(() => {
      this.performSystemHealthCheck();
    }, this.config.systemCheckInterval);
  }
  
  async performSystemHealthCheck() {
    try {
      const healthStatus = {
        timestamp: Date.now(),
        overall: 'healthy',
        services: {}
      };
      
      // 检查各个子系统的健康状态
      for (const [serviceName, service] of this.services) {
        try {
          let health = 'unknown';
          
          if (service.getHealth) {
            health = await service.getHealth();
          } else if (service.isInitialized !== undefined) {
            health = service.isInitialized ? 'healthy' : 'unhealthy';
          }
          
          healthStatus.services[serviceName] = health;
          
          if (health === 'unhealthy' || health === 'error') {
            healthStatus.overall = 'degraded';
          }
          
        } catch (error) {
          healthStatus.services[serviceName] = 'error';
          healthStatus.overall = 'degraded';
          this.error(`服务 ${serviceName} 健康检查失败:`, error);
        }
      }
      
      this.systemHealth.set('current', healthStatus);
      this.emit('healthCheckCompleted', healthStatus);
      
      // 如果系统状态不佳，触发恢复机制
      if (healthStatus.overall !== 'healthy') {
        await this.performSystemRecovery();
      }
      
    } catch (error) {
      this.error('系统健康检查失败:', error);
      this.systemHealth.set('current', {
        timestamp: Date.now(),
        overall: 'error',
        error: error.message
      });
    }
  }
  
  async performSystemRecovery() {
    this.log('执行系统恢复...');
    
    try {
      // 尝试重启不健康的组件
      const healthStatus = this.systemHealth.get('current');
      
      for (const [serviceName, status] of Object.entries(healthStatus.services)) {
        if (status === 'unhealthy' || status === 'error') {
          try {
            const service = this.services.get(serviceName);
            
            if (service && service.restart) {
              await service.restart();
              this.log(`服务 ${serviceName} 重启完成`);
            } else if (service && service.initialize) {
              // 如果没有重启方法，尝试重新初始化
              await service.initialize();
              this.log(`服务 ${serviceName} 重新初始化完成`);
            }
            
          } catch (error) {
            this.error(`服务 ${serviceName} 恢复失败:`, error);
          }
        }
      }
      
      this.emit('systemRecoveryCompleted');
      
    } catch (error) {
      this.error('系统恢复失败:', error);
      this.emit('systemRecoveryFailed', error);
    }
  }
  
  startPerformanceMonitoring() {
    this.performanceMonitoringInterval = setInterval(() => {
      this.collectPerformanceMetrics();
    }, 60000); // 每分钟收集一次
  }
  
  async collectPerformanceMetrics() {
    try {
      const metrics = {
        timestamp: Date.now(),
        memory: this.getMemoryUsage(),
        services: {}
      };
      
      // 收集各个子系统的性能指标
      for (const [serviceName, service] of this.services) {
        try {
          if (service.getMetrics) {
            const serviceMetrics = await service.getMetrics();
            metrics.services[serviceName] = serviceMetrics;
          }
        } catch (error) {
          this.error(`收集服务 ${serviceName} 性能指标失败:`, error);
        }
      }
      
      // 存储性能指标
      this.performanceMetrics.set(`metrics_${Date.now()}`, metrics);
      
      // 清理过期的性能指标
      this.cleanupExpiredMetrics();
      
      this.emit('performanceMetricsCollected', metrics);
      
    } catch (error) {
      this.error('收集性能指标失败:', error);
    }
  }
  
  getMemoryUsage() {
    if (typeof window !== 'undefined' && window.performance && window.performance.memory) {
      return {
        used: window.performance.memory.usedJSHeapSize,
        total: window.performance.memory.totalJSHeapSize,
        limit: window.performance.memory.jsHeapSizeLimit
      };
    }
    
    return null;
  }
  
  cleanupExpiredMetrics() {
    const now = Date.now();
    const expirationTime = this.config.metricsRetentionTime;
    
    for (const [key, metrics] of this.performanceMetrics) {
      if (key.startsWith('metrics_')) {
        const timestamp = parseInt(key.split('_')[1]);
        if (now - timestamp > expirationTime) {
          this.performanceMetrics.delete(key);
        }
      }
    }
  }
  
  // 用户会话管理
  async createUserSession(userId, sessionData = {}) {
    try {
      const sessionId = this.generateSessionId();
      const session = {
        id: sessionId,
        userId,
        createdAt: Date.now(),
        lastActivity: Date.now(),
        context: new Map(),
        preferences: sessionData.preferences || {},
        permissions: sessionData.permissions || {}
      };
      
      this.userSessions.set(sessionId, session);
      
      // 为每个用户初始化个性化服务
      await this.initializeUserServices(userId, sessionId);
      
      this.emit('userSessionCreated', { sessionId, userId });
      
      return sessionId;
      
    } catch (error) {
      this.error('创建用户会话失败:', error);
      throw error;
    }
  }
  
  async initializeUserServices(userId, sessionId) {
    try {
      // 为用户初始化AI助手
      if (this.aiIntegrationManager) {
        await this.aiIntegrationManager.createPersonalizedAssistant(userId, sessionId);
      }
      
      // 为用户初始化个性化提醒
      if (this.intelligentReminderEngine) {
        await this.intelligentReminderEngine.initializeUserReminders(userId);
      }
      
      // 为用户初始化行为预测
      if (this.behaviorPredictionModel) {
        await this.behaviorPredictionModel.loadUserModel(userId);
      }
      
      this.log(`用户 ${userId} 的个性化服务初始化完成`);
      
    } catch (error) {
      this.error(`初始化用户 ${userId} 的个性化服务失败:`, error);
    }
  }
  
  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  async updateSessionActivity(sessionId) {
    const session = this.userSessions.get(sessionId);
    if (session) {
      session.lastActivity = Date.now();
    }
  }
  
  async endUserSession(sessionId) {
    try {
      const session = this.userSessions.get(sessionId);
      if (!session) {
        return;
      }
      
      // 清理用户的个性化服务
      if (this.aiIntegrationManager) {
        await this.aiIntegrationManager.removePersonalizedAssistant(session.userId);
      }
      
      if (this.intelligentReminderEngine) {
        await this.intelligentReminderEngine.cleanupUserReminders(session.userId);
      }
      
      this.userSessions.delete(sessionId);
      this.emit('userSessionEnded', { sessionId, userId: session.userId });
      
    } catch (error) {
      this.error('结束用户会话失败:', error);
    }
  }
  
  // 全局上下文管理
  setGlobalContext(key, value) {
    this.globalContext.set(key, value);
    this.emit('globalContextUpdated', { key, value });
  }
  
  getGlobalContext(key) {
    return this.globalContext.get(key);
  }
  
  // 统一的服务访问接口
  getService(serviceName) {
    return this.services.get(serviceName);
  }
  
  // 智能功能集成接口
  async processUserInput(userId, input, context = {}) {
    try {
      const results = {};
      
      // 自然语言处理
      if (this.naturalLanguageProcessor) {
        const nlpResult = await this.naturalLanguageProcessor.process(input, context);
        results.nlp = nlpResult;
      }
      
      // AI助手响应
      if (this.aiIntegrationManager) {
        const aiResult = await this.aiIntegrationManager.generateResponse(userId, input, context);
        results.ai = aiResult;
      }
      
      // 行为预测
      if (this.behaviorPredictionModel) {
        const predictionResult = await this.behaviorPredictionModel.predict(userId, input);
        results.prediction = predictionResult;
      }
      
      // 智能提醒
      if (this.intelligentReminderEngine) {
        const reminderResult = await this.intelligentReminderEngine.processUserInput(userId, input, context);
        results.reminders = reminderResult;
      }
      
      return results;
      
    } catch (error) {
      this.error('处理用户输入失败:', error);
      throw error;
    }
  }
  
  async getSystemStatus() {
    return {
      initialized: this.initialized,
      health: this.systemHealth.get('current') || { overall: 'unknown' },
      services: Array.from(this.services.keys()),
      activeSessions: this.userSessions.size,
      globalContext: Array.from(this.globalContext.keys()),
      uptime: Date.now() - this.startupTime
    };
  }
  
  // AI调用频率控制
  canMakeAICall(userId) {
    if (!this.config.enableAICallThrottling) {
      return true;
    }
    
    this.cleanupOldAICalls();
    
    const calls = this.aiCallHistory.get(userId) || [];
    return calls.length < this.config.aiCallThrottleLimit;
  }
  
  recordAICall(userId) {
    if (!this.config.enableAICallThrottling) {
      return;
    }
    
    this.cleanupOldAICalls();
    
    const calls = this.aiCallHistory.get(userId) || [];
    calls.push(Date.now());
    this.aiCallHistory.set(userId, calls);
  }
  
  cleanupOldAICalls() {
    const now = Date.now();
    const windowStart = now - this.config.aiCallThrottleWindow;
    
    for (const [userId, calls] of this.aiCallHistory) {
      const filteredCalls = calls.filter(timestamp => timestamp > windowStart);
      if (filteredCalls.length === 0) {
        this.aiCallHistory.delete(userId);
      } else {
        this.aiCallHistory.set(userId, filteredCalls);
      }
    }
  }
  
  // 数据缓存管理
  getCachedData(key) {
    if (!this.config.enableDataCaching) {
      return null;
    }
    
    this.cleanupExpiredCache();
    
    const cachedItem = this.dataCache.get(key);
    if (cachedItem) {
      return cachedItem.data;
    }
    return null;
  }
  
  setCachedData(key, data) {
    if (!this.config.enableDataCaching) {
      return;
    }
    
    this.cleanupExpiredCache();
    
    // 如果缓存已满，移除最早的缓存项
    if (this.dataCache.size >= this.config.maxCacheSize) {
      const oldestKey = this.dataCache.keys().next().value;
      this.dataCache.delete(oldestKey);
    }
    
    this.dataCache.set(key, {
      data,
      timestamp: Date.now()
    });
  }
  
  cleanupExpiredCache() {
    const now = Date.now();
    const expirationTime = this.config.dataCacheDuration;
    
    for (const [key, item] of this.dataCache) {
      if (now - item.timestamp > expirationTime) {
        this.dataCache.delete(key);
      }
    }
  }
  
  // 系统销毁
  async destroy() {
    try {
      this.log('正在销毁 SOP 智能系统...');
      
      // 清理定时器
      if (this.healthCheckInterval) {
        clearInterval(this.healthCheckInterval);
      }
      
      if (this.performanceMonitoringInterval) {
        clearInterval(this.performanceMonitoringInterval);
      }
      
      // 结束所有用户会话
      for (const sessionId of this.userSessions.keys()) {
        await this.endUserSession(sessionId);
      }
      
      // 销毁所有子系统
      for (const [serviceName, service] of this.services) {
        try {
          if (service.destroy) {
            await service.destroy();
            this.log(`服务 ${serviceName} 销毁完成`);
          }
        } catch (error) {
          this.error(`销毁服务 ${serviceName} 失败:`, error);
        }
      }
      
      this.services.clear();
      this.systemHealth.clear();
      this.performanceMetrics.clear();
      this.globalContext.clear();
      this.aiCallHistory.clear();
      this.dataCache.clear();
      this.removeAllListeners();
      
      this.initialized = false;
      this.emit('destroyed');
      this.log('SOP 智能系统已销毁');
      
    } catch (error) {
      this.error('销毁 SOP 智能系统失败:', error);
      throw error;
    }
  }
  
  log(...args) {
    console.log(`[SOPIntelligenceSystem]`, ...args);
  }
  
  error(...args) {
    console.error(`[SOPIntelligenceSystem]`, ...args);
  }
  
  // 启动时间
  get startupTime() {
    return this._startupTime || (this._startupTime = Date.now());
  }
}

// 创建全局实例
let globalInstance = null;

export function getSOPIntelligenceSystem() {
  if (!globalInstance) {
    globalInstance = new SOPIntelligenceSystem();
  }
  return globalInstance;
}

export function destroySOPIntelligenceSystem() {
  if (globalInstance) {
    globalInstance.destroy();
    globalInstance = null;
  }
}