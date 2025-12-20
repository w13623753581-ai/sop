import { EventEmitter } from '../utils/EventEmitter.js';

/**
 * 机器学习行为预测模型
 * 用于预测用户行为模式，提供个性化推荐和行为分析
 */
export class BehaviorPredictionModel extends EventEmitter {
  constructor() {
    super();
    this.initialized = false;
    this.models = new Map();
    this.userProfiles = new Map();
    this.behaviorPatterns = new Map();
    this.predictionCache = new Map();
    this.trainingData = new Map();
    this.featureExtractors = new Map();
    
    this.config = {
      predictionWindow: 24 * 60 * 60 * 1000, // 24小时预测窗口
      learningRate: 0.01,
      batchSize: 32,
      epochs: 100,
      validationSplit: 0.2,
      minTrainingSamples: 50,
      featureVectorSize: 128,
      predictionConfidenceThreshold: 0.7,
      updateInterval: 3600000, // 1小时更新一次
      cacheSize: 1000,
      maxHistorySize: 10000
    };
    
    this.isTraining = false;
    this.lastUpdate = null;
  }

  async initialize() {
    if (this.initialized) return;
    
    try {
      // 初始化特征提取器
      this.initializeFeatureExtractors();
      
      // 加载预训练模型
      await this.loadModels();
      
      // 加载用户数据
      await this.loadUserData();
      
      // 启动定时更新
      this.startPeriodicUpdate();
      
      this.initialized = true;
      this.emit('model:initialized');
      
      console.log('行为预测模型初始化完成');
    } catch (error) {
      console.error('行为预测模型初始化失败:', error);
      throw error;
    }
  }

  /**
   * 预测用户行为
   */
  async predictBehavior(userId, context = {}) {
    if (!this.initialized) {
      throw new Error('行为预测模型未初始化');
    }

    try {
      const cacheKey = this.generateCacheKey(userId, context);
      
      // 检查缓存
      if (this.predictionCache.has(cacheKey)) {
        const cached = this.predictionCache.get(cacheKey);
        if (Date.now() - cached.timestamp < this.config.predictionWindow / 2) {
          return cached.prediction;
        }
      }

      // 获取用户画像
      const userProfile = await this.getUserProfile(userId);
      
      // 提取特征
      const features = await this.extractFeatures(userProfile, context);
      
      // 获取行为模式
      const behaviorPatterns = await this.getBehaviorPatterns(userId);
      
      // 执行预测
      const prediction = await this.executePrediction(features, behaviorPatterns, context);
      
      // 缓存预测结果
      this.cachePrediction(cacheKey, prediction);
      
      this.emit('behavior:predicted', {
        userId,
        prediction,
        confidence: prediction.confidence,
        context
      });
      
      return prediction;
    } catch (error) {
      console.error(`用户 ${userId} 行为预测失败:`, error);
      throw error;
    }
  }

  /**
   * 训练模型
   */
  async trainModel(userId, trainingData = []) {
    if (this.isTraining) {
      throw new Error('模型正在训练中，请稍后重试');
    }

    this.isTraining = true;
    
    try {
      const userTrainingData = trainingData.length > 0 ? 
        trainingData : await this.getTrainingData(userId);
      
      if (userTrainingData.length < this.config.minTrainingSamples) {
        throw new Error(`训练数据不足，需要至少 ${this.config.minTrainingSamples} 个样本`);
      }

      // 数据预处理
      const processedData = await this.preprocessTrainingData(userTrainingData);
      
      // 特征工程
      const features = await this.extractTrainingFeatures(processedData);
      
      // 模型训练
      const trainingResult = await this.performTraining(userId, features);
      
      // 更新用户模型
      await this.updateUserModel(userId, trainingResult);
      
      // 评估模型性能
      const evaluation = await this.evaluateModel(userId, processedData);
      
      this.emit('model:trained', {
        userId,
        trainingSamples: userTrainingData.length,
        accuracy: evaluation.accuracy,
        loss: evaluation.loss
      });
      
      return {
        success: true,
        accuracy: evaluation.accuracy,
        loss: evaluation.loss,
        trainingTime: trainingResult.trainingTime
      };
    } catch (error) {
      console.error(`用户 ${userId} 模型训练失败:`, error);
      throw error;
    } finally {
      this.isTraining = false;
    }
  }

  /**
   * 更新用户行为数据
   */
  async updateBehaviorData(userId, behaviorData) {
    try {
      // 验证数据
      const validatedData = await this.validateBehaviorData(behaviorData);
      
      // 存储数据
      await this.storeBehaviorData(userId, validatedData);
      
      // 更新行为模式
      await this.updateBehaviorPatterns(userId, validatedData);
      
      // 触发增量学习
      if (this.shouldTriggerIncrementalLearning(userId)) {
        await this.performIncrementalLearning(userId);
      }
      
      this.emit('behavior:updated', {
        userId,
        behaviorType: validatedData.type,
        timestamp: validatedData.timestamp
      });
      
      return true;
    } catch (error) {
      console.error(`用户 ${userId} 行为数据更新失败:`, error);
      throw error;
    }
  }

  /**
   * 获取个性化推荐
   */
  async getPersonalizedRecommendations(userId, context = {}) {
    try {
      // 预测用户偏好
      const userPreferences = await this.predictUserPreferences(userId, context);
      
      // 分析历史行为
      const behaviorAnalysis = await this.analyzeUserBehavior(userId);
      
      // 生成推荐
      const recommendations = await this.generateRecommendations(
        userPreferences,
        behaviorAnalysis,
        context
      );
      
      // 排序和过滤
      const rankedRecommendations = await this.rankRecommendations(recommendations, userId);
      
      // 多样化处理
      const diversifiedRecommendations = await this.diversifyRecommendations(rankedRecommendations);
      
      this.emit('recommendations:generated', {
        userId,
        recommendationCount: diversifiedRecommendations.length,
        averageConfidence: this.calculateAverageConfidence(diversifiedRecommendations)
      });
      
      return diversifiedRecommendations;
    } catch (error) {
      console.error(`用户 ${userId} 推荐生成失败:`, error);
      throw error;
    }
  }

  /**
   * 异常行为检测
   */
  async detectAnomalousBehavior(userId, currentBehavior, context = {}) {
    try {
      // 获取用户正常行为模式
      const normalPatterns = await this.getNormalBehaviorPatterns(userId);
      
      // 计算行为偏差
      const deviation = await this.calculateBehaviorDeviation(currentBehavior, normalPatterns);
      
      // 判断是否为异常
      const isAnomalous = deviation.score > this.config.anomalyThreshold;
      
      if (isAnomalous) {
        this.emit('behavior:anomaly_detected', {
          userId,
          deviation: deviation.score,
          behavior: currentBehavior,
          severity: deviation.severity
        });
      }
      
      return {
        isAnomalous,
        deviation: deviation.score,
        severity: deviation.severity,
        explanation: deviation.explanation
      };
    } catch (error) {
      console.error(`用户 ${userId} 异常行为检测失败:`, error);
      throw error;
    }
  }

  /**
   * 行为趋势分析
   */
  async analyzeBehaviorTrends(userId, timeRange = 'week') {
    try {
      const timeRanges = {
        day: 24 * 60 * 60 * 1000,
        week: 7 * 24 * 60 * 60 * 1000,
        month: 30 * 24 * 60 * 60 * 1000,
        year: 365 * 24 * 60 * 60 * 1000
      };
      
      const range = timeRanges[timeRange] || timeRanges.week;
      const startTime = Date.now() - range;
      
      // 获取历史行为数据
      const historicalData = await this.getHistoricalBehaviorData(userId, startTime);
      
      // 趋势分析
      const trends = await this.calculateBehaviorTrends(historicalData);
      
      // 预测未来趋势
      const futurePredictions = await this.predictFutureTrends(trends);
      
      // 生成洞察
      const insights = await this.generateBehaviorInsights(trends, futurePredictions);
      
      return {
        trends,
        predictions: futurePredictions,
        insights,
        timeRange,
        dataPoints: historicalData.length
      };
    } catch (error) {
      console.error(`用户 ${userId} 行为趋势分析失败:`, error);
      throw error;
    }
  }

  /**
   * 获取模型性能指标
   */
  async getModelMetrics(userId) {
    try {
      const userModel = this.models.get(userId);
      if (!userModel) {
        throw new Error(`用户 ${userId} 模型不存在`);
      }
      
      // 获取训练历史
      const trainingHistory = await this.getTrainingHistory(userId);
      
      // 计算性能指标
      const metrics = await this.calculateModelMetrics(trainingHistory);
      
      // 模型复杂度分析
      const complexity = await this.analyzeModelComplexity(userModel);
      
      return {
        accuracy: metrics.accuracy,
        precision: metrics.precision,
        recall: metrics.recall,
        f1Score: metrics.f1Score,
        loss: metrics.loss,
        complexity,
        trainingHistory: trainingHistory.slice(-10), // 最近10次训练
        lastUpdated: this.lastUpdate
      };
    } catch (error) {
      console.error(`获取用户 ${userId} 模型指标失败:`, error);
      throw error;
    }
  }

  // 私有方法
  initializeFeatureExtractors() {
    // 时间特征提取器
    this.featureExtractors.set('temporal', this.createTemporalFeatureExtractor());
    
    // 行为特征提取器
    this.featureExtractors.set('behavioral', this.createBehavioralFeatureExtractor());
    
    // 上下文特征提取器
    this.featureExtractors.set('contextual', this.createContextualFeatureExtractor());
    
    // 情感特征提取器
    this.featureExtractors.set('emotional', this.createEmotionalFeatureExtractor());
    
    // 社交特征提取器
    this.featureExtractors.set('social', this.createSocialFeatureExtractor());
  }

  createTemporalFeatureExtractor() {
    return {
      extract: (data) => {
        const features = [];
        const date = new Date(data.timestamp);
        
        // 时间特征
        features.push(date.getHours() / 24); // 小时归一化
        features.push(date.getDay() / 7); // 星期几
        features.push(date.getDate() / 31); // 日期
        features.push(date.getMonth() / 12); // 月份
        
        return features;
      }
    };
  }

  createBehavioralFeatureExtractor() {
    return {
      extract: (data) => {
        const features = [];
        
        // 行为类型编码
        const behaviorTypes = ['task', 'reminder', 'note', 'habit', 'mood'];
        const typeIndex = behaviorTypes.indexOf(data.type);
        features.push(typeIndex / behaviorTypes.length);
        
        // 行为频率特征
        features.push(data.frequency || 0);
        features.push(data.duration || 0);
        
        return features;
      }
    };
  }

  createContextualFeatureExtractor() {
    return {
      extract: (data) => {
        const features = [];
        
        // 位置特征
        features.push(data.location ? 1 : 0);
        
        // 设备特征
        features.push(data.device ? 1 : 0);
        
        // 环境特征
        features.push(data.weather ? 1 : 0);
        features.push(data.temperature || 0);
        
        return features;
      }
    };
  }

  createEmotionalFeatureExtractor() {
    return {
      extract: (data) => {
        const features = [];
        
        // 情绪状态
        const emotions = ['happy', 'sad', 'angry', 'anxious', 'calm', 'excited'];
        if (data.emotion) {
          const emotionIndex = emotions.indexOf(data.emotion);
          features.push(emotionIndex / emotions.length);
        } else {
          features.push(0.5); // 中性
        }
        
        // 情绪强度
        features.push(data.emotionIntensity || 0.5);
        
        return features;
      }
    };
  }

  createSocialFeatureExtractor() {
    return {
      extract: (data) => {
        const features = [];
        
        // 社交活动
        features.push(data.socialActivity ? 1 : 0);
        features.push(data.interactionCount || 0);
        
        // 关系状态
        features.push(data.relationshipStatus ? 1 : 0);
        
        return features;
      }
    };
  }

  async loadModels() {
    // 加载行为预测模型
    console.log('加载行为预测模型...');
    
    // 这里应该加载实际的机器学习模型
    // 目前使用模拟模型
    this.models.set('behavior_predictor', this.createMockBehaviorPredictor());
    this.models.set('recommendation_engine', this.createMockRecommendationEngine());
    this.models.set('anomaly_detector', this.createMockAnomalyDetector());
  }

  createMockBehaviorPredictor() {
    return {
      predict: async (features) => {
        // 模拟行为预测
        const behaviors = ['task_creation', 'reminder_setting', 'habit_tracking', 'mood_logging'];
        const predictions = behaviors.map(behavior => ({
          behavior,
          probability: Math.random(),
          confidence: 0.7 + Math.random() * 0.3
        }));
        
        return predictions.sort((a, b) => b.probability - a.probability);
      }
    };
  }

  createMockRecommendationEngine() {
    return {
      recommend: async (preferences, behaviorAnalysis) => {
        // 模拟推荐生成
        const recommendations = [
          { type: 'task', content: '完成今日工作任务', score: 0.8 },
          { type: 'reminder', content: '设置健康提醒', score: 0.7 },
          { type: 'habit', content: '培养新习惯', score: 0.6 }
        ];
        
        return recommendations;
      }
    };
  }

  createMockAnomalyDetector() {
    return {
      detect: async (currentBehavior, normalPatterns) => {
        // 模拟异常检测
        const deviation = Math.random();
        return {
          score: deviation,
          severity: deviation > 0.7 ? 'high' : deviation > 0.4 ? 'medium' : 'low',
          explanation: deviation > 0.5 ? '行为模式偏离正常范围' : '行为正常'
        };
      }
    };
  }

  async loadUserData() {
    // 加载用户数据（模拟）
    console.log('加载用户数据...');
  }

  generateCacheKey(userId, context) {
    const contextStr = JSON.stringify(context);
    return `${userId}_${contextStr}_${Date.now()}`;
  }

  cachePrediction(key, prediction) {
    if (this.predictionCache.size >= this.config.cacheSize) {
      const firstKey = this.predictionCache.keys().next().value;
      this.predictionCache.delete(firstKey);
    }
    
    this.predictionCache.set(key, {
      prediction,
      timestamp: Date.now()
    });
  }

  async getUserProfile(userId) {
    if (!this.userProfiles.has(userId)) {
      // 创建默认用户画像
      const defaultProfile = {
        id: userId,
        preferences: {},
        behaviorHistory: [],
        patterns: {},
        lastUpdated: Date.now()
      };
      this.userProfiles.set(userId, defaultProfile);
    }
    
    return this.userProfiles.get(userId);
  }

  async extractFeatures(userProfile, context) {
    const features = [];
    
    // 提取各种特征
    for (const [extractorName, extractor] of this.featureExtractors.entries()) {
      const extractedFeatures = extractor.extract({
        ...userProfile,
        ...context,
        timestamp: Date.now()
      });
      features.push(...extractedFeatures);
    }
    
    // 填充或截断到固定长度
    const paddedFeatures = this.padFeatures(features, this.config.featureVectorSize);
    
    return paddedFeatures;
  }

  padFeatures(features, targetSize) {
    if (features.length >= targetSize) {
      return features.slice(0, targetSize);
    } else {
      // 填充零
      const padded = [...features];
      while (padded.length < targetSize) {
        padded.push(0);
      }
      return padded;
    }
  }

  async getBehaviorPatterns(userId) {
    const userProfile = await this.getUserProfile(userId);
    return userProfile.patterns || {};
  }

  async executePrediction(features, behaviorPatterns, context) {
    const predictor = this.models.get('behavior_predictor');
    if (!predictor) {
      throw new Error('行为预测模型未加载');
    }
    
    const predictions = await predictor.predict(features);
    
    return {
      predictions: predictions.slice(0, 5), // 返回前5个预测
      confidence: predictions[0]?.confidence || 0,
      timestamp: Date.now(),
      context: context
    };
  }

  async getTrainingData(userId) {
    const userData = this.trainingData.get(userId) || [];
    return userData.slice(-1000); // 返回最近1000条数据
  }

  async preprocessTrainingData(data) {
    // 数据预处理
    return data.map(item => ({
      ...item,
      timestamp: new Date(item.timestamp).getTime(),
      features: item.features || []
    }));
  }

  async extractTrainingFeatures(data) {
    // 提取训练特征
    const features = [];
    
    for (const item of data) {
      const itemFeatures = await this.extractFeatures(item, {});
      features.push({
        features: itemFeatures,
        label: item.behavior || 'unknown',
        timestamp: item.timestamp
      });
    }
    
    return features;
  }

  async performTraining(userId, features) {
    // 模拟训练过程
    const startTime = Date.now();
    
    // 这里应该实现实际的模型训练逻辑
    await new Promise(resolve => setTimeout(resolve, 100)); // 模拟训练时间
    
    const trainingTime = Date.now() - startTime;
    
    return {
      success: true,
      trainingTime,
      modelVersion: Date.now()
    };
  }

  async updateUserModel(userId, trainingResult) {
    const userProfile = await this.getUserProfile(userId);
    userProfile.lastTrained = Date.now();
    userProfile.modelVersion = trainingResult.modelVersion;
    
    this.userProfiles.set(userId, userProfile);
  }

  async evaluateModel(userId, testData) {
    // 模型评估（模拟）
    return {
      accuracy: 0.85 + Math.random() * 0.1,
      precision: 0.8 + Math.random() * 0.15,
      recall: 0.75 + Math.random() * 0.2,
      f1Score: 0.77 + Math.random() * 0.13,
      loss: 0.1 + Math.random() * 0.1
    };
  }

  async validateBehaviorData(data) {
    // 数据验证
    if (!data.type || !data.timestamp) {
      throw new Error('行为数据缺少必要字段');
    }
    
    return data;
  }

  async storeBehaviorData(userId, data) {
    if (!this.trainingData.has(userId)) {
      this.trainingData.set(userId, []);
    }
    
    const userData = this.trainingData.get(userId);
    userData.push(data);
    
    // 限制数据大小
    if (userData.length > this.config.maxHistorySize) {
      userData.shift();
    }
  }

  async updateBehaviorPatterns(userId, data) {
    const userProfile = await this.getUserProfile(userId);
    
    if (!userProfile.patterns) {
      userProfile.patterns = {};
    }
    
    // 更新模式（简化实现）
    const patternKey = `${data.type}_${new Date(data.timestamp).getHours()}`;
    userProfile.patterns[patternKey] = (userProfile.patterns[patternKey] || 0) + 1;
    
    this.userProfiles.set(userId, userProfile);
  }

  shouldTriggerIncrementalLearning(userId) {
    const userProfile = this.userProfiles.get(userId);
    if (!userProfile) return false;
    
    const dataCount = this.trainingData.get(userId)?.length || 0;
    return dataCount > 0 && dataCount % 100 === 0; // 每100条数据触发一次
  }

  async performIncrementalLearning(userId) {
    // 增量学习（简化实现）
    console.log(`用户 ${userId} 执行增量学习`);
  }

  async predictUserPreferences(userId, context) {
    const userProfile = await this.getUserProfile(userId);
    
    return {
      preferredTasks: userProfile.preferredTasks || [],
      preferredTimes: userProfile.preferredTimes || [],
      activityLevel: userProfile.activityLevel || 'medium'
    };
  }

  async analyzeUserBehavior(userId) {
    const userData = this.trainingData.get(userId) || [];
    
    return {
      totalActivities: userData.length,
      activityTypes: this.countActivityTypes(userData),
      peakHours: this.analyzePeakHours(userData),
      trends: this.analyzeTrends(userData)
    };
  }

  countActivityTypes(data) {
    const counts = {};
    for (const item of data) {
      counts[item.type] = (counts[item.type] || 0) + 1;
    }
    return counts;
  }

  analyzePeakHours(data) {
    const hours = new Array(24).fill(0);
    for (const item of data) {
      const hour = new Date(item.timestamp).getHours();
      hours[hour]++;
    }
    return hours;
  }

  analyzeTrends(data) {
    // 简化趋势分析
    return {
      increasing: data.length > 100,
      stable: data.length > 50 && data.length <= 100,
      decreasing: data.length <= 50
    };
  }

  async generateRecommendations(preferences, behaviorAnalysis, context) {
    const recommendationEngine = this.models.get('recommendation_engine');
    if (!recommendationEngine) {
      throw new Error('推荐引擎未加载');
    }
    
    return await recommendationEngine.recommend(preferences, behaviorAnalysis);
  }

  async rankRecommendations(recommendations, userId) {
    // 根据用户偏好排序推荐
    return recommendations.sort((a, b) => b.score - a.score);
  }

  async diversifyRecommendations(recommendations) {
    // 推荐多样化处理
    const diversified = [];
    const seenTypes = new Set();
    
    for (const rec of recommendations) {
      if (!seenTypes.has(rec.type)) {
        diversified.push(rec);
        seenTypes.add(rec.type);
      }
    }
    
    return diversified.slice(0, 5); // 返回前5个多样化推荐
  }

  calculateAverageConfidence(recommendations) {
    if (recommendations.length === 0) return 0;
    
    const totalConfidence = recommendations.reduce((sum, rec) => 
      sum + (rec.confidence || rec.score || 0), 0);
    return totalConfidence / recommendations.length;
  }

  async getNormalBehaviorPatterns(userId) {
    const userProfile = await this.getUserProfile(userId);
    return userProfile.patterns || {};
  }

  async calculateBehaviorDeviation(currentBehavior, normalPatterns) {
    const anomalyDetector = this.models.get('anomaly_detector');
    if (!anomalyDetector) {
      throw new Error('异常检测模型未加载');
    }
    
    return await anomalyDetector.detect(currentBehavior, normalPatterns);
  }

  async getHistoricalBehaviorData(userId, startTime) {
    const userData = this.trainingData.get(userId) || [];
    return userData.filter(item => item.timestamp >= startTime);
  }

  async calculateBehaviorTrends(historicalData) {
    // 行为趋势计算
    const trends = {};
    
    // 按类型分组
    const byType = {};
    for (const item of historicalData) {
      if (!byType[item.type]) {
        byType[item.type] = [];
      }
      byType[item.type].push(item);
    }
    
    // 计算每种类型的趋势
    for (const [type, data] of Object.entries(byType)) {
      trends[type] = this.calculateTypeTrend(data);
    }
    
    return trends;
  }

  calculateTypeTrend(data) {
    if (data.length < 2) return { trend: 'insufficient_data', slope: 0 };
    
    // 简化趋势计算
    const recent = data.slice(-10);
    const older = data.slice(0, 10);
    
    const recentAvg = recent.length > 0 ? recent.length : 1;
    const olderAvg = older.length > 0 ? older.length : 1;
    
    const slope = (recentAvg - olderAvg) / olderAvg;
    
    return {
      trend: slope > 0.1 ? 'increasing' : slope < -0.1 ? 'decreasing' : 'stable',
      slope: slope
    };
  }

  async predictFutureTrends(trends) {
    const predictions = {};
    
    for (const [type, trend] of Object.entries(trends)) {
      predictions[type] = {
        predictedTrend: trend.trend,
        confidence: Math.abs(trend.slope),
        timeframe: '1_week'
      };
    }
    
    return predictions;
  }

  async generateBehaviorInsights(trends, predictions) {
    const insights = [];
    
    for (const [type, trend] of Object.entries(trends)) {
      if (trend.trend === 'increasing') {
        insights.push({
          type: 'positive_trend',
          message: `${type} 活动呈上升趋势`,
          confidence: Math.abs(trend.slope)
        });
      } else if (trend.trend === 'decreasing') {
        insights.push({
          type: 'negative_trend',
          message: `${type} 活动呈下降趋势`,
          confidence: Math.abs(trend.slope)
        });
      }
    }
    
    return insights;
  }

  async getTrainingHistory(userId) {
    const userProfile = await this.getUserProfile(userId);
    return userProfile.trainingHistory || [];
  }

  async calculateModelMetrics(trainingHistory) {
    if (trainingHistory.length === 0) {
      return {
        accuracy: 0,
        precision: 0,
        recall: 0,
        f1Score: 0,
        loss: 1
      };
    }
    
    const latest = trainingHistory[trainingHistory.length - 1];
    return {
      accuracy: latest.accuracy || 0.8,
      precision: latest.precision || 0.75,
      recall: latest.recall || 0.7,
      f1Score: latest.f1Score || 0.72,
      loss: latest.loss || 0.1
    };
  }

  async analyzeModelComplexity(model) {
    // 模型复杂度分析（模拟）
    return {
      parameters: 10000,
      layers: 5,
      complexity: 'medium'
    };
  }

  startPeriodicUpdate() {
    setInterval(() => {
      this.periodicUpdate();
    }, this.config.updateInterval);
  }

  async periodicUpdate() {
    console.log('执行周期性模型更新');
    this.lastUpdate = Date.now();
    
    // 这里可以添加定期更新逻辑
    for (const userId of this.userProfiles.keys()) {
      if (this.shouldTriggerIncrementalLearning(userId)) {
        await this.performIncrementalLearning(userId);
      }
    }
  }

  /**
   * 销毁模型
   */
  async destroy() {
    this.initialized = false;
    
    // 清理资源
    this.models.clear();
    this.userProfiles.clear();
    this.behaviorPatterns.clear();
    this.predictionCache.clear();
    this.trainingData.clear();
    this.featureExtractors.clear();
    
    this.removeAllListeners();
  }
}