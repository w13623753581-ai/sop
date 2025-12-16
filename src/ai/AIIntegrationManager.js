import { EventEmitter } from '../utils/EventEmitter.js';
import { AIModelManager } from './AIModelManager.js';
import { IntentProcessor } from './IntentProcessor.js';
import { BehaviorPredictor } from './BehaviorPredictor.js';
import { UserProfiler } from './UserProfiler.js';
import { AdaptiveUIManager } from './AdaptiveUIManager.js';
import { UnifiedDataService } from '../core/unified/UnifiedDataService.js';
import { DataContextManager } from './DataContextManager.js';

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
    this.modelManager = new AIModelManager();
    this.intentProcessor = new IntentProcessor();
    this.behaviorPredictor = new BehaviorPredictor();
    this.userProfiler = new UserProfiler();
    this.adaptiveUI = new AdaptiveUIManager();
    // 初始化统一数据服务
    this.unifiedDataService = UnifiedDataService.getInstance();
    // 初始化数据上下文管理器
    this.dataContextManager = DataContextManager.getInstance();
    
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
      
      // 初始化数据上下文管理器
      await this.dataContextManager.initialize();
      
      // 初始化AI模型
      await this.modelManager.initialize();
      
      // 加载用户画像
      await this.userProfiler.loadUserProfile();
      
      // 初始化行为预测器
      await this.behaviorPredictor.initialize();
      
      // 启动自适应UI管理器
      await this.adaptiveUI.initialize();
      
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
    };

    // 初始化助手特定的AI模型
    assistant.models = await this.initializeAssistantModels(type, capabilities);
    
    // 加载个性化配置
    assistant.personalization = await this.userProfiler.getPersonalization(type);
    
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

      // 意图识别
      const intent = await this.intentProcessor.process(userInput, context);
      
      // 行为预测
      const behaviorPrediction = await this.behaviorPredictor.predict(
        assistant.type,
        userInput,
        context
      );

      // 生成个性化响应
      const response = await this.generatePersonalizedResponse(
        assistant,
        userInput,
        intent,
        behaviorPrediction,
        context
      );

      // 更新学习数据
      this.updateAssistantLearning(assistant, userInput, response, intent);

      // 缓存上下文
      this.cacheContext(assistantId, userInput, response, context);

      this.emit('assistant:response', {
        assistantId,
        userInput,
        response,
        intent,
        behaviorPrediction
      });

      return {
        response,
        intent,
        behaviorPrediction,
        confidence: intent.confidence,
        suggestions: await this.generateSuggestions(assistant, context)
      };
    } catch (error) {
      console.error('处理用户输入失败:', error);
      throw error;
    }
  }

  /**
   * 生成个性化响应
   */
  async generatePersonalizedResponse(assistant, userInput, intent, behaviorPrediction, context) {
    const personalization = assistant.personalization;
    const userProfile = await this.userProfiler.getCurrentProfile();
    
    // 构建提示词
    const prompt = this.buildPersonalizedPrompt(
      assistant,
      userInput,
      intent,
      behaviorPrediction,
      userProfile,
      context
    );

    // 调用AI模型生成响应
    const aiResponse = await this.modelManager.generateResponse(prompt, {
      model: assistant.models.response,
      temperature: personalization.temperature || 0.7,
      maxTokens: personalization.maxTokens || 500,
      personality: assistant.personality
    });

    // 后处理和优化
    const optimizedResponse = await this.optimizeResponse(
      aiResponse,
      personalization,
      userProfile,
      context
    );

    return optimizedResponse;
  }

  /**
   * 自适应UI优化
   */
  async optimizeInterface(interfaceName, userContext) {
    const optimization = await this.adaptiveUI.optimize(interfaceName, userContext);
    
    // 应用UI优化
    this.applyUIOptimization(interfaceName, optimization);
    
    // 记录优化历史
    await this.userProfiler.recordUIOptimization(interfaceName, optimization);
    
    this.emit('ui:optimized', { interface: interfaceName, optimization });
    
    return optimization;
  }

  /**
   * 生成智能建议
   */
  async generateSuggestions(assistant, context) {
    const suggestions = [];
    
    // 基于行为预测生成建议
    const behaviorSuggestions = await this.behaviorPredictor.generateSuggestions(
      assistant.type,
      context
    );
    suggestions.push(...behaviorSuggestions);

    // 基于用户画像生成建议
    const profileSuggestions = await this.userProfiler.generateSuggestions(
      assistant.type,
      context
    );
    suggestions.push(...profileSuggestions);

    // 基于上下文生成建议
    const contextSuggestions = await this.generateContextSuggestions(assistant, context);
    suggestions.push(...contextSuggestions);

    // 去重和排序
    const uniqueSuggestions = this.deduplicateSuggestions(suggestions);
    const rankedSuggestions = this.rankSuggestions(uniqueSuggestions, context);

    return rankedSuggestions.slice(0, 5); // 返回前5个建议
  }

  /**
   * 实时数据分析
   */
  async analyzeRealtimeData(dataType, data) {
    const analysis = await this.modelManager.analyzeData(dataType, data);
    
    // 更新用户行为模型
    await this.behaviorPredictor.updateModel(dataType, analysis);
    
    // 更新用户画像
    await this.userProfiler.updateProfile(dataType, analysis);
    
    // 触发相关助手的实时响应
    this.triggerAssistantRealtimeResponse(dataType, analysis);
    
    return analysis;
  }

  /**
   * 初始化助手模型
   */
  async initializeAssistantModels(type, capabilities) {
    const models = {};
    
    // 基础响应模型
    models.response = await this.modelManager.loadModel('response', {
      type,
      capabilities,
      size: 'small'
    });

    // 特定能力模型
    if (capabilities.includes('sentiment')) {
      models.sentiment = await this.modelManager.loadModel('sentiment');
    }
    
    if (capabilities.includes('classification')) {
      models.classification = await this.modelManager.loadModel('classification');
    }
    
    if (capabilities.includes('generation')) {
      models.generation = await this.modelManager.loadModel('generation');
    }

    return models;
  }

  /**
   * 构建个性化提示词
   */
  buildPersonalizedPrompt(assistant, userInput, intent, behaviorPrediction, userProfile, context) {
    const basePrompt = `你是一个${assistant.type}类型的AI助手，具有${assistant.personality}的性格。`;
    
    const contextPrompt = `
用户画像：${JSON.stringify(userProfile)}
当前上下文：${JSON.stringify(context)}
用户意图：${JSON.stringify(intent)}
行为预测：${JSON.stringify(behaviorPrediction)}
`;

    const instructionPrompt = `
请根据用户画像和上下文，以${assistant.personality}的方式回应用户的输入。
用户输入：${userInput}

要求：
1. 回应要个性化且符合用户偏好
2. 考虑用户当前的情绪状态
3. 提供有帮助的建议
4. 保持对话的自然流畅
`;

    return basePrompt + contextPrompt + instructionPrompt;
  }

  /**
   * 优化响应
   */
  async optimizeResponse(response, personalization, userProfile, context) {
    // 根据用户偏好调整响应风格
    if (personalization.formality === 'formal') {
      response = this.makeResponseMoreFormal(response);
    } else if (personalization.formality === 'casual') {
      response = this.makeResponseMoreCasual(response);
    }

    // 根据用户情绪调整响应
    if (context.userMood === 'stressed') {
      response = this.addCalmingElements(response);
    }

    // 添加个性化元素
    if (userProfile.preferences.personalTouch) {
      response = this.addPersonalTouch(response, userProfile);
    }

    return response;
  }

  /**
   * 助手学习机制
   */
  startAssistantLearning(assistant) {
    const learningInterval = setInterval(async () => {
      if (!assistant.isActive) {
        clearInterval(learningInterval);
        return;
      }

      try {
        // 分析交互数据
        const learningInsights = await this.analyzeAssistantInteractions(assistant);
        
        // 更新助手模型
        await this.updateAssistantModels(assistant, learningInsights);
        
        // 调整个性化配置
        await this.adjustAssistantPersonalization(assistant, learningInsights);
        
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
    if (!data) {
      return null;
    }
    
    let cleanedData = structuredClone(data);
    
    // 根据数据类型进行不同的验证和清洗
    switch (dataType) {
      case 'task':
        cleanedData = this.validateTaskData(cleanedData);
        break;
      case 'calendar':
        cleanedData = this.validateCalendarData(cleanedData);
        break;
      case 'pomodoro':
        cleanedData = this.validatePomodoroData(cleanedData);
        break;
      case 'course':
        cleanedData = this.validateCourseData(cleanedData);
        break;
      case 'userProfile':
        cleanedData = this.validateUserProfileData(cleanedData);
        break;
      default:
        cleanedData = this.validateGeneralData(cleanedData);
    }
    
    return cleanedData;
  }

  /**
   * 验证通用数据
   */
  validateGeneralData(data) {
    // 移除空值和undefined值
    const cleanedData = {};
    for (const [key, value] of Object.entries(data)) {
      if (value !== null && value !== undefined && value !== '') {
        cleanedData[key] = value;
      }
    }
    return cleanedData;
  }

  /**
   * 验证任务数据
   */
  validateTaskData(data) {
    const cleanedData = this.validateGeneralData(data);
    
    // 验证必填字段
    if (!cleanedData.title) {
      cleanedData.title = '未命名任务';
    }
    
    // 验证状态
    const validStatuses = ['pending', 'in_progress', 'completed', 'cancelled'];
    if (!cleanedData.status || !validStatuses.includes(cleanedData.status)) {
      cleanedData.status = 'pending';
    }
    
    // 验证优先级
    const validPriorities = ['low', 'medium', 'high', 'urgent'];
    if (!cleanedData.priority || !validPriorities.includes(cleanedData.priority)) {
      cleanedData.priority = 'medium';
    }
    
    return cleanedData;
  }

  /**
   * 验证日历数据
   */
  validateCalendarData(data) {
    const cleanedData = this.validateGeneralData(data);
    
    // 验证必填字段
    if (!cleanedData.title) {
      cleanedData.title = '未命名事件';
    }
    
    // 验证时间格式
    if (cleanedData.startDate) {
      cleanedData.startDate = this.validateDate(cleanedData.startDate);
    }
    
    if (cleanedData.endDate) {
      cleanedData.endDate = this.validateDate(cleanedData.endDate);
    }
    
    // 确保结束时间不早于开始时间
    if (cleanedData.startDate && cleanedData.endDate) {
      if (new Date(cleanedData.endDate) < new Date(cleanedData.startDate)) {
        cleanedData.endDate = cleanedData.startDate;
      }
    }
    
    return cleanedData;
  }

  /**
   * 验证番茄钟数据
   */
  validatePomodoroData(data) {
    const cleanedData = this.validateGeneralData(data);
    
    // 验证模式
    const validModes = ['work', 'shortBreak', 'longBreak'];
    if (!cleanedData.mode || !validModes.includes(cleanedData.mode)) {
      cleanedData.mode = 'work';
    }
    
    // 验证时长
    if (cleanedData.duration && (cleanedData.duration < 1 || cleanedData.duration > 3600)) {
      cleanedData.duration = 1500; // 默认25分钟
    }
    
    return cleanedData;
  }

  /**
   * 验证课程数据
   */
  validateCourseData(data) {
    const cleanedData = this.validateGeneralData(data);
    
    // 验证必填字段
    if (!cleanedData.name) {
      cleanedData.name = '未命名课程';
    }
    
    // 验证状态
    const validStatuses = ['not-started', 'in-progress', 'completed'];
    if (!cleanedData.status || !validStatuses.includes(cleanedData.status)) {
      cleanedData.status = 'not-started';
    }
    
    // 验证时长
    if (cleanedData.totalHours && cleanedData.totalHours < 0) {
      cleanedData.totalHours = 0;
    }
    
    if (cleanedData.usedHours && cleanedData.usedHours < 0) {
      cleanedData.usedHours = 0;
    }
    
    // 确保剩余时长计算正确
    if (cleanedData.totalHours !== undefined && cleanedData.usedHours !== undefined) {
      cleanedData.remainingHours = Math.max(0, cleanedData.totalHours - cleanedData.usedHours);
    }
    
    return cleanedData;
  }

  /**
   * 验证用户画像数据
   */
  validateUserProfileData(data) {
    const cleanedData = this.validateGeneralData(data);
    
    // 验证数值范围
    if (cleanedData.taskCompletionRate !== undefined) {
      cleanedData.taskCompletionRate = Math.max(0, Math.min(1, cleanedData.taskCompletionRate));
    }
    
    if (cleanedData.averagePomodorosPerDay !== undefined) {
      cleanedData.averagePomodorosPerDay = Math.max(0, cleanedData.averagePomodorosPerDay);
    }
    
    return cleanedData;
  }

  /**
   * 验证日期格式
   */
  validateDate(dateString) {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return new Date().toISOString();
    }
    return date.toISOString();
  }

  /**
   * 数据去重
   */
  deduplicateData(dataArray, key = 'id') {
    if (!Array.isArray(dataArray)) {
      return [];
    }
    
    const seen = new Set();
    return dataArray.filter(item => {
      const id = item[key];
      if (seen.has(id)) {
        return false;
      }
      seen.add(id);
      return true;
    });
  }

  /**
   * 销毁管理器
   */
  async destroy() {
    // 销毁所有助手实例
    for (const assistantId of this.activeAssistants.keys()) {
      await this.destroyAssistant(assistantId);
    }

    // 销毁子系统
    await this.modelManager.destroy();
    await this.intentProcessor.destroy();
    await this.behaviorPredictor.destroy();
    await this.userProfiler.destroy();
    await this.adaptiveUI.destroy();

    this.removeAllListeners();
    this.initialized = false;
  }
}