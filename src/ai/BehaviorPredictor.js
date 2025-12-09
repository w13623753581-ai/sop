import { EventEmitter } from '../utils/EventEmitter.js';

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
    // 时间特征提取器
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
        
        return features;
      }
    });

    // 行为序列特征提取器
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
        
        return features;
      }
    });

    // 上下文特征提取器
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
        
        return features;
      }
    });

    // 情感特征提取器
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
        
        return features;
      }
    });

    // 性能特征提取器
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
    const storedProfiles = localStorage.getItem('behavior_predictor_profiles');
    if (storedProfiles) {
      try {
        const profiles = JSON.parse(storedProfiles);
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
    
    return prediction;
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
    localStorage.setItem('behavior_predictor_profiles', JSON.stringify(profiles));
    
    this.predictionCache.clear();
    this.trainingData.clear();
    this.behaviorModels.clear();
    this.userProfiles.clear();
    this.removeAllListeners();
    
    this.log('行为预测器已销毁');
  }
}