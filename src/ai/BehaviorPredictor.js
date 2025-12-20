import { EventEmitter } from '../utils/EventEmitter.js';
import { getLocalStorageItem, setLocalStorageItem } from '../services/storageService.js';

export class BehaviorPredictor extends EventEmitter {
  constructor() {
    super();
    this.userProfiles = new Map();
    this.behaviorModels = new Map();
    this.predictionCache = new Map();
    this.featureExtractors = new Map();
    this.trainingData = new Map();
    this.isInitialized = false;
    
    this.config = {
      predictionWindow: 24 * 60 * 60 * 1000, // 24小时
      learningRate: 0.01,
      batchSize: 32,
      epochs: 50,
      validationSplit: 0.2,
      minTrainingSamples: 20,
      featureVectorSize: 64,
      predictionConfidenceThreshold: 0.6,
      updateInterval: 3600000, // 1小时
      cacheSize: 500,
      maxHistorySize: 5000,
      enableOnlineLearning: true,
      enableAnomalyDetection: true,
      enablePatternRecognition: true
    };

    this.initializeFeatureExtractors();
  }

  initializeFeatureExtractors() {
    // 时间特征提取器 - 增强版
    this.featureExtractors.set('temporal', {
      extract: (behaviorData) => {
        const features = {};
        const timestamps = behaviorData.map(d => new Date(d.timestamp));
        
        // 时间模式特征
        features.hourOfDay = this.extractHourPattern(timestamps);
        features.dayOfWeek = this.extractDayPattern(timestamps);
        features.seasonal = this.extractSeasonalPattern(timestamps);
        features.frequency = this.extractFrequencyPattern(timestamps);
        
        // 时间间隔特征
        features.avgInterval = this.calculateAvgInterval(timestamps);
        features.intervalVariance = this.calculateIntervalVariance(timestamps);
        
        // 新增: 时间聚类特征
        features.timeClusters = this.clusterTimePatterns(timestamps);
        
        // 新增: 周期性检测
        features.periodicity = this.detectPeriodicity(behaviorData);
        
        return features;
      }
    });

    // 行为序列特征提取器 - 增强版
    this.featureExtractors.set('sequential', {
      extract: (behaviorData) => {
        const features = {};
        const actions = behaviorData.map(d => d.action);
        
        // 序列模式特征
        features.actionSequence = this.extractActionSequences(actions);
        features.transitionMatrix = this.extractTransitionMatrix(actions);
        features.sequenceLength = this.extractSequenceLengthStats(actions);
        
        // 重复模式特征
        features.repetitionRate = this.calculateRepetitionRate(actions);
        features.longestSequence = this.findLongestRepeatedSequence(actions);
        
        // 新增: n-gram特征
        features.ngramFeatures = this.extractNGramFeatures(actions, 3);
        
        // 新增: 序列复杂度
        features.sequenceComplexity = this.calculateSequenceComplexity(actions);
        
        return features;
      }
    });

    // 上下文特征提取器 - 增强版
    this.featureExtractors.set('contextual', {
      extract: (behaviorData) => {
        const features = {};
        
        // 设备上下文
        features.deviceTypes = this.extractDeviceContext(behaviorData);
        features.locationPatterns = this.extractLocationPatterns(behaviorData);
        
        // 应用上下文
        features.appUsage = this.extractAppUsagePatterns(behaviorData);
        features.contentInteraction = this.extractContentInteraction(behaviorData);
        
        // 社交上下文
        features.socialInteraction = this.extractSocialPatterns(behaviorData);
        
        // 新增: 上下文相似度
        features.contextSimilarity = this.calculateContextSimilarity(behaviorData);
        
        // 新增: 环境特征
        features.environmentalFactors = this.extractEnvironmentalFactors(behaviorData);
        
        return features;
      }
    });

    // 情感特征提取器 - 增强版
    this.featureExtractors.set('emotional', {
      extract: (behaviorData) => {
        const features = {};
        const emotions = behaviorData.map(d => d.emotion || 'neutral');
        
        // 情感分布特征
        features.emotionDistribution = this.calculateEmotionDistribution(emotions);
        features.emotionalVolatility = this.calculateEmotionalVolatility(emotions);
        
        // 情感趋势特征
        features.emotionalTrend = this.extractEmotionalTrend(emotions);
        features.emotionalCycles = this.detectEmotionalCycles(emotions);
        
        // 新增: 情感-行为关联
        features.emotionBehaviorCorrelation = this.calculateEmotionBehaviorCorrelation(behaviorData);
        
        // 新增: 情感强度
        features.emotionIntensity = this.calculateEmotionIntensity(behaviorData);
        
        return features;
      }
    });

    // 性能特征提取器 - 增强版
    this.featureExtractors.set('performance', {
      extract: (behaviorData) => {
        const features = {};
        
        // 效率特征
        features.taskCompletionRate = this.calculateTaskCompletionRate(behaviorData);
        features.avgTaskDuration = this.calculateAvgTaskDuration(behaviorData);
        features.productivityScore = this.calculateProductivityScore(behaviorData);
        
        // 专注度特征
        features.focusDuration = this.calculateFocusDuration(behaviorData);
        features.interruptionRate = this.calculateInterruptionRate(behaviorData);
        
        // 新增: 效率趋势
        features.efficiencyTrend = this.calculateEfficiencyTrend(behaviorData);
        
        // 新增: 任务复杂度关联
        features.taskComplexityCorrelation = this.calculateTaskComplexityCorrelation(behaviorData);
        
        return features;
      }
    });
    
    // 新增: 异常检测特征提取器
    this.featureExtractors.set('anomaly', {
      extract: (behaviorData) => {
        const features = {};
        
        // 异常检测特征
        features.outlierScore = this.calculateOutlierScore(behaviorData);
        features.patternDeviation = this.calculatePatternDeviation(behaviorData);
        features.behaviorConsistency = this.calculateBehaviorConsistency(behaviorData);
        
        return features;
      }
    });
  }

  async initialize() {
    try {
      this.log('初始化行为预测器...');
      
      // 加载用户配置
      await this.loadUserProfiles();
      
      // 初始化行为模型
      await this.initializeBehaviorModels();
      
      // 启动定时更新
      this.startPeriodicUpdates();
      
      this.isInitialized = true;
      this.emit('initialized');
      this.log('行为预测器初始化完成');
      
      return true;
    } catch (error) {
      this.error('初始化行为预测器失败:', error);
      throw error;
    }
  }

  async loadUserProfiles() {
    // 从存储加载用户配置
    const storedProfiles = getLocalStorageItem('behavior_predictor_profiles');
    if (storedProfiles) {
      try {
        const profiles = storedProfiles;
        for (const [userId, profile] of Object.entries(profiles)) {
          this.userProfiles.set(userId, profile);
        }
      } catch (error) {
        this.error('加载用户配置失败:', error);
      }
    }
  }

  async initializeBehaviorModels() {
    // 为每个用户初始化行为模型
    for (const userId of this.userProfiles.keys()) {
      await this.initializeUserModel(userId);
    }
  }

  async initializeUserModel(userId) {
    if (!this.behaviorModels.has(userId)) {
      const model = {
        userId,
        type: 'neural_network',
        weights: this.initializeRandomWeights(),
        bias: Math.random() * 0.1,
        trainingHistory: [],
        lastUpdated: Date.now(),
        accuracy: 0,
        totalPredictions: 0,
        correctPredictions: 0
      };
      
      this.behaviorModels.set(userId, model);
    }
  }

  initializeRandomWeights() {
    const weights = [];
    for (let i = 0; i < this.config.featureVectorSize; i++) {
      weights.push((Math.random() - 0.5) * 0.1);
    }
    return weights;
  }

  async recordBehavior(userId, behaviorData) {
    try {
      if (!this.trainingData.has(userId)) {
        this.trainingData.set(userId, []);
      }
      
      const userTrainingData = this.trainingData.get(userId);
      userTrainingData.push({
        ...behaviorData,
        timestamp: behaviorData.timestamp || Date.now(),
        id: this.generateId()
      });
      
      // 限制历史数据大小
      if (userTrainingData.length > this.config.maxHistorySize) {
        userTrainingData.splice(0, userTrainingData.length - this.config.maxHistorySize);
      }
      
      // 更新用户画像
      await this.updateUserProfile(userId, behaviorData);
      
      // 在线学习
      if (this.config.enableOnlineLearning && userTrainingData.length >= this.config.minTrainingSamples) {
        await this.performOnlineLearning(userId);
      }
      
      this.emit('behaviorRecorded', { userId, behaviorData });
      
    } catch (error) {
      this.error('记录行为失败:', error);
      throw error;
    }
  }

  async updateUserProfile(userId, behaviorData) {
    if (!this.userProfiles.has(userId)) {
      this.userProfiles.set(userId, this.createDefaultProfile(userId));
    }
    
    const profile = this.userProfiles.get(userId);
    
    // 更新行为统计
    profile.totalBehaviors++;
    profile.lastActivity = behaviorData.timestamp || Date.now();
    
    // 更新行为模式
    this.updateBehaviorPatterns(profile, behaviorData);
    
    // 更新偏好
    this.updateUserPreferences(profile, behaviorData);
    
    // 更新活跃时间模式
    this.updateActivityPatterns(profile, behaviorData);
    
    profile.lastUpdated = Date.now();
  }

  createDefaultProfile(userId) {
    return {
      userId,
      createdAt: Date.now(),
      lastUpdated: Date.now(),
      totalBehaviors: 0,
      lastActivity: Date.now(),
      behaviorPatterns: {
        daily: {},
        weekly: {},
        monthly: {}
      },
      preferences: {
        taskTypes: {},
        reminderTypes: {},
        workingHours: [],
        breakPatterns: []
      },
      activityPatterns: {
        peakHours: [],
        quietHours: [],
        mostActiveDay: null,
        leastActiveDay: null
      },
      emotionalProfile: {
        baseline: 'neutral',
        volatility: 0,
        commonEmotions: []
      },
      performanceMetrics: {
        avgTaskCompletionTime: 0,
        taskSuccessRate: 0,
        focusDuration: 0,
        interruptionFrequency: 0
      }
    };
  }

  updateBehaviorPatterns(profile, behaviorData) {
    const hour = new Date(behaviorData.timestamp).getHours();
    const day = new Date(behaviorData.timestamp).getDay();
    
    // 更新小时模式
    if (!profile.behaviorPatterns.daily[hour]) {
      profile.behaviorPatterns.daily[hour] = 0;
    }
    profile.behaviorPatterns.daily[hour]++;
    
    // 更新星期模式
    if (!profile.behaviorPatterns.weekly[day]) {
      profile.behaviorPatterns.weekly[day] = 0;
    }
    profile.behaviorPatterns.weekly[day]++;
  }

  updateUserPreferences(profile, behaviorData) {
    // 更新任务类型偏好
    if (behaviorData.taskType) {
      if (!profile.preferences.taskTypes[behaviorData.taskType]) {
        profile.preferences.taskTypes[behaviorData.taskType] = 0;
      }
      profile.preferences.taskTypes[behaviorData.taskType]++;
    }
    
    // 更新提醒类型偏好
    if (behaviorData.reminderType) {
      if (!profile.preferences.reminderTypes[behaviorData.reminderType]) {
        profile.preferences.reminderTypes[behaviorData.reminderType] = 0;
      }
      profile.preferences.reminderTypes[behaviorData.reminderType]++;
    }
  }

  updateActivityPatterns(profile, behaviorData) {
    const hour = new Date(behaviorData.timestamp).getHours();
    const day = new Date(behaviorData.timestamp).getDay();
    
    // 更新高峰时段
    const dailyPattern = profile.behaviorPatterns.daily;
    const peakHours = Object.entries(dailyPattern)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([hour]) => parseInt(hour));
    
    profile.activityPatterns.peakHours = peakHours;
    
    // 更新最活跃/最不活跃的一天
    const weeklyPattern = profile.behaviorPatterns.weekly;
    const sortedDays = Object.entries(weeklyPattern).sort(([,a], [,b]) => b - a);
    profile.activityPatterns.mostActiveDay = parseInt(sortedDays[0][0]);
    profile.activityPatterns.leastActiveDay = parseInt(sortedDays[sortedDays.length - 1][0]);
  }

  async predictBehavior(userId, context = {}) {
    try {
      if (!this.isInitialized) {
        throw new Error('行为预测器未初始化');
      }
      
      if (!this.behaviorModels.has(userId)) {
        await this.initializeUserModel(userId);
      }
      
      // 检查缓存
      const cacheKey = this.generatePredictionCacheKey(userId, context);
      if (this.predictionCache.has(cacheKey)) {
        return this.predictionCache.get(cacheKey);
      }
      
      const userTrainingData = this.trainingData.get(userId) || [];
      if (userTrainingData.length < this.config.minTrainingSamples) {
        return this.generateDefaultPrediction(userId, context);
      }
      
      // 提取特征
      const features = await this.extractFeatures(userId, context);
      
      // 进行预测
      const model = this.behaviorModels.get(userId);
      const prediction = this.performPrediction(model, features);
      
      // 后处理预测结果
      const processedPrediction = this.postProcessPrediction(prediction, userId, context);
      
      // 缓存预测结果
      this.updatePredictionCache(cacheKey, processedPrediction);
      
      // 更新模型统计
      this.updateModelStats(model, processedPrediction);
      
      this.emit('behaviorPredicted', { userId, prediction: processedPrediction, context });
      
      return processedPrediction;
      
    } catch (error) {
      this.error('行为预测失败:', error);
      throw error;
    }
  }

  async extractFeatures(userId, context) {
    const userTrainingData = this.trainingData.get(userId) || [];
    const recentData = userTrainingData.slice(-100); // 最近100条数据
    
    const features = {};
    
    // 提取各类特征
    for (const [featureType, extractor] of this.featureExtractors) {
      try {
        const extractedFeatures = extractor.extract(recentData, context);
        Object.assign(features, extractedFeatures);
      } catch (error) {
        this.error(`特征提取失败: ${featureType}`, error);
      }
    }
    
    // 添加上下文特征
    features.contextual = this.extractContextualFeatures(context);
    
    // 添加用户画像特征
    const profile = this.userProfiles.get(userId);
    if (profile) {
      features.profile = this.extractProfileFeatures(profile);
    }
    
    return this.vectorizeFeatures(features);
  }

  extractContextualFeatures(context) {
    return {
      timeOfDay: new Date().getHours(),
      dayOfWeek: new Date().getDay(),
      isWeekend: [0, 6].includes(new Date().getDay()),
      deviceType: context.deviceType || 'unknown',
      location: context.location || 'unknown',
      currentApp: context.currentApp || 'unknown'
    };
  }

  extractProfileFeatures(profile) {
    return {
      activityLevel: this.calculateActivityLevel(profile),
      consistency: this.calculateConsistency(profile),
      preferenceStrength: this.calculatePreferenceStrength(profile),
      emotionalStability: this.calculateEmotionalStability(profile)
    };
  }

  vectorizeFeatures(features) {
    // 将特征对象转换为向量
    const vector = [];
    this.flattenFeatures(features, vector);
    
    // 确保向量长度一致
    while (vector.length < this.config.featureVectorSize) {
      vector.push(0);
    }
    
    return vector.slice(0, this.config.featureVectorSize);
  }

  flattenFeatures(obj, vector, prefix = '') {
    for (const [key, value] of Object.entries(obj)) {
      const fullKey = prefix ? `${prefix}.${key}` : key;
      
      if (typeof value === 'object' && value !== null) {
        this.flattenFeatures(value, vector, fullKey);
      } else if (typeof value === 'number') {
        vector.push(value);
      } else if (typeof value === 'boolean') {
        vector.push(value ? 1 : 0);
      } else if (typeof value === 'string') {
        // 简单的字符串编码
        vector.push(value.length * 0.01);
      }
    }
  }

  performPrediction(model, features) {
    // 简化的神经网络预测
    let prediction = model.bias;
    
    for (let i = 0; i < features.length; i++) {
      prediction += features[i] * model.weights[i];
    }
    
    // 应用激活函数 (sigmoid)
    const probability = 1 / (1 + Math.exp(-prediction));
    
    return {
      probability,
      confidence: Math.abs(probability - 0.5) * 2, // 置信度基于偏离中点的程度
      rawScore: prediction,
      features: features.slice(0, 10) // 只返回前10个特征用于调试
    };
  }

  postProcessPrediction(prediction, userId, context) {
    const profile = this.userProfiles.get(userId);
    
    // 基于用户画像调整预测
    if (profile) {
      prediction.adjustedProbability = this.adjustPredictionByProfile(prediction, profile);
      prediction.userProfileScore = this.calculateProfileScore(profile);
    }
    
    // 基于历史准确性调整置信度
    const model = this.behaviorModels.get(userId);
    if (model) {
      prediction.historicalAccuracy = model.accuracy;
      prediction.confidence = this.adjustConfidenceByAccuracy(prediction.confidence, model.accuracy);
    }
    
    // 生成行为建议
    prediction.suggestions = this.generateBehaviorSuggestions(prediction, profile, context);
    
    // 异常检测
    if (this.config.enableAnomalyDetection) {
      prediction.isAnomaly = this.detectAnomaly(prediction, userId);
      if (prediction.isAnomaly) {
        prediction.anomalyScore = this.calculateAnomalyScore(prediction, userId);
      }
    }
    
    // 新增：可解释性增强
    prediction.explanation = this.generatePredictionExplanation(prediction, profile, context, userId);
    
    return prediction;
  }
  
  /**
   * 生成预测解释 - 可解释性增强
   */
  generatePredictionExplanation(prediction, profile, context, userId) {
    const explanation = {
      factors: [],
      reasoning: [],
      confidence: prediction.confidence,
      certainty: this.calculateCertainty(prediction),
      actionableInsights: []
    };
    
    // 1. 分析影响预测的关键因素
    explanation.factors = this.analyzeKeyFactors(prediction, profile, context);
    
    // 2. 生成决策理由
    explanation.reasoning = this.generateReasoning(prediction, explanation.factors);
    
    // 3. 提供可操作的见解
    explanation.actionableInsights = this.generateActionableInsights(prediction, context, userId);
    
    // 4. 生成自然语言解释
    explanation.naturalLanguage = this.generateNaturalLanguageExplanation(explanation);
    
    return explanation;
  }
  
  /**
   * 分析影响预测的关键因素
   */
  analyzeKeyFactors(prediction, profile, context) {
    const factors = [];
    
    // 基于用户画像的因素
    if (profile) {
      factors.push({
        name: 'activityLevel',
        value: profile.totalBehaviors,
        impact: profile.totalBehaviors > 1000 ? 'high' : profile.totalBehaviors > 100 ? 'medium' : 'low',
        direction: 'positive'
      });
      
      factors.push({
        name: 'consistency',
        value: this.calculateConsistency(profile),
        impact: this.calculateConsistency(profile) > 0.7 ? 'high' : 'medium',
        direction: 'positive'
      });
    }
    
    // 基于上下文的因素
    if (context) {
      factors.push({
        name: 'timeOfDay',
        value: new Date().getHours(),
        impact: 'medium',
        direction: 'neutral'
      });
      
      if (context.busyLevel) {
        factors.push({
          name: 'busyLevel',
          value: context.busyLevel,
          impact: context.busyLevel === 'high' ? 'high' : 'medium',
          direction: context.busyLevel === 'high' ? 'negative' : 'positive'
        });
      }
    }
    
    // 基于预测本身的因素
    factors.push({
      name: 'rawProbability',
      value: prediction.probability,
      impact: 'high',
      direction: 'positive'
    });
    
    factors.push({
      name: 'confidence',
      value: prediction.confidence,
      impact: 'high',
      direction: 'positive'
    });
    
    return factors;
  }
  
  /**
   * 生成决策理由
   */
  generateReasoning(prediction, factors) {
    const reasoning = [];
    
    // 基于概率和置信度
    if (prediction.probability > 0.7) {
      reasoning.push({
        type: 'probability',
        strength: 'strong',
        content: '根据历史行为模式，预测概率较高'
      });
    } else if (prediction.probability > 0.5) {
      reasoning.push({
        type: 'probability',
        strength: 'moderate',
        content: '根据历史行为模式，预测概率中等'
      });
    } else {
      reasoning.push({
        type: 'probability',
        strength: 'weak',
        content: '根据历史行为模式，预测概率较低'
      });
    }
    
    // 基于置信度
    if (prediction.confidence > 0.8) {
      reasoning.push({
        type: 'confidence',
        strength: 'strong',
        content: '模型对这个预测有较高的置信度'
      });
    } else if (prediction.confidence > 0.6) {
      reasoning.push({
        type: 'confidence',
        strength: 'moderate',
        content: '模型对这个预测有中等的置信度'
      });
    } else {
      reasoning.push({
        type: 'confidence',
        strength: 'weak',
        content: '模型对这个预测的置信度较低'
      });
    }
    
    // 基于关键因素
    const highImpactFactors = factors.filter(f => f.impact === 'high');
    if (highImpactFactors.length > 0) {
      reasoning.push({
        type: 'key_factors',
        strength: 'strong',
        content: `以下关键因素影响了预测结果: ${highImpactFactors.map(f => f.name).join(', ')}`
      });
    }
    
    return reasoning;
  }
  
  /**
   * 生成可操作的见解
   */
  generateActionableInsights(prediction, context, userId) {
    const insights = [];
    
    // 基于预测概率
    if (prediction.probability > 0.7) {
      insights.push({
        type: 'recommendation',
        priority: 'high',
        content: '建议立即采取行动，根据您的行为模式，现在是合适的时机'
      });
    } else if (prediction.probability > 0.5) {
      insights.push({
        type: 'consideration',
        priority: 'medium',
        content: '可以考虑采取行动，根据您的行为模式，现在是比较合适的时机'
      });
    } else {
      insights.push({
        type: 'suggestion',
        priority: 'low',
        content: '建议稍后再考虑，根据您的行为模式，现在可能不是最佳时机'
      });
    }
    
    // 基于置信度
    if (prediction.confidence < 0.6) {
      insights.push({
        type: 'confidence_warning',
        priority: 'medium',
        content: '模型对这个预测的置信度较低，建议结合其他因素考虑'
      });
    }
    
    // 基于上下文
    if (context && context.busyLevel === 'high') {
      insights.push({
        type: 'context_consideration',
        priority: 'high',
        content: '检测到您当前比较忙碌，建议调整行动时间'
      });
    }
    
    return insights;
  }
  
  /**
   * 生成自然语言解释
   */
  generateNaturalLanguageExplanation(explanation) {
    const { factors, reasoning, actionableInsights } = explanation;
    
    // 构建自然语言解释
    let nlExplanation = '基于以下因素，我们做出了这个预测: ';
    
    // 添加关键因素
    const highImpactFactors = factors.filter(f => f.impact === 'high');
    if (highImpactFactors.length > 0) {
      nlExplanation += `关键因素包括${highImpactFactors.map(f => f.name).join('、')}。 `;
    }
    
    // 添加决策理由
    const strongReasoning = reasoning.filter(r => r.strength === 'strong');
    if (strongReasoning.length > 0) {
      nlExplanation += `主要理由是${strongReasoning.map(r => r.content).join('和')}。 `;
    }
    
    // 添加可操作见解
    if (actionableInsights.length > 0) {
      const highPriorityInsights = actionableInsights.filter(i => i.priority === 'high');
      if (highPriorityInsights.length > 0) {
        nlExplanation += `建议您${highPriorityInsights[0].content}。 `;
      } else {
        nlExplanation += `您可以考虑${actionableInsights[0].content}。 `;
      }
    }
    
    return nlExplanation;
  }
  
  /**
   * 计算预测确定性
   */
  calculateCertainty(prediction) {
    // 基于概率和置信度计算确定性
    return (prediction.probability + prediction.confidence) / 2;
  }

  adjustPredictionByProfile(prediction, profile) {
    // 基于用户历史行为模式调整预测
    const baseAdjustment = (profile.performanceMetrics.taskSuccessRate - 0.5) * 0.2;
    return Math.max(0, Math.min(1, prediction.probability + baseAdjustment));
  }

  calculateProfileScore(profile) {
    // 计算用户画像的完整性分数
    const factors = [
      profile.totalBehaviors > 100 ? 1 : profile.totalBehaviors / 100,
      Object.keys(profile.behaviorPatterns.daily).length / 24,
      Object.keys(profile.preferences.taskTypes).length / 10,
      profile.performanceMetrics.taskSuccessRate
    ];
    
    return factors.reduce((sum, factor) => sum + factor, 0) / factors.length;
  }

  adjustConfidenceByAccuracy(confidence, accuracy) {
    // 基于历史准确性调整置信度
    const accuracyFactor = Math.max(0.5, Math.min(1.0, accuracy));
    return confidence * accuracyFactor;
  }

  generateBehaviorSuggestions(prediction, profile, context) {
    const suggestions = [];
    
    if (prediction.probability > 0.7) {
      suggestions.push({
        type: 'recommendation',
        content: '根据您的行为模式，建议现在进行这项活动',
        priority: 'high'
      });
    }
    
    if (profile && profile.activityPatterns.peakHours.includes(new Date().getHours())) {
      suggestions.push({
        type: 'timing',
        content: '现在是您的高效时段，适合处理重要任务',
        priority: 'medium'
      });
    }
    
    return suggestions;
  }

  detectAnomaly(prediction, userId) {
    const userTrainingData = this.trainingData.get(userId) || [];
    if (userTrainingData.length < 10) return false;
    
    // 简化的异常检测：基于预测概率的极端值
    return prediction.probability < 0.1 || prediction.probability > 0.9;
  }

  calculateAnomalyScore(prediction, userId) {
    // 计算异常分数
    return Math.abs(prediction.probability - 0.5) * 2;
  }

  generateDefaultPrediction(userId, context) {
    return {
      probability: 0.5,
      confidence: 0.3,
      isDefault: true,
      message: '训练数据不足，使用默认预测',
      suggestions: [{
        type: 'info',
        content: '需要更多数据来提高预测准确性',
        priority: 'low'
      }]
    };
  }

  async performOnlineLearning(userId) {
    try {
      const userTrainingData = this.trainingData.get(userId);
      const model = this.behaviorModels.get(userId);
      
      if (!userTrainingData || !model || userTrainingData.length < this.config.minTrainingSamples) {
        return;
      }
      
      // 准备训练数据
      const trainingPairs = this.prepareTrainingData(userTrainingData);
      
      // 执行梯度下降
      await this.gradientDescent(model, trainingPairs);
      
      model.lastUpdated = Date.now();
      
      this.emit('modelUpdated', { userId, modelAccuracy: model.accuracy });
      
    } catch (error) {
      this.error('在线学习失败:', error);
    }
  }

  prepareTrainingData(behaviorData) {
    const pairs = [];
    
    for (let i = 1; i < behaviorData.length; i++) {
      const current = behaviorData[i];
      const previous = behaviorData[i - 1];
      
      // 创建特征向量
      const features = this.extractFeaturesFromSequence(previous, current);
      
      // 创建标签（基于实际行为）
      const label = this.createLabel(current);
      
      pairs.push({ features, label });
    }
    
    return pairs;
  }

  extractFeaturesFromSequence(previous, current) {
    // 从行为序列中提取特征
    const features = [];
    
    // 时间特征
    features.push(new Date(current.timestamp).getHours() / 24);
    features.push(new Date(current.timestamp).getDay() / 7);
    
    // 行为类型特征
    features.push(this.encodeActionType(current.action));
    
    // 上下文特征
    features.push(this.encodeContext(current.context));
    
    return features;
  }

  encodeActionType(action) {
    const actionTypes = ['create_task', 'complete_task', 'set_reminder', 'record_emotion', 'start_pomodoro'];
    return actionTypes.indexOf(action) / actionTypes.length;
  }

  encodeContext(context) {
    // 简化的上下文编码
    return context ? 1 : 0;
  }

  createLabel(behaviorData) {
    // 基于行为结果创建标签
    return behaviorData.success ? 1 : 0;
  }

  async gradientDescent(model, trainingPairs) {
    const learningRate = this.config.learningRate;
    const epochs = this.config.epochs;
    
    for (let epoch = 0; epoch < epochs; epoch++) {
      let totalError = 0;
      let correctPredictions = 0;
      
      for (const pair of trainingPairs) {
        // 前向传播
        const prediction = this.performPrediction(model, pair.features);
        const error = pair.label - prediction.probability;
        
        totalError += error * error;
        if (Math.round(prediction.probability) === pair.label) {
          correctPredictions++;
        }
        
        // 反向传播（简化的权重更新）
        for (let i = 0; i < model.weights.length; i++) {
          model.weights[i] += learningRate * error * pair.features[i];
        }
        model.bias += learningRate * error;
      }
      
      // 更新模型统计
      model.accuracy = correctPredictions / trainingPairs.length;
    }
  }

  updateModelStats(model, prediction) {
    model.totalPredictions++;
    if (prediction.confidence > 0.7) {
      model.correctPredictions++;
    }
    model.accuracy = model.correctPredictions / model.totalPredictions;
  }

  generatePredictionCacheKey(userId, context) {
    const contextStr = JSON.stringify(context);
    return `${userId}:${this.hash(contextStr)}`;
  }

  updatePredictionCache(key, prediction) {
    if (this.predictionCache.size >= this.config.cacheSize) {
      const firstKey = this.predictionCache.keys().next().value;
      this.predictionCache.delete(firstKey);
    }
    
    this.predictionCache.set(key, prediction);
  }

  startPeriodicUpdates() {
    setInterval(() => {
      this.performPeriodicUpdates();
    }, this.config.updateInterval);
  }

  async performPeriodicUpdates() {
    try {
      this.log('执行定期更新...');
      
      for (const userId of this.userProfiles.keys()) {
        if (this.config.enableOnlineLearning) {
          await this.performOnlineLearning(userId);
        }
      }
      
      // 清理过期缓存
      this.cleanupExpiredCaches();
      
      this.emit('periodicUpdateCompleted');
      
    } catch (error) {
      this.error('定期更新失败:', error);
    }
  }

  cleanupExpiredCaches() {
    const now = Date.now();
    const expirationTime = 60 * 60 * 1000; // 1小时
    
    for (const [key, prediction] of this.predictionCache.entries()) {
      if (now - prediction.timestamp > expirationTime) {
        this.predictionCache.delete(key);
      }
    }
  }

  // 辅助方法
  extractHourPattern(timestamps) {
    const hours = timestamps.map(t => t.getHours());
    const hourCounts = {};
    hours.forEach(h => {
      hourCounts[h] = (hourCounts[h] || 0) + 1;
    });
    return hourCounts;
  }

  extractDayPattern(timestamps) {
    const days = timestamps.map(t => t.getDay());
    const dayCounts = {};
    days.forEach(d => {
      dayCounts[d] = (dayCounts[d] || 0) + 1;
    });
    return dayCounts;
  }

  extractSeasonalPattern(timestamps) {
    const months = timestamps.map(t => t.getMonth());
    return this.calculateDistribution(months);
  }

  extractFrequencyPattern(timestamps) {
    if (timestamps.length < 2) return { avg: 0, variance: 0 };
    
    const intervals = [];
    for (let i = 1; i < timestamps.length; i++) {
      intervals.push(timestamps[i].getTime() - timestamps[i-1].getTime());
    }
    
    const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const variance = intervals.reduce((sum, interval) => sum + Math.pow(interval - avg, 2), 0) / intervals.length;
    
    return { avg, variance };
  }

  calculateAvgInterval(timestamps) {
    if (timestamps.length < 2) return 0;
    
    let totalInterval = 0;
    for (let i = 1; i < timestamps.length; i++) {
      totalInterval += timestamps[i].getTime() - timestamps[i-1].getTime();
    }
    
    return totalInterval / (timestamps.length - 1);
  }

  calculateIntervalVariance(timestamps) {
    if (timestamps.length < 2) return 0;
    
    const avgInterval = this.calculateAvgInterval(timestamps);
    let variance = 0;
    
    for (let i = 1; i < timestamps.length; i++) {
      const interval = timestamps[i].getTime() - timestamps[i-1].getTime();
      variance += Math.pow(interval - avgInterval, 2);
    }
    
    return variance / (timestamps.length - 1);
  }

  extractActionSequences(actions) {
    const sequences = {};
    for (let i = 0; i < actions.length - 1; i++) {
      const pair = `${actions[i]}->${actions[i+1]}`;
      sequences[pair] = (sequences[pair] || 0) + 1;
    }
    return sequences;
  }

  extractTransitionMatrix(actions) {
    const uniqueActions = [...new Set(actions)];
    const matrix = {};
    
    for (const action of uniqueActions) {
      matrix[action] = {};
      for (const nextAction of uniqueActions) {
        matrix[action][nextAction] = 0;
      }
    }
    
    for (let i = 0; i < actions.length - 1; i++) {
      matrix[actions[i]][actions[i+1]]++;
    }
    
    // 归一化
    for (const action of uniqueActions) {
      const total = Object.values(matrix[action]).reduce((a, b) => a + b, 0);
      if (total > 0) {
        for (const nextAction of uniqueActions) {
          matrix[action][nextAction] /= total;
        }
      }
    }
    
    return matrix;
  }

  extractSequenceLengthStats(actions) {
    const lengths = [];
    let currentLength = 1;
    let currentAction = actions[0];
    
    for (let i = 1; i < actions.length; i++) {
      if (actions[i] === currentAction) {
        currentLength++;
      } else {
        lengths.push(currentLength);
        currentLength = 1;
        currentAction = actions[i];
      }
    }
    lengths.push(currentLength);
    
    return {
      avg: lengths.reduce((a, b) => a + b, 0) / lengths.length,
      max: Math.max(...lengths),
      min: Math.min(...lengths)
    };
  }

  calculateRepetitionRate(actions) {
    const uniqueActions = new Set(actions);
    return uniqueActions.size / actions.length;
  }

  findLongestRepeatedSequence(actions) {
    let longest = [];
    
    for (let start = 0; start < actions.length; start++) {
      for (let end = start + 1; end <= actions.length; end++) {
        const sequence = actions.slice(start, end);
        const sequenceStr = sequence.join(',');
        const restActions = actions.slice(end);
        
        if (restActions.join(',').includes(sequenceStr) && sequence.length > longest.length) {
          longest = sequence;
        }
      }
    }
    
    return longest;
  }
  
  /**
   * 聚类时间模式
   */
  clusterTimePatterns(timestamps) {
    // 简单的时间聚类算法 - 将时间分为早晨、上午、下午、晚上
    const clusters = {
      morning: 0,
      noon: 0,
      afternoon: 0,
      evening: 0,
      night: 0
    };
    
    timestamps.forEach(timestamp => {
      const hour = timestamp.getHours();
      if (hour >= 5 && hour < 12) {
        clusters.morning++;
      } else if (hour >= 12 && hour < 14) {
        clusters.noon++;
      } else if (hour >= 14 && hour < 18) {
        clusters.afternoon++;
      } else if (hour >= 18 && hour < 22) {
        clusters.evening++;
      } else {
        clusters.night++;
      }
    });
    
    return clusters;
  }
  
  /**
   * 检测周期性
   */
  detectPeriodicity(behaviorData) {
    // 检测行为的周期性模式
    const hourlyPatterns = new Array(24).fill(0);
    const dailyPatterns = new Array(7).fill(0);
    
    behaviorData.forEach(data => {
      const date = new Date(data.timestamp);
      hourlyPatterns[date.getHours()]++;
      dailyPatterns[date.getDay()]++;
    });
    
    // 计算周期性分数
    const hourlyVariance = this.calculateVariance(hourlyPatterns);
    const dailyVariance = this.calculateVariance(dailyPatterns);
    
    // 方差越小，周期性越强
    return {
      hourlyPeriodicity: 1 / (1 + hourlyVariance),
      dailyPeriodicity: 1 / (1 + dailyVariance)
    };
  }
  
  /**
   * 提取n-gram特征
   */
  extractNGramFeatures(actions, n) {
    const ngrams = {};
    
    for (let i = 0; i <= actions.length - n; i++) {
      const ngram = actions.slice(i, i + n).join('->');
      ngrams[ngram] = (ngrams[ngram] || 0) + 1;
    }
    
    return ngrams;
  }
  
  /**
   * 计算序列复杂度
   */
  calculateSequenceComplexity(actions) {
    if (actions.length === 0) return 0;
    
    const uniqueActions = new Set(actions).size;
    const totalActions = actions.length;
    
    // 复杂度 = 唯一动作数 / 总动作数
    return uniqueActions / totalActions;
  }
  
  /**
   * 计算上下文相似度
   */
  calculateContextSimilarity(behaviorData) {
    // 简单实现：计算上下文一致性
    if (behaviorData.length < 2) return 1;
    
    let similarityScore = 0;
    let contextKeys = new Set();
    
    // 收集所有上下文键
    behaviorData.forEach(data => {
      if (data.context) {
        Object.keys(data.context).forEach(key => contextKeys.add(key));
      }
    });
    
    // 计算上下文一致性
    contextKeys.forEach(key => {
      const values = behaviorData
        .filter(data => data.context && data.context[key])
        .map(data => data.context[key]);
      
      const uniqueValues = new Set(values).size;
      similarityScore += 1 / (1 + uniqueValues);
    });
    
    return similarityScore / contextKeys.size;
  }
  
  /**
   * 提取环境因素
   */
  extractEnvironmentalFactors(behaviorData) {
    const factors = {
      deviceCount: 0,
      locationCount: 0,
      appCount: 0
    };
    
    const devices = new Set();
    const locations = new Set();
    const apps = new Set();
    
    behaviorData.forEach(data => {
      if (data.device) devices.add(data.device);
      if (data.location) locations.add(data.location);
      if (data.app) apps.add(data.app);
    });
    
    factors.deviceCount = devices.size;
    factors.locationCount = locations.size;
    factors.appCount = apps.size;
    
    return factors;
  }
  
  /**
   * 计算情感-行为关联
   */
  calculateEmotionBehaviorCorrelation(behaviorData) {
    // 计算情感与行为类型的关联
    const emotionBehaviorMap = {};
    
    behaviorData.forEach(data => {
      const emotion = data.emotion || 'neutral';
      const action = data.action;
      
      if (!emotionBehaviorMap[emotion]) {
        emotionBehaviorMap[emotion] = {};
      }
      
      emotionBehaviorMap[emotion][action] = (emotionBehaviorMap[emotion][action] || 0) + 1;
    });
    
    return emotionBehaviorMap;
  }
  
  /**
   * 计算情感强度
   */
  calculateEmotionIntensity(behaviorData) {
    // 简单实现：计算情感变化幅度
    const emotions = behaviorData
      .filter(data => data.emotion)
      .map(data => data.emotion);
    
    if (emotions.length < 2) return 0;
    
    let intensity = 0;
    for (let i = 1; i < emotions.length; i++) {
      if (emotions[i] !== emotions[i-1]) {
        intensity++;
      }
    }
    
    return intensity / (emotions.length - 1);
  }
  
  /**
   * 计算效率趋势
   */
  calculateEfficiencyTrend(behaviorData) {
    // 计算效率变化趋势
    const taskBehaviors = behaviorData.filter(d => d.type === 'task');
    if (taskBehaviors.length < 2) return 0;
    
    // 按时间排序
    taskBehaviors.sort((a, b) => a.timestamp - b.timestamp);
    
    // 计算效率趋势
    const firstHalf = taskBehaviors.slice(0, Math.floor(taskBehaviors.length / 2));
    const secondHalf = taskBehaviors.slice(Math.floor(taskBehaviors.length / 2));
    
    const firstEfficiency = this.calculateTaskCompletionRate(firstHalf);
    const secondEfficiency = this.calculateTaskCompletionRate(secondHalf);
    
    return secondEfficiency - firstEfficiency;
  }
  
  /**
   * 计算任务复杂度关联
   */
  calculateTaskComplexityCorrelation(behaviorData) {
    // 计算任务复杂度与完成率的关联
    const taskBehaviors = behaviorData.filter(d => d.type === 'task');
    if (taskBehaviors.length < 2) return 0;
    
    let complexTasks = 0;
    let simpleTasks = 0;
    let complexCompleted = 0;
    let simpleCompleted = 0;
    
    taskBehaviors.forEach(task => {
      const isComplex = task.complexity === 'high' || task.duration > 3600000; // 1小时以上
      if (isComplex) {
        complexTasks++;
        if (task.status === 'completed') {
          complexCompleted++;
        }
      } else {
        simpleTasks++;
        if (task.status === 'completed') {
          simpleCompleted++;
        }
      }
    });
    
    const complexRate = complexTasks > 0 ? complexCompleted / complexTasks : 0;
    const simpleRate = simpleTasks > 0 ? simpleCompleted / simpleTasks : 0;
    
    return complexRate - simpleRate;
  }
  
  /**
   * 计算异常分数
   */
  calculateOutlierScore(behaviorData) {
    // 基于Z-score的异常检测
    const durations = behaviorData
      .filter(d => d.duration)
      .map(d => d.duration);
    
    if (durations.length < 3) return 0;
    
    const mean = durations.reduce((sum, d) => sum + d, 0) / durations.length;
    const stdDev = Math.sqrt(
      durations.reduce((sum, d) => sum + Math.pow(d - mean, 2), 0) / durations.length
    );
    
    // 计算平均Z-score
    const zScores = durations.map(d => Math.abs((d - mean) / (stdDev || 1)));
    const avgZScore = zScores.reduce((sum, z) => sum + z, 0) / zScores.length;
    
    return avgZScore;
  }
  
  /**
   * 计算模式偏差
   */
  calculatePatternDeviation(behaviorData) {
    // 计算行为模式与历史模式的偏差
    if (behaviorData.length < 2) return 0;
    
    // 简单实现：计算动作分布的熵
    const actionCounts = {};
    behaviorData.forEach(data => {
      actionCounts[data.action] = (actionCounts[data.action] || 0) + 1;
    });
    
    const totalActions = behaviorData.length;
    let entropy = 0;
    
    Object.values(actionCounts).forEach(count => {
      const probability = count / totalActions;
      entropy -= probability * Math.log2(probability);
    });
    
    return entropy;
  }
  
  /**
   * 计算行为一致性
   */
  calculateBehaviorConsistency(behaviorData) {
    // 计算行为的一致性
    if (behaviorData.length < 2) return 1;
    
    // 简单实现：计算连续相同动作的比例
    let consistentCount = 0;
    
    for (let i = 1; i < behaviorData.length; i++) {
      if (behaviorData[i].action === behaviorData[i-1].action) {
        consistentCount++;
      }
    }
    
    return consistentCount / (behaviorData.length - 1);
  }
  
  /**
   * 计算方差
   */
  calculateVariance(values) {
    if (values.length === 0) return 0;
    
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
    return squaredDiffs.reduce((sum, diff) => sum + diff, 0) / values.length;
  }

  extractDeviceContext(behaviorData) {
    const devices = behaviorData.map(d => d.device).filter(Boolean);
    return this.calculateDistribution(devices);
  }

  extractLocationPatterns(behaviorData) {
    const locations = behaviorData.map(d => d.location).filter(Boolean);
    return this.calculateDistribution(locations);
  }

  extractAppUsagePatterns(behaviorData) {
    const apps = behaviorData.map(d => d.app).filter(Boolean);
    return this.calculateDistribution(apps);
  }

  extractContentInteraction(behaviorData) {
    const interactions = behaviorData.map(d => d.interaction).filter(Boolean);
    return this.calculateDistribution(interactions);
  }

  extractSocialPatterns(behaviorData) {
    const socialData = behaviorData.filter(d => d.social).map(d => d.social);
    return {
      interactionFrequency: socialData.length / behaviorData.length,
      interactionTypes: this.calculateDistribution(socialData.map(s => s.type))
    };
  }

  calculateEmotionDistribution(emotions) {
    return this.calculateDistribution(emotions);
  }

  calculateEmotionalVolatility(emotions) {
    if (emotions.length < 2) return 0;
    
    let changes = 0;
    for (let i = 1; i < emotions.length; i++) {
      if (emotions[i] !== emotions[i-1]) {
        changes++;
      }
    }
    
    return changes / (emotions.length - 1);
  }

  extractEmotionalTrend(emotions) {
    if (emotions.length < 3) return 'stable';
    
    const emotionScores = {
      'positive': 1,
      'neutral': 0,
      'negative': -1
    };
    
    const scores = emotions.map(e => emotionScores[e] || 0);
    const recent = scores.slice(-3);
    const earlier = scores.slice(0, -3);
    
    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const earlierAvg = earlier.reduce((a, b) => a + b, 0) / earlier.length;
    
    if (recentAvg > earlierAvg + 0.2) return 'improving';
    if (recentAvg < earlierAvg - 0.2) return 'declining';
    return 'stable';
  }

  detectEmotionalCycles(emotions) {
    // 简化的情绪周期检测
    const cycles = [];
    let currentCycle = { start: 0, emotion: emotions[0], length: 1 };
    
    for (let i = 1; i < emotions.length; i++) {
      if (emotions[i] === currentCycle.emotion) {
        currentCycle.length++;
      } else {
        cycles.push(currentCycle);
        currentCycle = { start: i, emotion: emotions[i], length: 1 };
      }
    }
    cycles.push(currentCycle);
    
    return cycles;
  }

  calculateTaskCompletionRate(behaviorData) {
    const taskBehaviors = behaviorData.filter(d => d.type === 'task');
    if (taskBehaviors.length === 0) return 0;
    
    const completedTasks = taskBehaviors.filter(d => d.status === 'completed');
    return completedTasks.length / taskBehaviors.length;
  }

  calculateAvgTaskDuration(behaviorData) {
    const completedTasks = behaviorData.filter(d => d.type === 'task' && d.duration);
    if (completedTasks.length === 0) return 0;
    
    const totalDuration = completedTasks.reduce((sum, task) => sum + task.duration, 0);
    return totalDuration / completedTasks.length;
  }

  calculateProductivityScore(behaviorData) {
    const completionRate = this.calculateTaskCompletionRate(behaviorData);
    const avgDuration = this.calculateAvgTaskDuration(behaviorData);
    
    // 简化的生产力分数计算
    const durationScore = Math.min(1, 3600000 / avgDuration); // 1小时为基准
    return (completionRate + durationScore) / 2;
  }

  calculateFocusDuration(behaviorData) {
    const focusSessions = behaviorData.filter(d => d.type === 'focus' && d.duration);
    if (focusSessions.length === 0) return 0;
    
    const totalFocusTime = focusSessions.reduce((sum, session) => sum + session.duration, 0);
    return totalFocusTime / focusSessions.length;
  }

  calculateInterruptionRate(behaviorData) {
    const interruptions = behaviorData.filter(d => d.type === 'interruption');
    return interruptions.length / behaviorData.length;
  }

  calculateActivityLevel(profile) {
    return Math.min(1, profile.totalBehaviors / 1000);
  }

  calculateConsistency(profile) {
    const dailyPattern = profile.behaviorPatterns.daily;
    const hours = Object.keys(dailyPattern);
    
    if (hours.length < 5) return 0;
    
    const counts = hours.map(h => dailyPattern[h]);
    const avg = counts.reduce((a, b) => a + b, 0) / counts.length;
    const variance = counts.reduce((sum, count) => sum + Math.pow(count - avg, 2), 0) / counts.length;
    
    return Math.max(0, 1 - variance / (avg * avg));
  }

  calculatePreferenceStrength(profile) {
    const taskTypes = Object.values(profile.preferences.taskTypes);
    if (taskTypes.length === 0) return 0;
    
    const total = taskTypes.reduce((a, b) => a + b, 0);
    const maxCount = Math.max(...taskTypes);
    return maxCount / total;
  }

  calculateEmotionalStability(profile) {
    return 1 - profile.emotionalProfile.volatility;
  }

  calculateDistribution(values) {
    const distribution = {};
    const total = values.length;
    
    for (const value of values) {
      distribution[value] = (distribution[value] || 0) + 1;
    }
    
    for (const key of Object.keys(distribution)) {
      distribution[key] /= total;
    }
    
    return distribution;
  }

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  hash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  }

  log(...args) {
    console.log(`[BehaviorPredictor]`, ...args);
  }

  error(...args) {
    console.error(`[BehaviorPredictor]`, ...args);
  }

  getStats() {
    return {
      totalUsers: this.userProfiles.size,
      totalModels: this.behaviorModels.size,
      cacheSize: this.predictionCache.size,
      trainingDataSize: Array.from(this.trainingData.values()).reduce((sum, data) => sum + data.length, 0),
      avgModelAccuracy: this.calculateAverageModelAccuracy()
    };
  }

  calculateAverageModelAccuracy() {
    if (this.behaviorModels.size === 0) return 0;
    
    const totalAccuracy = Array.from(this.behaviorModels.values())
      .reduce((sum, model) => sum + model.accuracy, 0);
    
    return totalAccuracy / this.behaviorModels.size;
  }

  destroy() {
    // 保存用户配置
    const profiles = Object.fromEntries(this.userProfiles);
    setLocalStorageItem('behavior_predictor_profiles', profiles);
    
    this.predictionCache.clear();
    this.trainingData.clear();
    this.behaviorModels.clear();
    this.userProfiles.clear();
    this.removeAllListeners();
    
    this.log('行为预测器已销毁');
  }
}