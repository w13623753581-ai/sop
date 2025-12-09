import { EventEmitter } from '../utils/EventEmitter.js';
import { ReminderPrioritizer } from './ReminderPrioritizer.js';
import { ContextAnalyzer } from './ContextAnalyzer.js';
import { FortunePredictor } from './FortunePredictor.js';
import { WeatherService } from '../services/WeatherService.js';
import { HealthTracker } from '../services/HealthTracker.js';
import { BehaviorPredictionModel } from '../ml/BehaviorPredictionModel.js';

/**
 * 多维度智能提醒引擎
 * 支持时间管理、健康提醒、社交情感、环境变化、运势预测等多种提醒类型
 */
export class IntelligentReminderEngine extends EventEmitter {
  constructor() {
    super();
    this.reminders = new Map();
    this.activeReminders = new Set();
    this.reminderHistory = [];
    this.userContext = new Map();
    this.scheduledJobs = new Map();
    
    // 初始化子系统
    this.prioritizer = new ReminderPrioritizer();
    this.contextAnalyzer = new ContextAnalyzer();
    this.fortunePredictor = new FortunePredictor();
    this.weatherService = new WeatherService();
    this.healthTracker = new HealthTracker();
    this.behaviorModel = null;
    
    this.config = {
      maxReminders: 100,
      cleanupInterval: 3600000, // 1小时清理一次
      contextUpdateInterval: 300000, // 5分钟更新上下文
      fortuneUpdateHour: 6, // 早上6点更新运势
      healthCheckInterval: 1800000, // 30分钟健康检查
      weatherUpdateInterval: 1800000, // 30分钟天气更新
      reminderTypes: {
        TIME_MANAGEMENT: 'time_management',
        HEALTH_WELLNESS: 'health_wellness',
        SOCIAL_EMOTIONAL: 'social_emotional',
        ENVIRONMENTAL: 'environmental',
        FORTUNE_PREDICTION: 'fortune_prediction',
        INTELLIGENT: 'intelligent'
      }
    };
    
    this.isRunning = false;
  }

  async initialize() {
    if (this.isRunning) return;
    
    try {
      // 初始化子系统
      await this.prioritizer.initialize();
      await this.contextAnalyzer.initialize();
      await this.fortunePredictor.initialize();
      await this.weatherService.initialize();
      await this.healthTracker.initialize();
      this.behaviorModel = new BehaviorPredictionModel();
      await this.behaviorModel.initialize();
      
      // 加载历史数据
      await this.loadReminderHistory();
      await this.loadUserContext();
      
      // 启动定时任务
      this.startCleanupTimer();
      this.startContextUpdater();
      this.startHealthChecker();
      this.startWeatherUpdater();
      this.startFortuneUpdater();
      this.startBehaviorRecommendationsUpdater();
      
      this.isRunning = true;
      this.emit('engine:initialized');
      
      console.log('智能提醒引擎初始化完成');
    } catch (error) {
      console.error('智能提醒引擎初始化失败:', error);
      throw error;
    }
  }

  startBehaviorRecommendationsUpdater() {
    // 每小时根据行为模型生成智能提醒
    const interval = 60 * 60 * 1000;
    const jobId = setInterval(async () => {
      try {
        if (!this.behaviorModel) return;
        const recs = await this.behaviorModel.getPersonalizedRecommendations('local-user');
        for (const rec of recs.slice(0, 5)) {
          await this.createReminder({
            id: `behavior_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            type: this.config.reminderTypes.INTELLIGENT,
            title: '行为智能推荐',
            description: rec.content,
            priority: 'medium',
            triggerConditions: { intelligent: true },
            context: { source: 'behavior_model', recommendation: rec },
            metadata: { recommendationType: rec.type }
          });
        }
      } catch (e) {
        console.warn('行为推荐更新失败:', e);
      }
    }, interval);
    this.scheduledJobs.set('behavior_recommendations', jobId);
  }

  /**
   * 创建智能提醒
   */
  async createReminder(reminderConfig) {
    const {
      id,
      type,
      title,
      description,
      triggerConditions = {},
      priority = 'medium',
      context = {},
      actions = [],
      recurrence = null,
      metadata = {}
    } = reminderConfig;

    if (this.reminders.size >= this.config.maxReminders) {
      throw new Error('已达到最大提醒数量限制');
    }

    const reminder = {
      id,
      type,
      title,
      description,
      triggerConditions,
      priority,
      context,
      actions,
      recurrence,
      metadata,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      lastTriggered: null,
      triggerCount: 0,
      isActive: true,
      isSnoozed: false,
      snoozeUntil: null,
      effectiveness: 0,
      userFeedback: []
    };

    // 分析提醒上下文
    reminder.analyzedContext = await this.contextAnalyzer.analyze(reminder);
    
    // 计算初始优先级
    reminder.calculatedPriority = await this.prioritizer.calculatePriority(reminder);
    
    // 设置触发器
    await this.setupReminderTriggers(reminder);
    
    this.reminders.set(id, reminder);
    
    this.emit('reminder:created', reminder);
    
    return reminder;
  }

  /**
   * 创建多维度提醒
   */
  async createMultiDimensionalReminder(config) {
    const {
      dimensions = [],
      baseConfig
    } = config;

    const createdReminders = [];

    for (const dimension of dimensions) {
      const dimensionReminder = await this.createDimensionReminder(baseConfig, dimension);
      createdReminders.push(dimensionReminder);
    }

    // 创建主提醒来协调各个维度
    const masterReminder = await this.createMasterReminder(baseConfig, createdReminders);
    
    return {
      master: masterReminder,
      dimensions: createdReminders
    };
  }

  /**
   * 创建特定维度的提醒
   */
  async createDimensionReminder(baseConfig, dimension) {
    const dimensionConfig = {
      ...baseConfig,
      id: `${baseConfig.id}_${dimension.type}`,
      type: dimension.type,
      title: `${baseConfig.title} - ${dimension.name}`,
      description: dimension.description || baseConfig.description,
      triggerConditions: {
        ...baseConfig.triggerConditions,
        ...dimension.triggerConditions
      },
      context: {
        ...baseConfig.context,
        dimension: dimension.type,
        dimensionConfig: dimension
      },
      metadata: {
        ...baseConfig.metadata,
        dimension: dimension.type,
        isDimensionReminder: true,
        parentId: baseConfig.id
      }
    };

    return await this.createReminder(dimensionConfig);
  }

  /**
   * 创建时间管理提醒
   */
  async createTimeManagementReminder(config) {
    const timeConfig = {
      ...config,
      type: this.config.reminderTypes.TIME_MANAGEMENT,
      triggerConditions: {
        ...config.triggerConditions,
        timeBased: true,
        pomodoro: config.pomodoro || false,
        deadline: config.deadline || null,
        schedule: config.schedule || null
      },
      context: {
        ...config.context,
        timeContext: await this.getTimeContext()
      }
    };

    return await this.createReminder(timeConfig);
  }

  /**
   * 创建健康提醒
   */
  async createHealthReminder(config) {
    const healthData = await this.healthTracker.getCurrentHealthData();
    
    const healthConfig = {
      ...config,
      type: this.config.reminderTypes.HEALTH_WELLNESS,
      triggerConditions: {
        ...config.triggerConditions,
        healthBased: true,
        healthMetrics: config.healthMetrics || {},
        thresholds: config.thresholds || {}
      },
      context: {
        ...config.context,
        healthData,
        healthRecommendations: await this.healthTracker.getRecommendations()
      }
    };

    return await this.createReminder(healthConfig);
  }

  /**
   * 创建社交情感提醒
   */
  async createSocialEmotionalReminder(config) {
    const socialConfig = {
      ...config,
      type: this.config.reminderTypes.SOCIAL_EMOTIONAL,
      triggerConditions: {
        ...config.triggerConditions,
        emotionBased: true,
        socialEvents: config.socialEvents || [],
        relationshipStatus: config.relationshipStatus || null,
        importantDates: config.importantDates || []
      },
      context: {
        ...config.context,
        emotionalState: await this.getEmotionalState(),
        socialContext: await this.getSocialContext()
      }
    };

    return await this.createReminder(socialConfig);
  }

  /**
   * 创建环境提醒
   */
  async createEnvironmentalReminder(config) {
    const weatherData = await this.weatherService.getCurrentWeather();
    const seasonalData = await this.getSeasonalData();

    const envConfig = {
      ...config,
      type: this.config.reminderTypes.ENVIRONMENTAL,
      triggerConditions: {
        ...config.triggerConditions,
        environmentBased: true,
        weatherConditions: config.weatherConditions || [],
        seasonalTriggers: config.seasonalTriggers || []
      },
      context: {
        ...config.context,
        weatherData,
        seasonalData,
        location: await this.getLocation()
      }
    };

    return await this.createReminder(envConfig);
  }

  /**
   * 创建运势预测提醒
   */
  async createFortuneReminder(config) {
    const fortuneData = await this.fortunePredictor.getDailyFortune();
    
    const fortuneConfig = {
      ...config,
      type: this.config.reminderTypes.FORTUNE_PREDICTION,
      triggerConditions: {
        ...config.triggerConditions,
        fortuneBased: true,
        dailyUpdate: true,
        updateHour: this.config.fortuneUpdateHour
      },
      context: {
        ...config.context,
        fortuneData,
        astrologicalData: await this.getAstrologicalData(),
        dataAnalysisInsights: await this.getDataAnalysisInsights()
      }
    };

    return await this.createReminder(fortuneConfig);
  }

  /**
   * 创建智能提醒
   */
  async createIntelligentReminder(config) {
    const intelligentConfig = {
      ...config,
      type: this.config.reminderTypes.INTELLIGENT,
      triggerConditions: {
        ...config.triggerConditions,
        intelligent: true,
        mlBased: true,
        patternRecognition: true,
        adaptive: true
      },
      context: {
        ...config.context,
        userBehaviorPatterns: await this.getUserBehaviorPatterns(),
        historicalData: await this.getHistoricalData(),
        predictionModel: await this.getPredictionModel()
      }
    };

    return await this.createReminder(intelligentConfig);
  }

  /**
   * 处理提醒触发
   */
  async handleReminderTrigger(reminderId, triggerContext = {}) {
    const reminder = this.reminders.get(reminderId);
    if (!reminder || !reminder.isActive || reminder.isSnoozed) {
      return;
    }

    try {
      // 检查是否应该触发提醒
      const shouldTrigger = await this.shouldTriggerReminder(reminder, triggerContext);
      if (!shouldTrigger) {
        return;
      }

      // 更新提醒状态
      reminder.lastTriggered = Date.now();
      reminder.triggerCount++;
      reminder.updatedAt = Date.now();

      // 重新分析上下文和优先级
      reminder.analyzedContext = await this.contextAnalyzer.analyze(reminder, triggerContext);
      reminder.calculatedPriority = await this.prioritizer.recalculatePriority(reminder, triggerContext);

      // 生成个性化内容
      const personalizedContent = await this.generatePersonalizedContent(reminder, triggerContext);

      // 执行提醒动作
      await this.executeReminderActions(reminder, personalizedContent, triggerContext);

      // 添加到活跃提醒集合
      this.activeReminders.add(reminderId);

      // 记录历史
      this.recordReminderHistory(reminder, triggerContext);

      this.emit('reminder:triggered', {
        reminder,
        triggerContext,
        personalizedContent
      });

      return {
        reminder,
        personalizedContent,
        triggerContext
      };
    } catch (error) {
      console.error(`处理提醒触发失败: ${reminderId}`, error);
      this.emit('reminder:trigger_error', { reminderId, error });
      throw error;
    }
  }

  /**
   * 智能提醒优先级排序
   */
  async prioritizeReminders(userContext = {}) {
    const activeReminders = Array.from(this.activeReminders)
      .map(id => this.reminders.get(id))
      .filter(reminder => reminder && reminder.isActive);

    const prioritizedReminders = await this.prioritizer.prioritizeReminders(
      activeReminders,
      userContext
    );

    return prioritizedReminders;
  }

  /**
   * 智能推迟提醒
   */
  async smartSnoozeReminder(reminderId, snoozeConfig = {}) {
    const reminder = this.reminders.get(reminderId);
    if (!reminder) return;

    const {
      duration = 300000, // 默认5分钟
      reason = 'user_request',
      adaptive = true
    } = snoozeConfig;

    let actualDuration = duration;

    if (adaptive) {
      // 智能计算推迟时间
      actualDuration = await this.calculateSmartSnoozeDuration(reminder, duration, reason);
    }

    reminder.isSnoozed = true;
    reminder.snoozeUntil = Date.now() + actualDuration;

    // 设置推迟结束定时器
    this.scheduleSnoozeEnd(reminderId, actualDuration);

    this.emit('reminder:snoozed', {
      reminder,
      duration: actualDuration,
      reason
    });

    return actualDuration;
  }

  /**
   * 批量提醒管理
   */
  async manageReminderBatch(action, reminderIds = [], options = {}) {
    const results = [];

    for (const reminderId of reminderIds) {
      try {
        let result;
        
        switch (action) {
          case 'activate':
            result = await this.activateReminder(reminderId);
            break;
          case 'deactivate':
            result = await this.deactivateReminder(reminderId);
            break;
          case 'delete':
            result = await this.deleteReminder(reminderId);
            break;
          case 'snooze':
            result = await this.smartSnoozeReminder(reminderId, options);
            break;
          case 'prioritize':
            result = await this.prioritizeReminders({ reminderIds });
            break;
          default:
            throw new Error(`不支持的操作: ${action}`);
        }

        results.push({ reminderId, success: true, result });
      } catch (error) {
        results.push({ reminderId, success: false, error: error.message });
      }
    }

    return results;
  }

  /**
   * 设置提醒触发器
   */
  async setupReminderTriggers(reminder) {
    const { triggerConditions } = reminder;

    // 时间触发器
    if (triggerConditions.timeBased) {
      await this.setupTimeTrigger(reminder);
    }

    // 健康数据触发器
    if (triggerConditions.healthBased) {
      await this.setupHealthTrigger(reminder);
    }

    // 情绪触发器
    if (triggerConditions.emotionBased) {
      await this.setupEmotionTrigger(reminder);
    }

    // 环境触发器
    if (triggerConditions.environmentBased) {
      await this.setupEnvironmentTrigger(reminder);
    }

    // 运势触发器
    if (triggerConditions.fortuneBased) {
      await this.setupFortuneTrigger(reminder);
    }

    // 智能触发器
    if (triggerConditions.intelligent) {
      await this.setupIntelligentTrigger(reminder);
    }
  }

  /**
   * 是否应该触发提醒
   */
  async shouldTriggerReminder(reminder, triggerContext) {
    const { triggerConditions } = reminder;

    // 检查基础条件
    if (reminder.isSnoozed && reminder.snoozeUntil > Date.now()) {
      return false;
    }

    // 检查时间条件
    if (triggerConditions.timeBased && !await this.checkTimeConditions(reminder, triggerContext)) {
      return false;
    }

    // 检查健康条件
    if (triggerConditions.healthBased && !await this.checkHealthConditions(reminder, triggerContext)) {
      return false;
    }

    // 检查情绪条件
    if (triggerConditions.emotionBased && !await this.checkEmotionConditions(reminder, triggerContext)) {
      return false;
    }

    // 检查环境条件
    if (triggerConditions.environmentBased && !await this.checkEnvironmentConditions(reminder, triggerContext)) {
      return false;
    }

    // 检查运势条件
    if (triggerConditions.fortuneBased && !await this.checkFortuneConditions(reminder, triggerContext)) {
      return false;
    }

    // 检查智能条件
    if (triggerConditions.intelligent && !await this.checkIntelligentConditions(reminder, triggerContext)) {
      return false;
    }

    return true;
  }

  /**
   * 生成个性化内容
   */
  async generatePersonalizedContent(reminder, triggerContext) {
    const userProfile = await this.getUserProfile();
    const currentContext = await this.getCurrentContext();

    let personalizedContent = {
      title: reminder.title,
      description: reminder.description,
      actions: reminder.actions
    };

    // 根据用户偏好个性化
    if (userProfile.preferences) {
      personalizedContent = await this.personalizeByPreferences(
        personalizedContent,
        userProfile.preferences,
        currentContext
      );
    }

    // 根据当前上下文个性化
    personalizedContent = await this.personalizeByContext(
      personalizedContent,
      currentContext,
      reminder.context
    );

    // 根据提醒类型个性化
    personalizedContent = await this.personalizeByType(
      personalizedContent,
      reminder.type,
      reminder.context
    );

    return personalizedContent;
  }

  /**
   * 执行提醒动作
   */
  async executeReminderActions(reminder, personalizedContent, triggerContext) {
    const { actions } = reminder;

    for (const action of actions) {
      try {
        await this.executeAction(action, personalizedContent, triggerContext);
      } catch (error) {
        console.error(`执行提醒动作失败: ${action.type}`, error);
        this.emit('reminder:action_error', { reminder, action, error });
      }
    }
  }

  /**
   * 获取提醒统计
   */
  async getReminderStats(timeRange = 'week') {
    const now = Date.now();
    const timeRanges = {
      day: 24 * 60 * 60 * 1000,
      week: 7 * 24 * 60 * 60 * 1000,
      month: 30 * 24 * 60 * 60 * 1000,
      year: 365 * 24 * 60 * 60 * 1000
    };

    const range = timeRanges[timeRange] || timeRanges.week;
    const startTime = now - range;

    const relevantHistory = this.reminderHistory.filter(
      entry => entry.timestamp >= startTime
    );

    const stats = {
      totalReminders: this.reminders.size,
      activeReminders: this.activeReminders.size,
      totalTriggers: relevantHistory.length,
      effectiveness: this.calculateOverallEffectiveness(relevantHistory),
      byType: this.calculateStatsByType(relevantHistory),
      byPriority: this.calculateStatsByPriority(relevantHistory),
      peakHours: this.calculatePeakHours(relevantHistory),
      userEngagement: this.calculateUserEngagement(relevantHistory)
    };

    return stats;
  }

  /**
   * 启动定时任务
   */
  startCleanupTimer() {
    setInterval(() => {
      this.cleanupExpiredReminders();
    }, this.config.cleanupInterval);
  }

  startContextUpdater() {
    setInterval(() => {
      this.updateUserContext();
    }, this.config.contextUpdateInterval);
  }

  startHealthChecker() {
    setInterval(() => {
      this.checkHealthReminders();
    }, this.config.healthCheckInterval);
  }

  startWeatherUpdater() {
    setInterval(() => {
      this.updateWeatherReminders();
    }, this.config.weatherUpdateInterval);
  }

  startFortuneUpdater() {
    // 每天早上6点更新运势
    const updateFortune = () => {
      const now = new Date();
      if (now.getHours() === this.config.fortuneUpdateHour) {
        this.updateFortuneReminders();
      }
    };

    setInterval(updateFortune, 60 * 60 * 1000); // 每小时检查一次
  }

  /**
   * 工具方法
   */
  async createMasterReminder(baseConfig, dimensionReminders) {
    const masterConfig = {
      ...baseConfig,
      id: `${baseConfig.id}_master`,
      title: `${baseConfig.title} (主控)`,
      description: '协调多个维度的智能提醒',
      type: this.config.reminderTypes.INTELLIGENT,
      context: {
        ...baseConfig.context,
        dimensionReminders: dimensionReminders.map(r => r.id),
        isMasterReminder: true
      },
      metadata: {
        ...baseConfig.metadata,
        isMasterReminder: true,
        childReminders: dimensionReminders.map(r => r.id)
      }
    };

    return await this.createReminder(masterConfig);
  }

  async calculateSmartSnoozeDuration(reminder, baseDuration, reason) {
    // 基于提醒类型、用户行为、当前上下文智能计算推迟时间
    let multiplier = 1;

    // 根据历史数据调整
    const similarReminders = this.reminderHistory.filter(entry => 
      entry.reminderId === reminder.id && 
      entry.action === 'snooze'
    );

    if (similarReminders.length > 0) {
      const avgSnoozeDuration = similarReminders.reduce((sum, entry) => 
        sum + entry.duration, 0) / similarReminders.length;
      multiplier = baseDuration / avgSnoozeDuration;
    }

    // 根据当前上下文调整
    const currentContext = await this.getCurrentContext();
    if (currentContext.busyLevel === 'high') {
      multiplier *= 1.5;
    } else if (currentContext.busyLevel === 'low') {
      multiplier *= 0.8;
    }

    return Math.min(baseDuration * multiplier, baseDuration * 3); // 最多3倍基础时间
  }

  scheduleSnoozeEnd(reminderId, duration) {
    setTimeout(() => {
      const reminder = this.reminders.get(reminderId);
      if (reminder && reminder.isSnoozed) {
        reminder.isSnoozed = false;
        reminder.snoozeUntil = null;
        this.emit('reminder:unsnoozed', reminder);
      }
    }, duration);
  }

  async setupTimeTrigger(reminder) {
    const { triggerConditions } = reminder;
    
    if (triggerConditions.pomodoro) {
      // 设置番茄工作法提醒
      this.setupPomodoroTrigger(reminder);
    }
    
    if (triggerConditions.deadline) {
      // 设置截止日期提醒
      this.setupDeadlineTrigger(reminder);
    }
    
    if (triggerConditions.schedule) {
      // 设置定时提醒
      this.setupScheduleTrigger(reminder);
    }
  }

  async setupHealthTrigger(reminder) {
    // 监听健康数据变化
    this.healthTracker.on('health:data_changed', async (data) => {
      await this.handleReminderTrigger(reminder.id, { healthData: data });
    });
  }

  async setupEmotionTrigger(reminder) {
    // 监听情绪变化
    this.contextAnalyzer.on('emotion:changed', async (emotionData) => {
      await this.handleReminderTrigger(reminder.id, { emotionData });
    });
  }

  async setupEnvironmentTrigger(reminder) {
    // 监听环境变化
    this.weatherService.on('weather:changed', async (weatherData) => {
      await this.handleReminderTrigger(reminder.id, { weatherData });
    });
  }

  async setupFortuneTrigger(reminder) {
    // 监听运势更新
    this.fortunePredictor.on('fortune:updated', async (fortuneData) => {
      await this.handleReminderTrigger(reminder.id, { fortuneData });
    });
  }

  async setupIntelligentTrigger(reminder) {
    // 设置智能模式识别触发器
    this.contextAnalyzer.on('pattern:detected', async (patternData) => {
      await this.handleReminderTrigger(reminder.id, { patternData });
    });
  }

  async checkTimeConditions(reminder, triggerContext) {
    const { triggerConditions } = reminder;
    const now = new Date();

    if (triggerConditions.pomodoro) {
      return this.checkPomodoroConditions(reminder, triggerContext);
    }

    if (triggerConditions.deadline) {
      const timeUntilDeadline = new Date(triggerConditions.deadline) - now;
      return timeUntilDeadline <= 24 * 60 * 60 * 1000; // 24小时内
    }

    if (triggerConditions.schedule) {
      return this.checkScheduleConditions(triggerConditions.schedule, now);
    }

    return true;
  }

  async checkHealthConditions(reminder, triggerContext) {
    const { triggerConditions } = reminder;
    const currentHealth = triggerContext.healthData || await this.healthTracker.getCurrentHealthData();

    for (const [metric, threshold] of Object.entries(triggerConditions.thresholds)) {
      if (currentHealth[metric] && currentHealth[metric] > threshold) {
        return true;
      }
    }

    return false;
  }

  async checkEmotionConditions(reminder, triggerContext) {
    const { triggerConditions } = reminder;
    const currentEmotion = triggerContext.emotionData || await this.getEmotionalState();

    if (triggerConditions.emotionStates && triggerConditions.emotionStates.includes(currentEmotion.state)) {
      return true;
    }

    return false;
  }

  async checkEnvironmentConditions(reminder, triggerContext) {
    const { triggerConditions } = reminder;
    const currentWeather = triggerContext.weatherData || await this.weatherService.getCurrentWeather();

    if (triggerConditions.weatherConditions) {
      for (const condition of triggerConditions.weatherConditions) {
        if (this.checkWeatherCondition(currentWeather, condition)) {
          return true;
        }
      }
    }

    return false;
  }

  async checkFortuneConditions(reminder, triggerContext) {
    const { triggerConditions } = reminder;
    const currentFortune = triggerContext.fortuneData || await this.fortunePredictor.getDailyFortune();

    if (triggerConditions.fortuneThreshold) {
      return currentFortune.score >= triggerConditions.fortuneThreshold;
    }

    return true;
  }

  async checkIntelligentConditions(reminder, triggerContext) {
    const { triggerConditions } = reminder;
    const detectedPattern = triggerContext.patternData;

    if (detectedPattern && triggerConditions.patternTypes) {
      return triggerConditions.patternTypes.includes(detectedPattern.type);
    }

    return false;
  }

  async personalizeByPreferences(content, preferences, context) {
    // 根据用户偏好个性化内容
    if (preferences.reminderStyle === 'brief') {
      content.description = this.makeBrief(content.description);
    } else if (preferences.reminderStyle === 'detailed') {
      content.description = this.makeDetailed(content.description, context);
    }

    if (preferences.reminderTone) {
      content.title = this.adjustTone(content.title, preferences.reminderTone);
    }

    return content;
  }

  async personalizeByContext(content, currentContext, reminderContext) {
    // 根据当前上下文个性化内容
    if (currentContext.busyLevel === 'high') {
      content.description = this.addBusyContext(content.description);
    }

    if (currentContext.location) {
      content.description = this.addLocationContext(content.description, currentContext.location);
    }

    return content;
  }

  async personalizeByType(content, type, context) {
    // 根据提醒类型个性化内容
    switch (type) {
      case this.config.reminderTypes.HEALTH_WELLNESS:
        content = this.personalizeHealthContent(content, context);
        break;
      case this.config.reminderTypes.SOCIAL_EMOTIONAL:
        content = this.personalizeSocialContent(content, context);
        break;
      case this.config.reminderTypes.FORTUNE_PREDICTION:
        content = this.personalizeFortuneContent(content, context);
        break;
    }

    return content;
  }

  async executeAction(action, content, context) {
    switch (action.type) {
      case 'notification':
        await this.sendNotification(action.config, content, context);
        break;
      case 'sound':
        await this.playSound(action.config, context);
        break;
      case 'vibration':
        await this.vibrate(action.config, context);
        break;
      case 'popup':
        await this.showPopup(action.config, content, context);
        break;
      case 'email':
        await this.sendEmail(action.config, content, context);
        break;
      case 'sms':
        await this.sendSMS(action.config, content, context);
        break;
      default:
        console.warn(`未知的动作类型: ${action.type}`);
    }
  }

  recordReminderHistory(reminder, triggerContext) {
    const historyEntry = {
      reminderId: reminder.id,
      timestamp: Date.now(),
      type: reminder.type,
      priority: reminder.calculatedPriority,
      context: triggerContext,
      effectiveness: this.calculateEffectiveness(reminder, triggerContext)
    };

    this.reminderHistory.push(historyEntry);

    // 限制历史记录大小
    if (this.reminderHistory.length > 1000) {
      this.reminderHistory = this.reminderHistory.slice(-1000);
    }
  }

  calculateOverallEffectiveness(history) {
    if (history.length === 0) return 0;

    const totalEffectiveness = history.reduce((sum, entry) => sum + entry.effectiveness, 0);
    return totalEffectiveness / history.length;
  }

  calculateStatsByType(history) {
    const statsByType = {};

    for (const entry of history) {
      if (!statsByType[entry.type]) {
        statsByType[entry.type] = { count: 0, totalEffectiveness: 0 };
      }

      statsByType[entry.type].count++;
      statsByType[entry.type].totalEffectiveness += entry.effectiveness;
    }

    for (const type in statsByType) {
      statsByType[type].averageEffectiveness = 
        statsByType[type].totalEffectiveness / statsByType[type].count;
    }

    return statsByType;
  }

  calculateStatsByPriority(history) {
    const statsByPriority = {};

    for (const entry of history) {
      if (!statsByPriority[entry.priority]) {
        statsByPriority[entry.priority] = { count: 0, totalEffectiveness: 0 };
      }

      statsByPriority[entry.priority].count++;
      statsByPriority[entry.priority].totalEffectiveness += entry.effectiveness;
    }

    for (const priority in statsByPriority) {
      statsByPriority[priority].averageEffectiveness = 
        statsByPriority[priority].totalEffectiveness / statsByPriority[priority].count;
    }

    return statsByPriority;
  }

  calculatePeakHours(history) {
    const hourCounts = new Array(24).fill(0);

    for (const entry of history) {
      const hour = new Date(entry.timestamp).getHours();
      hourCounts[hour]++;
    }

    return hourCounts;
  }

  calculateUserEngagement(history) {
    if (history.length === 0) return 0;

    const recentHistory = history.slice(-30); // 最近30条记录
    const engagementScore = recentHistory.reduce((sum, entry) => {
      return sum + (entry.effectiveness > 0.5 ? 1 : 0);
    }, 0);

    return engagementScore / recentHistory.length;
  }

  // 工具方法
  makeBrief(description) {
    return description.length > 50 ? description.substring(0, 50) + '...' : description;
  }

  makeDetailed(description, context) {
    return `${description}\n\n上下文信息: ${JSON.stringify(context, null, 2)}`;
  }

  adjustTone(title, tone) {
    const toneMap = {
      friendly: title,
      professional: `提醒: ${title}`,
      urgent: `【重要】${title}`,
      calm: `🧘 ${title}`
    };

    return toneMap[tone] || title;
  }

  addBusyContext(description) {
    return `${description}\n\n💡 检测到您当前比较忙碌，建议稍后处理。`;
  }

  addLocationContext(description, location) {
    return `${description}\n\n📍 当前位置: ${location}`;
  }

  personalizeHealthContent(content, context) {
    if (context.healthData) {
      content.description += `\n\n当前健康数据: ${JSON.stringify(context.healthData, null, 2)}`;
    }
    return content;
  }

  personalizeSocialContent(content, context) {
    if (context.emotionalState) {
      content.description += `\n\n情绪状态: ${context.emotionalState}`;
    }
    return content;
  }

  personalizeFortuneContent(content, context) {
    if (context.fortuneData) {
      content.description += `\n\n今日运势: ${context.fortuneData.summary}`;
    }
    return content;
  }

  async sendNotification(config, content, context) {
    // 发送通知
    console.log('发送通知:', content.title, content.description);
  }

  async playSound(config, context) {
    // 播放声音
    console.log('播放提醒声音');
  }

  async vibrate(config, context) {
    // 震动
    console.log('震动提醒');
  }

  async showPopup(config, content, context) {
    // 显示弹窗
    console.log('显示提醒弹窗:', content.title);
  }

  async sendEmail(config, content, context) {
    // 发送邮件
    console.log('发送提醒邮件:', content.title);
  }

  async sendSMS(config, content, context) {
    // 发送短信
    console.log('发送提醒短信:', content.title);
  }

  async loadReminderHistory() {
    // 加载历史数据
    console.log('加载提醒历史数据');
  }

  async loadUserContext() {
    // 加载用户上下文
    console.log('加载用户上下文');
  }

  cleanupExpiredReminders() {
    // 清理过期提醒
    const now = Date.now();
    for (const [id, reminder] of this.reminders.entries()) {
      if (reminder.recurrence === null && reminder.lastTriggered && 
          now - reminder.lastTriggered > 24 * 60 * 60 * 1000) {
        this.reminders.delete(id);
        this.activeReminders.delete(id);
      }
    }
  }

  async updateUserContext() {
    // 更新用户上下文
    console.log('更新用户上下文');
  }

  async checkHealthReminders() {
    // 检查健康提醒
    console.log('检查健康提醒');
  }

  async updateWeatherReminders() {
    // 更新天气提醒
    console.log('更新天气提醒');
  }

  async updateFortuneReminders() {
    // 更新运势提醒
    console.log('更新运势提醒');
  }

  async getTimeContext() {
    // 获取时间上下文
    return {
      currentTime: new Date(),
      timeOfDay: this.getTimeOfDay(),
      dayOfWeek: new Date().getDay()
    };
  }

  getTimeOfDay() {
    const hour = new Date().getHours();
    if (hour < 6) return 'night';
    if (hour < 12) return 'morning';
    if (hour < 18) return 'afternoon';
    return 'evening';
  }

  async getEmotionalState() {
    // 获取情绪状态
    return { state: 'neutral', confidence: 0.8 };
  }

  async getSocialContext() {
    // 获取社交上下文
    return { socialActivity: 'normal', upcomingEvents: [] };
  }

  async getSeasonalData() {
    // 获取季节数据
    const month = new Date().getMonth();
    const seasons = ['winter', 'winter', 'spring', 'spring', 'spring', 
                   'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn'];
    return { season: seasons[month] };
  }

  async getLocation() {
    // 获取位置信息
    return { city: 'Unknown', country: 'Unknown' };
  }

  async getAstrologicalData() {
    // 获取占星数据
    return { sign: 'Unknown', dailyReading: 'General guidance' };
  }

  async getDataAnalysisInsights() {
    // 获取数据分析洞察
    return { insights: ['Stay positive', 'Focus on goals'] };
  }

  async getUserBehaviorPatterns() {
    // 获取用户行为模式
    return { patterns: [], confidence: 0.5 };
  }

  async getHistoricalData() {
    // 获取历史数据
    return { history: this.reminderHistory.slice(-100) };
  }

  async getPredictionModel() {
    // 获取预测模型
    return { model: 'default', accuracy: 0.7 };
  }

  async getUserProfile() {
    // 获取用户画像
    return { preferences: {}, behavior: {} };
  }

  async getCurrentContext() {
    // 获取当前上下文
    return { busyLevel: 'normal', location: 'home' };
  }

  calculateEffectiveness(reminder, triggerContext) {
    // 计算提醒有效性
    return 0.8;
  }

  checkWeatherCondition(currentWeather, condition) {
    // 检查天气条件
    return true;
  }

  setupPomodoroTrigger(reminder) {
    // 设置番茄工作法触发器
    console.log('设置番茄工作法触发器');
  }

  setupDeadlineTrigger(reminder) {
    // 设置截止日期触发器
    console.log('设置截止日期触发器');
  }

  setupScheduleTrigger(reminder) {
    // 设置定时触发器
    console.log('设置定时触发器');
  }

  checkScheduleConditions(schedule, now) {
    // 检查定时条件
    return true;
  }

  activateReminder(reminderId) {
    const reminder = this.reminders.get(reminderId);
    if (reminder) {
      reminder.isActive = true;
      this.emit('reminder:activated', reminder);
    }
  }

  deactivateReminder(reminderId) {
    const reminder = this.reminders.get(reminderId);
    if (reminder) {
      reminder.isActive = false;
      this.activeReminders.delete(reminderId);
      this.emit('reminder:deactivated', reminder);
    }
  }

  deleteReminder(reminderId) {
    const reminder = this.reminders.get(reminderId);
    if (reminder) {
      this.reminders.delete(reminderId);
      this.activeReminders.delete(reminderId);
      this.emit('reminder:deleted', reminder);
    }
  }

  /**
   * 销毁引擎
   */
  async destroy() {
    this.isRunning = false;

    // 清理所有定时器
    for (const job of this.scheduledJobs.values()) {
      if (job.timer) {
        clearTimeout(job.timer);
      }
    }

    // 销毁子系统
    await this.prioritizer.destroy();
    await this.contextAnalyzer.destroy();
    await this.fortunePredictor.destroy();
    await this.weatherService.destroy();
    await this.healthTracker.destroy();

    this.removeAllListeners();
  }
}