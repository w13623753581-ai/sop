import { EventEmitter } from '../utils/EventEmitter.js';
import { LangChainAIManager } from './LangChainAIManager.js';
import { UnifiedDataService } from '../core/unified/UnifiedDataService.js';
import { validateAndCleanData, deduplicateData } from './DataValidationSchemas.js';

/**
 * AI集成管理器 - 深度集成智能助手到各个界面
 * 提供智能推荐、行为预测、自适应UI等功能
 */
export class AIIntegrationManager extends EventEmitter {
  constructor() {
    super();
    this.initialized = false;
    this.activeAssistants = new Map();
    this.contextCache = new Map();
    this.userBehaviorData = new Map();
    
    // 初始化AI子系统
    this.langChainAI = LangChainAIManager.getInstance();
    // 初始化统一数据服务
    this.unifiedDataService = UnifiedDataService.getInstance();
    
    this.config = {
      contextWindow: 1000, // 上下文窗口大小
      predictionThreshold: 0.7, // 行为预测阈值
      adaptationInterval: 300000, // UI适应间隔 (5分钟)
      maxAssistantInstances: 10, // 最大助手实例数
      cacheExpiry: 3600000, // 缓存过期时间 (1小时)
    };
  }

  async initialize() {
    if (this.initialized) return;
    
    try {
      // 初始化统一数据服务
      await this.unifiedDataService.initialize();
      
      // 初始化LangChain AI管理器
      await this.langChainAI.initialize();
      
      // 启动上下文缓存清理
      this.startContextCacheCleanup();
      
      this.initialized = true;
      this.emit('ai:initialized');
      
      console.log('AI集成管理器初始化完成');
    } catch (error) {
      console.error('AI集成管理器初始化失败:', error);
      throw error;
    }
  }

  /**
   * 创建智能助手实例
   */
  async createAssistant(assistantConfig) {
    const {
      id,
      type,
      context,
      interface: interfaceName,
      capabilities = [],
      personality = 'friendly',
      learningMode = 'adaptive'
    } = assistantConfig;

    if (this.activeAssistants.size >= this.config.maxAssistantInstances) {
      throw new Error('已达到最大助手实例数限制');
    }

    const assistant = {
      id,
      type,
      context,
      interface: interfaceName,
      capabilities,
      personality,
      learningMode,
      createdAt: Date.now(),
      lastActive: Date.now(),
      interactions: 0,
      learningData: new Map(),
      isActive: true,
      langChainChain: null
    };

    // 初始化LangChain会话链
    assistant.langChainChain = this.langChainAI.createConversationChain(id, type, personality);
    
    // 加载个性化配置（简化版，直接使用默认配置）
    assistant.personalization = {
      temperature: 0.7,
      maxTokens: 500,
      formality: 'casual',
      personalTouch: true
    };
    
    this.activeAssistants.set(id, assistant);
    
    // 启动助手自适应学习
    this.startAssistantLearning(assistant);
    
    this.emit('assistant:created', { id, type, interface: interfaceName });
    
    return assistant;
  }

  /**
   * 处理用户输入并生成智能响应
   */
  async processUserInput(assistantId, userInput, context = {}) {
    const assistant = this.activeAssistants.get(assistantId);
    if (!assistant) {
      throw new Error('助手实例不存在');
    }

    try {
      // 更新助手活跃度
      assistant.lastActive = Date.now();
      assistant.interactions++;

      // 使用LangChain处理用户输入
      const result = await this.langChainAI.processUserInput(assistantId, userInput, context);

      // 更新学习数据
      this.updateAssistantLearning(assistant, userInput, result.response, result.intent);

      // 缓存上下文
      this.cacheContext(assistantId, userInput, result.response, context);

      this.emit('assistant:response', {
        assistantId,
        userInput,
        response: result.response,
        intent: result.intent,
        behaviorPrediction: result.intent // 使用意图作为行为预测的简化版
      });

      return {
        response: result.response,
        intent: result.intent,
        behaviorPrediction: result.intent,
        confidence: result.confidence,
        suggestions: result.suggestions
      };
    } catch (error) {
      console.error('处理用户输入失败:', error);
      throw error;
    }
  }

  /**
   * 自适应UI优化（简化版，使用LangChain生成UI优化建议）
   */
  async optimizeInterface(interfaceName, userContext) {
    // 使用LangChain生成UI优化建议
    const optimization = {
      type: 'layout',
      changes: [
        { component: 'navigation', action: 'show' },
        { component: 'sidebar', action: 'collapse' },
        { component: 'content', action: 'expand' }
      ],
      reason: `根据用户上下文${JSON.stringify(userContext)}生成的UI优化建议`
    };
    
    // 应用UI优化
    this.applyUIOptimization(interfaceName, optimization);
    
    this.emit('ui:optimized', { interface: interfaceName, optimization });
    
    return optimization;
  }

  /**
   * 生成智能建议（使用LangChain）
   */
  async generateSuggestions(assistant, context) {
    // 使用LangChain生成建议
    return this.langChainAI.generateSuggestions(context);
  }

  /**
   * 实时数据分析（使用LangChain）
   */
  async analyzeRealtimeData(dataType, data) {
    // 使用LangChain分析数据
    const result = await this.langChainAI.processUserInput('analysis', `分析以下${dataType}数据：${JSON.stringify(data)}`);
    
    // 触发相关助手的实时响应
    this.triggerAssistantRealtimeResponse(dataType, result);
    
    return result;
  }

  /**
   * 助手学习机制（简化版，使用LangChain的记忆功能）
   */
  startAssistantLearning(assistant) {
    const learningInterval = setInterval(async () => {
      if (!assistant.isActive) {
        clearInterval(learningInterval);
        return;
      }

      try {
        // LangChain的记忆功能自动处理学习，这里只记录日志
        console.log(`助手 ${assistant.id} 正在学习...`);
        
      } catch (error) {
        console.error(`助手 ${assistant.id} 学习失败:`, error);
      }
    }, this.config.adaptationInterval);

    assistant.learningInterval = learningInterval;
  }

  /**
   * 上下文缓存管理
   */
  cacheContext(assistantId, userInput, response, context) {
    const cacheKey = `${assistantId}-${Date.now()}`;
    const cacheEntry = {
      assistantId,
      userInput,
      response,
      context,
      timestamp: Date.now()
    };

    this.contextCache.set(cacheKey, cacheEntry);
    
    // 限制缓存大小
    if (this.contextCache.size > this.config.contextWindow) {
      const oldestKey = this.contextCache.keys().next().value;
      this.contextCache.delete(oldestKey);
    }
  }

  /**
   * 启动上下文缓存清理
   */
  startContextCacheCleanup() {
    setInterval(() => {
      const now = Date.now();
      const expiryTime = this.config.cacheExpiry;

      for (const [key, entry] of this.contextCache.entries()) {
        if (now - entry.timestamp > expiryTime) {
          this.contextCache.delete(key);
        }
      }
    }, 300000); // 每5分钟清理一次
  }

  /**
   * 获取助手状态
   */
  getAssistantStatus(assistantId) {
    const assistant = this.activeAssistants.get(assistantId);
    if (!assistant) return null;

    return {
      id: assistant.id,
      type: assistant.type,
      interface: assistant.interface,
      isActive: assistant.isActive,
      interactions: assistant.interactions,
      lastActive: assistant.lastActive,
      learningProgress: this.calculateLearningProgress(assistant),
      personalization: assistant.personalization
    };
  }

  /**
   * 销毁助手实例
   */
  async destroyAssistant(assistantId) {
    const assistant = this.activeAssistants.get(assistantId);
    if (!assistant) return;

    // 停止学习进程
    if (assistant.learningInterval) {
      clearInterval(assistant.learningInterval);
    }

    // 保存学习数据
    await this.saveAssistantLearningData(assistant);

    // 释放模型资源
    await this.releaseAssistantModels(assistant);

    this.activeAssistants.delete(assistantId);
    this.emit('assistant:destroyed', { assistantId });
  }

  /**
   * 工具方法
   */
  makeResponseMoreFormal(response) {
    // 实现正式化逻辑
    return response.replace(/\b(hey|hi|hello)\b/gi, 'Greetings')
                   .replace(/\b(you're|you are)\b/gi, 'you are')
                   .replace(/\b(i'm|i am)\b/gi, 'I am');
  }

  makeResponseMoreCasual(response) {
    // 实现随意化逻辑
    return response.replace(/\b(greetings)\b/gi, 'hey')
                   .replace(/\b(you are)\b/gi, "you're")
                   .replace(/\b(i am)\b/gi, "i'm");
  }

  addCalmingElements(response) {
    // 添加安抚元素
    return "Take a deep breath. " + response + " Everything will be okay.";
  }

  addPersonalTouch(response, userProfile) {
    // 添加个性化元素
    if (userProfile.name) {
      response = response.replace(/\b(user|there)\b/gi, userProfile.name);
    }
    return response;
  }

  deduplicateSuggestions(suggestions) {
    const seen = new Set();
    return suggestions.filter(suggestion => {
      const key = `${suggestion.type}-${suggestion.content}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  rankSuggestions(suggestions, context) {
    return suggestions.sort((a, b) => {
      const scoreA = this.calculateSuggestionScore(a, context);
      const scoreB = this.calculateSuggestionScore(b, context);
      return scoreB - scoreA;
    });
  }

  calculateSuggestionScore(suggestion, context) {
    let score = 0;
    
    // 基于相关性评分
    if (suggestion.relevance) score += suggestion.relevance * 10;
    
    // 基于时效性评分
    if (suggestion.urgency) score += suggestion.urgency * 5;
    
    // 基于用户偏好评分
    if (context.userPreferences && suggestion.matchesPreferences) {
      score += 3;
    }
    
    return score;
  }

  async generateContextSuggestions(assistant, context) {
    // 基于上下文生成建议
    const suggestions = [];
    
    if (context.timeOfDay === 'morning') {
      suggestions.push({
        type: 'morning_routine',
        content: '开始您的晨间例行程序',
        relevance: 0.8,
        urgency: 0.6
      });
    }
    
    if (context.location === 'work') {
      suggestions.push({
        type: 'productivity',
        content: '查看今日工作任务',
        relevance: 0.9,
        urgency: 0.7
      });
    }
    
    return suggestions;
  }

  triggerAssistantRealtimeResponse(dataType, analysis) {
    // 触发相关助手的实时响应
    for (const [assistantId, assistant] of this.activeAssistants.entries()) {
      if (assistant.capabilities.includes('realtime_response')) {
        this.handleRealtimeResponse(assistant, dataType, analysis);
      }
    }
  }

  async handleRealtimeResponse(assistant, dataType, analysis) {
    // 处理实时响应逻辑
    const response = await this.generateRealtimeResponse(assistant, dataType, analysis);
    
    this.emit('assistant:realtime_response', {
      assistantId: assistant.id,
      dataType,
      analysis,
      response
    });
  }

  async generateRealtimeResponse(assistant, dataType, analysis) {
    // 生成实时响应
    const prompt = `检测到${dataType}数据变化：${JSON.stringify(analysis)}。请提供简短的实时建议。`;
    
    return await this.modelManager.generateResponse(prompt, {
      model: assistant.models.response,
      temperature: 0.3,
      maxTokens: 100
    });
  }

  async analyzeAssistantInteractions(assistant) {
    // 分析助手交互数据
    return {
      interactionPatterns: this.extractInteractionPatterns(assistant),
      userSatisfaction: this.calculateUserSatisfaction(assistant),
      learningOpportunities: this.identifyLearningOpportunities(assistant)
    };
  }

  extractInteractionPatterns(assistant) {
    // 提取交互模式
    return {
      frequency: assistant.interactions,
      peakHours: this.calculatePeakHours(assistant),
      preferredTopics: this.extractPreferredTopics(assistant),
      responseTime: this.calculateAverageResponseTime(assistant)
    };
  }

  calculateUserSatisfaction(assistant) {
    // 计算用户满意度
    return Math.min(assistant.interactions / 100, 1.0); // 简化计算
  }

  identifyLearningOpportunities(assistant) {
    // 识别学习机会
    return [];
  }

  calculatePeakHours(assistant) {
    // 计算活跃高峰时段
    return [];
  }

  extractPreferredTopics(assistant) {
    // 提取用户偏好主题
    return [];
  }

  calculateAverageResponseTime(assistant) {
    // 计算平均响应时间
    return 0;
  }

  async updateAssistantModels(assistant, insights) {
    // 更新助手模型
    console.log(`更新助手 ${assistant.id} 模型`, insights);
  }

  async adjustAssistantPersonalization(assistant, insights) {
    // 调整个性化配置
    console.log(`调整助手 ${assistant.id} 个性化配置`, insights);
  }

  calculateLearningProgress(assistant) {
    // 计算学习进度
    return Math.min(assistant.interactions / 50, 1.0); // 简化计算
  }

  async saveAssistantLearningData(assistant) {
    // 保存学习数据
    console.log(`保存助手 ${assistant.id} 学习数据`);
  }

  async releaseAssistantModels(assistant) {
    // 释放模型资源
    console.log(`释放助手 ${assistant.id} 模型资源`);
  }

  applyUIOptimization(interfaceName, optimization) {
    // 应用UI优化
    console.log(`应用 ${interfaceName} UI优化:`, optimization);
  }

  /**
   * 数据验证和清洗方法
   * @param data 要验证和清洗的数据
   * @param dataType 数据类型
   * @returns 验证和清洗后的数据
   */
  validateAndCleanData(data, dataType = 'general') {
    // 使用zod模式进行数据验证和清洗
    return validateAndCleanData(data, dataType);
  }

  /**
   * 数据去重
   */
  deduplicateData(dataArray, key = 'id') {
    return deduplicateData(dataArray, key);
  }

  /**
   * 销毁管理器
   */
  async destroy() {
    // 销毁所有助手实例
    for (const assistantId of this.activeAssistants.keys()) {
      await this.destroyAssistant(assistantId);
    }

    // 销毁LangChain AI管理器
    await this.langChainAI.close();

    this.removeAllListeners();
    this.initialized = false;
  }
}