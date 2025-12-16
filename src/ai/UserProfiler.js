import { EventEmitter } from '../utils/EventEmitter.js';
import { getLocalStorageItem, setLocalStorageItem } from '../services/storageService.js';

export class UserProfiler extends EventEmitter {
  constructor() {
    super();
    this.userProfiles = new Map();
    this.preferenceModels = new Map();
    this.recommendationCache = new Map();
    this.similarityMatrix = new Map();
    this.isInitialized = false;
    
    this.config = {
      profileUpdateInterval: 24 * 60 * 60 * 1000, // 24小时
      recommendationCacheSize: 200,
      similarityThreshold: 0.6,
      maxSimilarUsers: 10,
      minInteractionData: 10,
      preferenceLearningRate: 0.01,
      profileDecayRate: 0.99,
      enableCollaborativeFiltering: true,
      enableContentBasedFiltering: true,
      enableHybridFiltering: true,
      privacyLevel: 'medium' // low, medium, high
    };

    this.initializeDefaultProfiles();
  }

  initializeDefaultProfiles() {
    // 默认用户画像模板
    this.defaultProfile = {
      userId: null,
      createdAt: null,
      lastUpdated: null,
      demographics: {
        age: null,
        gender: null,
        occupation: null,
        location: null,
        timezone: null
      },
      preferences: {
        taskTypes: {},
        reminderTypes: {},
        uiThemes: {},
        notificationPreferences: {},
        workingHours: [],
        breakPatterns: []
      },
      behaviorPatterns: {
        daily: {
          peakHours: [],
          lowActivityHours: [],
          taskCompletionRate: 0,
          averageTaskDuration: 0
        },
        weekly: {
          mostActiveDay: null,
          leastActiveDay: null,
          weekendActivity: 0,
          weekdayActivity: 0
        },
        monthly: {
          activityTrend: 'stable',
          seasonalPreferences: {},
          longTermGoals: []
        }
      },
      emotionalProfile: {
        baseline: 'neutral',
        volatility: 0,
        triggers: [],
        copingStrategies: [],
        emotionalIntelligence: 0
      },
      cognitiveProfile: {
        learningStyle: 'mixed',
        attentionSpan: 0,
        memoryType: 'visual',
        problemSolving: 'analytical',
        creativityLevel: 0
      },
      socialProfile: {
        interactionStyle: 'balanced',
        collaborationPreference: 0,
        communicationStyle: 'direct',
        socialEnergy: 'introvert',
        networkSize: 0
      },
      performanceMetrics: {
        taskCompletionRate: 0,
        averageTaskDuration: 0,
        productivityScore: 0,
        consistencyScore: 0,
        improvementRate: 0
      },
      interests: {
        primary: [],
        secondary: [],
        emerging: [],
        declining: []
      },
      goals: {
        shortTerm: [],
        mediumTerm: [],
        longTerm: [],
        completed: []
      },
      privacySettings: {
        dataSharing: false,
        analyticsTracking: true,
        personalizedRecommendations: true
      }
    };
  }

  async initialize() {
    try {
      this.log('初始化用户画像系统...');
      
      // 加载现有用户画像
      await this.loadUserProfiles();
      
      // 初始化推荐模型
      await this.initializeRecommendationModels();
      
      // 启动定期更新
      this.startPeriodicUpdates();
      
      this.isInitialized = true;
      this.emit('initialized');
      this.log('用户画像系统初始化完成');
      
      return true;
    } catch (error) {
      this.error('初始化用户画像系统失败:', error);
      throw error;
    }
  }

  async loadUserProfiles() {
    const storedProfiles = getLocalStorageItem('user_profiler_profiles');
    if (storedProfiles) {
      try {
        const profiles = storedProfiles;
        for (const [userId, profile] of Object.entries(profiles)) {
          this.userProfiles.set(userId, profile);
        }
      } catch (error) {
        this.error('加载用户画像失败:', error);
      }
    }
  }

  async initializeRecommendationModels() {
    // 初始化协同过滤模型
    if (this.config.enableCollaborativeFiltering) {
      this.collaborativeModel = {
        userItemMatrix: new Map(),
        userSimilarities: new Map(),
        itemSimilarities: new Map()
      };
    }
    
    // 初始化内容过滤模型
    if (this.config.enableContentBasedFiltering) {
      this.contentBasedModel = {
        itemFeatures: new Map(),
        userProfiles: new Map(),
        featureWeights: new Map()
      };
    }
    
    // 初始化混合模型
    if (this.config.enableHybridFiltering) {
      this.hybridModel = {
        weights: {
          collaborative: 0.4,
          contentBased: 0.4,
          demographic: 0.2
        },
        performanceHistory: []
      };
    }
  }

  async createUserProfile(userId, initialData = {}) {
    try {
      if (this.userProfiles.has(userId)) {
        throw new Error(`用户画像已存在: ${userId}`);
      }
      
      const profile = this.deepClone(this.defaultProfile);
      profile.userId = userId;
      profile.createdAt = Date.now();
      profile.lastUpdated = Date.now();
      
      // 应用初始数据
      this.mergeProfileData(profile, initialData);
      
      this.userProfiles.set(userId, profile);
      
      // 初始化用户推荐模型
      await this.initializeUserRecommendationModel(userId);
      
      this.emit('profileCreated', { userId, profile });
      this.log(`创建用户画像: ${userId}`);
      
      return profile;
      
    } catch (error) {
      this.error('创建用户画像失败:', error);
      throw error;
    }
  }

  async updateUserProfile(userId, updateData) {
    try {
      if (!this.userProfiles.has(userId)) {
        await this.createUserProfile(userId, updateData);
        return;
      }
      
      const profile = this.userProfiles.get(userId);
      const oldProfile = this.deepClone(profile);
      
      // 应用更新
      this.mergeProfileData(profile, updateData);
      profile.lastUpdated = Date.now();
      
      // 更新推荐模型
      await this.updateUserRecommendationModel(userId, updateData);
      
      // 检测重要变化
      const significantChanges = this.detectSignificantChanges(oldProfile, profile);
      
      this.emit('profileUpdated', { userId, profile, changes: significantChanges });
      
      return profile;
      
    } catch (error) {
      this.error('更新用户画像失败:', error);
      throw error;
    }
  }

  mergeProfileData(profile, updateData) {
    // 深度合并对象
    for (const [key, value] of Object.entries(updateData)) {
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        if (!profile[key]) profile[key] = {};
        this.mergeProfileData(profile[key], value);
      } else {
        profile[key] = value;
      }
    }
  }

  async recordUserInteraction(userId, interactionData) {
    try {
      if (!this.userProfiles.has(userId)) {
        await this.createUserProfile(userId);
      }
      
      const profile = this.userProfiles.get(userId);
      
      // 更新行为模式
      await this.updateBehaviorPatterns(profile, interactionData);
      
      // 更新偏好
      await this.updateUserPreferences(profile, interactionData);
      
      // 更新性能指标
      await this.updatePerformanceMetrics(profile, interactionData);
      
      // 更新情感画像
      if (interactionData.emotion) {
        await this.updateEmotionalProfile(profile, interactionData.emotion);
      }
      
      // 在线学习
      if (this.config.enableCollaborativeFiltering) {
        await this.performCollaborativeLearning(userId, interactionData);
      }
      
      this.emit('userInteractionRecorded', { userId, interactionData });
      
    } catch (error) {
      this.error('记录用户交互失败:', error);
      throw error;
    }
  }

  async updateBehaviorPatterns(profile, interactionData) {
    const timestamp = interactionData.timestamp || Date.now();
    const date = new Date(timestamp);
    
    // 更新日常模式
    const hour = date.getHours();
    const day = date.getDay();
    
    if (!profile.behaviorPatterns.daily.peakHours.includes(hour)) {
      profile.behaviorPatterns.daily.peakHours.push(hour);
      profile.behaviorPatterns.daily.peakHours.sort((a, b) => a - b);
    }
    
    // 更新周模式
    if (!profile.behaviorPatterns.weekly.mostActiveDay) {
      profile.behaviorPatterns.weekly.mostActiveDay = day;
    }
    
    // 更新月度模式
    const month = date.getMonth();
    if (!profile.behaviorPatterns.monthly.seasonalPreferences[month]) {
      profile.behaviorPatterns.monthly.seasonalPreferences[month] = 0;
    }
    profile.behaviorPatterns.monthly.seasonalPreferences[month]++;
  }

  async updateUserPreferences(profile, interactionData) {
    const { type, content, rating } = interactionData;
    
    if (!profile.preferences[type]) {
      profile.preferences[type] = {};
    }
    
    const preferenceKey = content || type;
    if (!profile.preferences[type][preferenceKey]) {
      profile.preferences[type][preferenceKey] = 0;
    }
    
    // 基于评分的偏好更新
    const ratingWeight = rating ? rating / 5 : 0.5;
    profile.preferences[type][preferenceKey] += ratingWeight * this.config.preferenceLearningRate;
    
    // 应用时间衰减
    this.applyPreferenceDecay(profile.preferences[type]);
  }

  applyPreferenceDecay(preferences) {
    for (const key of Object.keys(preferences)) {
      preferences[key] *= this.config.profileDecayRate;
      if (preferences[key] < 0.01) {
        delete preferences[key];
      }
    }
  }

  async updatePerformanceMetrics(profile, interactionData) {
    const { type, success, duration, efficiency } = interactionData;
    
    if (success !== undefined) {
      const totalTasks = profile.performanceMetrics.taskCompletionRate * 100;
      const completedTasks = totalTasks * profile.performanceMetrics.taskCompletionRate;
      const newCompletionRate = (completedTasks + (success ? 1 : 0)) / (totalTasks + 1);
      profile.performanceMetrics.taskCompletionRate = newCompletionRate;
    }
    
    if (duration) {
      const currentAvg = profile.performanceMetrics.averageTaskDuration;
      const totalTasks = profile.performanceMetrics.taskCompletionRate * 100;
      profile.performanceMetrics.averageTaskDuration = 
        (currentAvg * totalTasks + duration) / (totalTasks + 1);
    }
    
    if (efficiency) {
      profile.performanceMetrics.productivityScore = 
        (profile.performanceMetrics.productivityScore * 0.9 + efficiency * 0.1);
    }
    
    // 更新一致性分数
    profile.performanceMetrics.consistencyScore = this.calculateConsistencyScore(profile);
  }

  calculateConsistencyScore(profile) {
    const patterns = profile.behaviorPatterns.daily;
    const hours = Object.keys(patterns);
    
    if (hours.length < 3) return 0;
    
    const counts = hours.map(h => patterns[h]);
    const avg = counts.reduce((a, b) => a + b, 0) / counts.length;
    const variance = counts.reduce((sum, count) => sum + Math.pow(count - avg, 2), 0) / counts.length;
    
    return Math.max(0, 1 - variance / (avg * avg + 1));
  }

  async updateEmotionalProfile(profile, emotionData) {
    const { emotion, intensity, trigger } = emotionData;
    
    // 更新情感基线
    if (profile.emotionalProfile.baseline === 'neutral') {
      profile.emotionalProfile.baseline = emotion;
    }
    
    // 更新情感波动性
    profile.emotionalProfile.volatility = this.calculateEmotionalVolatility(profile, emotionData);
    
    // 更新触发器
    if (trigger && !profile.emotionalProfile.triggers.includes(trigger)) {
      profile.emotionalProfile.triggers.push(trigger);
    }
    
    // 更新情感智能分数
    profile.emotionalProfile.emotionalIntelligence = this.calculateEmotionalIntelligence(profile);
  }

  calculateEmotionalVolatility(profile, emotionData) {
    // 简化的情感波动性计算
    const recentEmotions = profile.emotionalProfile.recentEmotions || [];
    recentEmotions.push(emotionData.emotion);
    
    if (recentEmotions.length > 10) {
      recentEmotions.shift();
    }
    
    profile.emotionalProfile.recentEmotions = recentEmotions;
    
    if (recentEmotions.length < 3) return 0;
    
    let changes = 0;
    for (let i = 1; i < recentEmotions.length; i++) {
      if (recentEmotions[i] !== recentEmotions[i-1]) {
        changes++;
      }
    }
    
    return changes / (recentEmotions.length - 1);
  }

  calculateEmotionalIntelligence(profile) {
    // 简化的情感智能计算
    const volatilityScore = 1 - profile.emotionalProfile.volatility;
    const triggerScore = Math.min(1, profile.emotionalProfile.triggers.length / 10);
    
    return (volatilityScore + triggerScore) / 2;
  }

  async getUserProfile(userId) {
    if (!this.userProfiles.has(userId)) {
      return null;
    }
    
    return this.deepClone(this.userProfiles.get(userId));
  }

  async loadUserProfile(userId) {
    // 确保推荐模型已初始化
    if (!this.collaborativeModel && this.config.enableCollaborativeFiltering) {
      await this.initializeRecommendationModels();
    }
    
    if (!this.userProfiles.has(userId)) {
      // 如果用户画像不存在，创建一个默认画像
      await this.createUserProfile(userId);
    }
    
    return this.deepClone(this.userProfiles.get(userId));
  }

  async getPersonalizedRecommendations(userId, context = {}) {
    try {
      if (!this.userProfiles.has(userId)) {
        return this.getDefaultRecommendations();
      }
      
      const profile = this.userProfiles.get(userId);
      
      // 检查缓存
      const cacheKey = this.generateRecommendationCacheKey(userId, context);
      if (this.recommendationCache.has(cacheKey)) {
        return this.recommendationCache.get(cacheKey);
      }
      
      const recommendations = [];
      
      // 基于内容的推荐
      if (this.config.enableContentBasedFiltering) {
        const contentBasedRecs = await this.generateContentBasedRecommendations(profile, context);
        recommendations.push(...contentBasedRecs);
      }
      
      // 协同过滤推荐
      if (this.config.enableCollaborativeFiltering) {
        const collaborativeRecs = await this.generateCollaborativeRecommendations(userId, profile, context);
        recommendations.push(...collaborativeRecs);
      }
      
      // 混合推荐
      if (this.config.enableHybridFiltering) {
        const hybridRecs = await this.generateHybridRecommendations(userId, profile, recommendations, context);
        recommendations.splice(0, recommendations.length, ...hybridRecs);
      }
      
      // 后处理推荐
      const processedRecommendations = this.postProcessRecommendations(recommendations, profile, context);
      
      // 缓存推荐结果
      this.updateRecommendationCache(cacheKey, processedRecommendations);
      
      this.emit('recommendationsGenerated', { userId, recommendations: processedRecommendations, context });
      
      return processedRecommendations;
      
    } catch (error) {
      this.error('生成个性化推荐失败:', error);
      return this.getDefaultRecommendations();
    }
  }

  async generateContentBasedRecommendations(profile, context) {
    const recommendations = [];
    
    // 基于任务类型偏好推荐
    const taskTypePreferences = profile.preferences.taskTypes;
    const topTaskTypes = Object.entries(taskTypePreferences)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([type]) => type);
    
    for (const taskType of topTaskTypes) {
      recommendations.push({
        type: 'task',
        content: `基于您的偏好，推荐${taskType}类型的任务`,
        score: taskTypePreferences[taskType],
        reason: '基于您的历史偏好'
      });
    }
    
    // 基于工作时间推荐
    const currentHour = new Date().getHours();
    const peakHours = profile.behaviorPatterns.daily.peakHours;
    
    if (peakHours.includes(currentHour)) {
      recommendations.push({
        type: 'timing',
        content: '现在是您的高效时段，建议处理重要任务',
        score: 0.9,
        reason: '基于您的活跃时间模式'
      });
    }
    
    // 基于情感状态推荐
    if (profile.emotionalProfile.baseline !== 'neutral') {
      recommendations.push({
        type: 'emotion',
        content: `您当前的情绪状态适合${this.getEmotionSuitableActivity(profile.emotionalProfile.baseline)}`,
        score: 0.8,
        reason: '基于您的情感画像'
      });
    }
    
    return recommendations;
  }

  async generateCollaborativeRecommendations(userId, profile, context) {
    const recommendations = [];
    
    // 找到相似用户
    const similarUsers = await this.findSimilarUsers(userId, profile);
    
    for (const similarUser of similarUsers) {
      const similarUserProfile = this.userProfiles.get(similarUser.userId);
      if (!similarUserProfile) continue;
      
      // 基于相似用户的偏好推荐
      const similarUserPreferences = similarUserProfile.preferences;
      
      for (const [type, preferences] of Object.entries(similarUserPreferences)) {
        if (!profile.preferences[type]) continue;
        
        for (const [item, score] of Object.entries(preferences)) {
          if (!profile.preferences[type][item] || profile.preferences[type][item] < score * 0.5) {
            recommendations.push({
              type: 'collaborative',
              content: `与您相似的用户也喜欢${item}`,
              score: score * similarUser.similarity,
              reason: `基于与${similarUser.userId}的相似性`
            });
          }
        }
      }
    }
    
    return recommendations;
  }

  async findSimilarUsers(userId, profile) {
    const similarUsers = [];
    
    for (const [otherUserId, otherProfile] of this.userProfiles) {
      if (otherUserId === userId) continue;
      
      const similarity = this.calculateUserSimilarity(profile, otherProfile);
      
      if (similarity >= this.config.similarityThreshold) {
        similarUsers.push({
          userId: otherUserId,
          similarity: similarity,
          commonPreferences: this.findCommonPreferences(profile, otherProfile)
        });
      }
    }
    
    // 按相似度排序
    similarUsers.sort((a, b) => b.similarity - a.similarity);
    
    return similarUsers.slice(0, this.config.maxSimilarUsers);
  }

  calculateUserSimilarity(profile1, profile2) {
    let similarity = 0;
    let factors = 0;
    
    // 偏好相似度
    const preferenceSimilarity = this.calculatePreferenceSimilarity(profile1.preferences, profile2.preferences);
    similarity += preferenceSimilarity * 0.4;
    factors += 0.4;
    
    // 行为模式相似度
    const behaviorSimilarity = this.calculateBehaviorSimilarity(profile1.behaviorPatterns, profile2.behaviorPatterns);
    similarity += behaviorSimilarity * 0.3;
    factors += 0.3;
    
    // 情感画像相似度
    const emotionalSimilarity = this.calculateEmotionalSimilarity(profile1.emotionalProfile, profile2.emotionalProfile);
    similarity += emotionalSimilarity * 0.2;
    factors += 0.2;
    
    // 目标相似度
    const goalSimilarity = this.calculateGoalSimilarity(profile1.goals, profile2.goals);
    similarity += goalSimilarity * 0.1;
    factors += 0.1;
    
    return factors > 0 ? similarity / factors : 0;
  }

  calculatePreferenceSimilarity(preferences1, preferences2) {
    let totalSimilarity = 0;
    let commonTypes = 0;
    
    for (const [type, prefs1] of Object.entries(preferences1)) {
      if (preferences2[type]) {
        const typeSimilarity = this.calculatePreferenceTypeSimilarity(prefs1, preferences2[type]);
        totalSimilarity += typeSimilarity;
        commonTypes++;
      }
    }
    
    return commonTypes > 0 ? totalSimilarity / commonTypes : 0;
  }

  calculatePreferenceTypeSimilarity(prefs1, prefs2) {
    const allItems = new Set([...Object.keys(prefs1), ...Object.keys(prefs2)]);
    let similarity = 0;
    
    for (const item of allItems) {
      const score1 = prefs1[item] || 0;
      const score2 = prefs2[item] || 0;
      similarity += 1 - Math.abs(score1 - score2);
    }
    
    return allItems.size > 0 ? similarity / allItems.size : 0;
  }

  calculateBehaviorSimilarity(patterns1, patterns2) {
    // 简化的行为模式相似度计算
    const dailySimilarity = this.calculateDailyPatternSimilarity(patterns1.daily, patterns2.daily);
    const weeklySimilarity = this.calculateWeeklyPatternSimilarity(patterns1.weekly, patterns2.weekly);
    
    return (dailySimilarity + weeklySimilarity) / 2;
  }

  calculateDailyPatternSimilarity(daily1, daily2) {
    const peakHours1 = daily1.peakHours || [];
    const peakHours2 = daily2.peakHours || [];
    
    const commonHours = peakHours1.filter(h => peakHours2.includes(h));
    const totalHours = new Set([...peakHours1, ...peakHours2]).size;
    
    return totalHours > 0 ? commonHours.length / totalHours : 0;
  }

  calculateWeeklyPatternSimilarity(weekly1, weekly2) {
    if (weekly1.mostActiveDay === weekly2.mostActiveDay) return 1;
    if (weekly1.leastActiveDay === weekly2.leastActiveDay) return 0.8;
    return 0.5;
  }

  calculateEmotionalSimilarity(emotional1, emotional2) {
    if (emotional1.baseline === emotional2.baseline) return 0.8;
    return 0.4;
  }

  calculateGoalSimilarity(goals1, goals2) {
    const allGoals = new Set([...goals1.shortTerm, ...goals2.shortTerm]);
    const commonGoals = goals1.shortTerm.filter(g => goals2.shortTerm.includes(g));
    
    return allGoals.size > 0 ? commonGoals.length / allGoals.size : 0;
  }

  findCommonPreferences(profile1, profile2) {
    const common = {};
    
    for (const [type, prefs1] of Object.entries(profile1.preferences)) {
      if (profile2.preferences[type]) {
        const commonItems = Object.keys(prefs1).filter(item => 
          profile2.preferences[type][item] !== undefined
        );
        if (commonItems.length > 0) {
          common[type] = commonItems;
        }
      }
    }
    
    return common;
  }

  getEmotionSuitableActivity(emotion) {
    const activityMap = {
      'happy': '进行创造性工作或社交活动',
      'sad': '进行轻松的任务或休息',
      'anxious': '进行简单的组织性任务',
      'angry': '进行体力活动或整理任务',
      'calm': '进行需要专注的复杂任务'
    };
    
    return activityMap[emotion] || '进行一般性任务';
  }

  async generateHybridRecommendations(userId, profile, baseRecommendations, context) {
    // 混合多种推荐方法的结果
    const weightedRecommendations = [];
    
    const weights = this.hybridModel.weights;
    
    for (const recommendation of baseRecommendations) {
      let weightedScore = recommendation.score;
      
      // 应用权重
      switch (recommendation.type) {
        case 'collaborative':
          weightedScore *= weights.collaborative;
          break;
        case 'task':
        case 'timing':
        case 'emotion':
          weightedScore *= weights.contentBased;
          break;
        default:
          weightedScore *= weights.demographic;
      }
      
      weightedRecommendations.push({
        ...recommendation,
        weightedScore,
        originalScore: recommendation.score
      });
    }
    
    // 按加权分数排序
    weightedRecommendations.sort((a, b) => b.weightedScore - a.weightedScore);
    
    return weightedRecommendations.slice(0, 10); // 返回前10个推荐
  }

  postProcessRecommendations(recommendations, profile, context) {
    // 去重
    const uniqueRecommendations = this.deduplicateRecommendations(recommendations);
    
    // 基于隐私设置过滤
    const filteredRecommendations = this.filterByPrivacySettings(uniqueRecommendations, profile);
    
    // 添加解释
    const explainedRecommendations = this.addExplanations(filteredRecommendations, profile);
    
    return explainedRecommendations;
  }

  deduplicateRecommendations(recommendations) {
    const seen = new Set();
    return recommendations.filter(rec => {
      const key = `${rec.type}:${rec.content}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  filterByPrivacySettings(recommendations, profile) {
    if (!profile.privacySettings.personalizedRecommendations) {
      return recommendations.filter(rec => rec.type === 'general');
    }
    
    return recommendations;
  }

  addExplanations(recommendations, profile) {
    return recommendations.map(rec => ({
      ...rec,
      explanation: this.generateExplanation(rec, profile),
      confidence: this.calculateRecommendationConfidence(rec, profile)
    }));
  }

  generateExplanation(recommendation, profile) {
    const explanations = {
      'collaborative': '基于与其他相似用户的比较',
      'task': '基于您的任务偏好历史',
      'timing': '基于您的活跃时间模式',
      'emotion': '基于您的情感状态分析',
      'general': '基于一般用户行为'
    };
    
    return explanations[recommendation.type] || '基于您的使用模式';
  }

  calculateRecommendationConfidence(recommendation, profile) {
    let confidence = recommendation.score || 0.5;
    
    // 基于用户画像完整性调整置信度
    const profileCompleteness = this.calculateProfileCompleteness(profile);
    confidence *= profileCompleteness;
    
    // 基于历史准确性调整
    const historicalAccuracy = this.getHistoricalAccuracy(recommendation.type);
    confidence = confidence * 0.7 + historicalAccuracy * 0.3;
    
    return Math.min(1, confidence);
  }

  calculateProfileCompleteness(profile) {
    const requiredFields = [
      'preferences.taskTypes',
      'behaviorPatterns.daily.peakHours',
      'emotionalProfile.baseline',
      'performanceMetrics.taskCompletionRate'
    ];
    
    let completedFields = 0;
    
    for (const field of requiredFields) {
      const value = this.getNestedValue(profile, field);
      if (value && (Array.isArray(value) ? value.length > 0 : true)) {
        completedFields++;
      }
    }
    
    return completedFields / requiredFields.length;
  }

  getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => current && current[key], obj);
  }

  getHistoricalAccuracy(recommendationType) {
    // 简化的历史准确性计算
    const accuracyMap = {
      'collaborative': 0.75,
      'task': 0.85,
      'timing': 0.80,
      'emotion': 0.70,
      'general': 0.65
    };
    
    return accuracyMap[recommendationType] || 0.7;
  }

  getDefaultRecommendations() {
    return [
      {
        type: 'general',
        content: '开始记录您的日常活动以获取个性化推荐',
        score: 0.5,
        reason: '默认推荐',
        explanation: '需要更多数据来提供个性化推荐',
        confidence: 0.3
      }
    ];
  }

  generateRecommendationCacheKey(userId, context) {
    const contextStr = JSON.stringify(context);
    return `${userId}:${this.hash(contextStr)}:${Date.now()}`;
  }

  updateRecommendationCache(key, recommendations) {
    if (this.recommendationCache.size >= this.config.recommendationCacheSize) {
      const firstKey = this.recommendationCache.keys().next().value;
      this.recommendationCache.delete(firstKey);
    }
    
    this.recommendationCache.set(key, {
      recommendations,
      timestamp: Date.now(),
      expires: Date.now() + 3600000 // 1小时过期
    });
  }

  async initializeUserRecommendationModel(userId) {
    if (this.config.enableCollaborativeFiltering) {
      this.collaborativeModel.userItemMatrix.set(userId, new Map());
    }
    
    if (this.config.enableContentBasedFiltering) {
      this.contentBasedModel.userProfiles.set(userId, new Map());
    }
  }

  async updateUserRecommendationModel(userId, interactionData) {
    if (this.config.enableCollaborativeFiltering) {
      await this.updateCollaborativeModel(userId, interactionData);
    }
    
    if (this.config.enableContentBasedFiltering) {
      await this.updateContentBasedModel(userId, interactionData);
    }
  }

  async updateCollaborativeModel(userId, interactionData) {
    const { type, content, rating } = interactionData;
    
    if (!this.collaborativeModel.userItemMatrix.has(userId)) {
      this.collaborativeModel.userItemMatrix.set(userId, new Map());
    }
    
    const userInteractions = this.collaborativeModel.userItemMatrix.get(userId);
    const itemKey = `${type}:${content}`;
    
    userInteractions.set(itemKey, {
      rating: rating || 1,
      timestamp: Date.now(),
      count: (userInteractions.get(itemKey)?.count || 0) + 1
    });
  }

  async updateContentBasedModel(userId, interactionData) {
    // 更新基于内容的模型
    const profile = this.userProfiles.get(userId);
    if (!profile) return;
    
    // 提取特征
    const features = this.extractItemFeatures(interactionData);
    
    if (!this.contentBasedModel.userProfiles.has(userId)) {
      this.contentBasedModel.userProfiles.set(userId, new Map());
    }
    
    const userFeatureProfile = this.contentBasedModel.userProfiles.get(userId);
    
    for (const [feature, weight] of Object.entries(features)) {
      if (!userFeatureProfile.has(feature)) {
        userFeatureProfile.set(feature, 0);
      }
      
      const currentWeight = userFeatureProfile.get(feature);
      userFeatureProfile.set(feature, currentWeight + weight * this.config.preferenceLearningRate);
    }
  }

  extractItemFeatures(interactionData) {
    // 简化的特征提取
    const features = {};
    
    if (interactionData.type) {
      features[`type_${interactionData.type}`] = 1;
    }
    
    if (interactionData.content) {
      features[`content_${interactionData.content}`] = 1;
    }
    
    if (interactionData.rating) {
      features.rating = interactionData.rating / 5;
    }
    
    return features;
  }

  async performCollaborativeLearning(userId, interactionData) {
    // 更新用户相似度
    await this.updateUserSimilarities(userId);
  }

  async updateUserSimilarities(userId) {
    const profile = this.userProfiles.get(userId);
    if (!profile) return;
    
    for (const [otherUserId, otherProfile] of this.userProfiles) {
      if (otherUserId === userId) continue;
      
      const similarity = this.calculateUserSimilarity(profile, otherProfile);
      
      if (!this.collaborativeModel.userSimilarities.has(userId)) {
        this.collaborativeModel.userSimilarities.set(userId, new Map());
      }
      
      this.collaborativeModel.userSimilarities.get(userId).set(otherUserId, similarity);
    }
  }

  detectSignificantChanges(oldProfile, newProfile) {
    const changes = [];
    
    // 检测偏好变化
    for (const [type, oldPrefs] of Object.entries(oldProfile.preferences)) {
      const newPrefs = newProfile.preferences[type];
      if (newPrefs) {
        for (const [item, oldScore] of Object.entries(oldPrefs)) {
          const newScore = newPrefs[item];
          if (newScore && Math.abs(newScore - oldScore) > 0.3) {
            changes.push({
              type: 'preference',
              item,
              oldValue: oldScore,
              newValue: newScore
            });
          }
        }
      }
    }
    
    // 检测行为模式变化
    if (oldProfile.behaviorPatterns.daily.peakHours.join(',') !== newProfile.behaviorPatterns.daily.peakHours.join(',')) {
      changes.push({
        type: 'behavior_pattern',
        field: 'peakHours',
        oldValue: oldProfile.behaviorPatterns.daily.peakHours,
        newValue: newProfile.behaviorPatterns.daily.peakHours
      });
    }
    
    return changes;
  }

  startPeriodicUpdates() {
    setInterval(() => {
      this.performPeriodicUpdates();
    }, this.config.profileUpdateInterval);
  }

  async performPeriodicUpdates() {
    try {
      this.log('执行定期更新...');
      
      for (const [userId, profile] of this.userProfiles) {
        // 应用时间衰减
        this.applyTimeDecay(profile);
        
        // 更新长期趋势
        await this.updateLongTermTrends(profile);
        
        // 清理过期数据
        this.cleanupExpiredData(profile);
      }
      
      // 清理过期缓存
      this.cleanupExpiredCaches();
      
      this.emit('periodicUpdateCompleted');
      
    } catch (error) {
      this.error('定期更新失败:', error);
    }
  }

  applyTimeDecay(profile) {
    // 应用时间衰减到各种偏好和模式
    for (const preferences of Object.values(profile.preferences)) {
      this.applyPreferenceDecay(preferences);
    }
    
    // 衰减性能指标
    profile.performanceMetrics.consistencyScore *= this.config.profileDecayRate;
  }

  async updateLongTermTrends(profile) {
    // 更新长期趋势分析
    const now = Date.now();
    const monthAgo = now - 30 * 24 * 60 * 60 * 1000;
    
    // 分析过去一个月的行为趋势
    const monthlyTrends = this.analyzeMonthlyTrends(profile, monthAgo, now);
    
    profile.behaviorPatterns.monthly.activityTrend = monthlyTrends.activityTrend;
    profile.behaviorPatterns.monthly.seasonalPreferences = monthlyTrends.seasonalPreferences;
  }

  analyzeMonthlyTrends(profile, startTime, endTime) {
    // 简化的月度趋势分析
    return {
      activityTrend: 'stable', // 可以是 'increasing', 'decreasing', 'stable'
      seasonalPreferences: profile.behaviorPatterns.monthly.seasonalPreferences || {}
    };
  }

  cleanupExpiredData(profile) {
    // 清理过期的临时数据
    const now = Date.now();
    const expirationTime = 7 * 24 * 60 * 60 * 1000; // 7天
    
    // 清理过期的情感记录
    if (profile.emotionalProfile.recentEmotions) {
      profile.emotionalProfile.recentEmotions = profile.emotionalProfile.recentEmotions.filter(
        emotion => now - emotion.timestamp < expirationTime
      );
    }
  }

  cleanupExpiredCaches() {
    const now = Date.now();
    const expirationTime = 2 * 60 * 60 * 1000; // 2小时
    
    for (const [key, cached] of this.recommendationCache.entries()) {
      if (now - cached.timestamp > expirationTime) {
        this.recommendationCache.delete(key);
      }
    }
  }

  deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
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
    console.log(`[UserProfiler]`, ...args);
  }

  error(...args) {
    console.error(`[UserProfiler]`, ...args);
  }

  getStats() {
    return {
      totalUsers: this.userProfiles.size,
      recommendationCacheSize: this.recommendationCache.size,
      avgProfileCompleteness: this.calculateAverageProfileCompleteness(),
      activeModels: {
        collaborative: this.config.enableCollaborativeFiltering,
        contentBased: this.config.enableContentBasedFiltering,
        hybrid: this.config.enableHybridFiltering
      }
    };
  }

  calculateAverageProfileCompleteness() {
    if (this.userProfiles.size === 0) return 0;
    
    let totalCompleteness = 0;
    for (const profile of this.userProfiles.values()) {
      totalCompleteness += this.calculateProfileCompleteness(profile);
    }
    
    return totalCompleteness / this.userProfiles.size;
  }

  destroy() {
    // 保存用户画像
    const profiles = Object.fromEntries(this.userProfiles);
    setLocalStorageItem('user_profiler_profiles', profiles);
    
    this.userProfiles.clear();
    this.preferenceModels.clear();
    this.recommendationCache.clear();
    this.similarityMatrix.clear();
    this.removeAllListeners();
    
    this.log('用户画像系统已销毁');
  }
}