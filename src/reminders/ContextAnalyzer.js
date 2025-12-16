/**
 * 上下文分析器
 * 分析用户当前上下文，为智能提醒提供决策支持
 */

import errorHandler from '../core/ErrorHandler';

export class ContextAnalyzer {
  constructor() {
    this.contextData = {
      location: null,
      activity: null,
      timeOfDay: null,
      weather: null,
      emotionalState: null,
      recentInteractions: [],
      userPreferences: {},
      deviceStatus: {},
      currentScreen: null
    };
    
    this.contextHistory = [];
    this.maxHistorySize = 100;
  }

  async initialize() {
    // 初始化上下文分析器
    errorHandler.info('上下文分析器初始化完成', {}, 'context_analyzer');
    await this.loadUserPreferences();
    await this.updateCurrentContext();
  }

  /**
   * 加载用户偏好设置
   */
  async loadUserPreferences() {
    try {
      // 这里应该从数据存储中加载用户偏好
      // 简化实现，使用默认偏好
      this.contextData.userPreferences = {
        preferredTimes: [9, 10, 11, 14, 15, 16, 20, 21], // 偏好的提醒时间
        avoidTimes: [12, 13, 22, 23, 0, 1, 2, 3, 4, 5, 6, 7], // 避免提醒的时间
        preferredTypes: ['health_wellness', 'time_management'], // 偏好的提醒类型
        avoidTypes: ['fortune_prediction'], // 避免的提醒类型
        locationBasedReminders: true, // 是否启用基于位置的提醒
        activityBasedReminders: true, // 是否启用基于活动的提醒
        weatherBasedReminders: false, // 是否启用基于天气的提醒
        maxRemindersPerHour: 5, // 每小时最大提醒数量
        quietHours: { start: 22, end: 8 }, // 免打扰时间
        workDays: [1, 2, 3, 4, 5], // 工作日 (1=周一, ..., 5=周五)
        weekend: [0, 6] // 周末 (0=周日, 6=周六)
      };
    } catch (error) {
      errorHandler.handle(error, { component: 'ContextAnalyzer', method: 'loadUserPreferences' });
    }
  }

  /**
   * 更新当前上下文
   */
  async updateCurrentContext() {
    // 保存当前上下文到历史记录
    this.contextHistory.push({
      timestamp: new Date(),
      ...this.contextData
    });
    
    // 限制历史记录大小
    if (this.contextHistory.length > this.maxHistorySize) {
      this.contextHistory.shift();
    }
    
    // 更新时间相关上下文
    this.contextData.timeOfDay = this.getTimeOfDay();
    
    // 更新位置相关上下文
    await this.updateLocationContext();
    
    // 更新活动相关上下文
    await this.updateActivityContext();
    
    // 更新天气相关上下文
    await this.updateWeatherContext();
    
    // 更新情绪状态
    await this.updateEmotionalState();
    
    // 更新设备状态
    await this.updateDeviceStatus();
  }

  /**
   * 更新界面上下文
   * @param {string} screenId - 界面ID
   * @param {Object} screenData - 界面相关数据
   */
  async updateScreenContext(screenId, screenData = {}) {
    this.contextData.currentScreen = {
      id: screenId,
      data: screenData,
      updatedAt: new Date()
    };
  }

  /**
   * 获取当前时间段
   * @returns {string} 时间段描述
   */
  getTimeOfDay() {
    const now = new Date();
    const hour = now.getHours();
    
    if (hour >= 5 && hour < 8) {
      return 'early_morning';
    } else if (hour >= 8 && hour < 12) {
      return 'morning';
    } else if (hour >= 12 && hour < 14) {
      return 'noon';
    } else if (hour >= 14 && hour < 18) {
      return 'afternoon';
    } else if (hour >= 18 && hour < 22) {
      return 'evening';
    } else {
      return 'night';
    }
  }

  /**
   * 更新位置上下文
   */
  async updateLocationContext() {
    try {
      // 这里应该从位置服务获取当前位置
      // 简化实现，使用模拟数据
      this.contextData.location = {
        latitude: 39.9042,
        longitude: 116.4074,
        accuracy: 10,
        timestamp: new Date(),
        address: '北京市朝阳区',
        type: 'home', // home, work, other
        confidence: 0.8
      };
    } catch (error) {
      errorHandler.handle(error, { component: 'ContextAnalyzer', method: 'updateLocationContext' });
      this.contextData.location = null;
    }
  }

  /**
   * 更新活动上下文
   */
  async updateActivityContext() {
    try {
      // 这里应该从活动监测服务获取当前活动
      // 简化实现，使用模拟数据
      const now = new Date();
      const hour = now.getHours();
      const day = now.getDay();
      
      let activity = 'unknown';
      let confidence = 0.5;
      
      // 根据时间和星期推断活动
      if (day >= 1 && day <= 5) { // 工作日
        if (hour >= 9 && hour < 12) {
          activity = 'working';
          confidence = 0.8;
        } else if (hour >= 12 && hour < 14) {
          activity = 'lunch_break';
          confidence = 0.7;
        } else if (hour >= 14 && hour < 18) {
          activity = 'working';
          confidence = 0.8;
        } else if (hour >= 18 && hour < 22) {
          activity = 'relaxing';
          confidence = 0.6;
        }
      } else { // 周末
        if (hour >= 10 && hour < 12) {
          activity = 'leisure';
          confidence = 0.6;
        } else if (hour >= 12 && hour < 14) {
          activity = 'lunch';
          confidence = 0.7;
        } else if (hour >= 14 && hour < 18) {
          activity = 'leisure';
          confidence = 0.6;
        } else if (hour >= 18 && hour < 22) {
          activity = 'socializing';
          confidence = 0.5;
        }
      }
      
      this.contextData.activity = {
        type: activity,
        confidence: confidence,
        timestamp: new Date(),
        duration: null
      };
    } catch (error) {
      errorHandler.handle(error, { component: 'ContextAnalyzer', method: 'updateActivityContext' });
      this.contextData.activity = null;
    }
  }

  /**
   * 更新天气上下文
   */
  async updateWeatherContext() {
    try {
      // 这里应该从天气服务获取当前天气
      // 简化实现，使用模拟数据
      this.contextData.weather = {
        temperature: 22,
        humidity: 60,
        condition: 'sunny',
        windSpeed: 5,
        visibility: 10,
        timestamp: new Date(),
        location: this.contextData.location ? this.contextData.location.address : '未知'
      };
    } catch (error) {
      errorHandler.handle(error, { component: 'ContextAnalyzer', method: 'updateWeatherContext' });
      this.contextData.weather = null;
    }
  }

  /**
   * 更新情绪状态
   */
  async updateEmotionalState() {
    try {
      // 这里应该从情绪监测服务获取当前情绪状态
      // 简化实现，使用模拟数据
      const newEmotionalState = {
        primary: 'neutral',
        secondary: null,
        valence: 0.5, // -1 (负面) 到 1 (正面)
        arousal: 0.5, // 0 (平静) 到 1 (兴奋)
        timestamp: new Date(),
        confidence: 0.6
      };
      
      // 只有当情绪状态真正变化时才更新并触发事件
      const oldEmotionalState = this.contextData.emotionalState;
      if (!oldEmotionalState || oldEmotionalState.primary !== newEmotionalState.primary || Math.abs(oldEmotionalState.valence - newEmotionalState.valence) > 0.3 || Math.abs(oldEmotionalState.arousal - newEmotionalState.arousal) > 0.3) {
        this.contextData.emotionalState = newEmotionalState;
        // 触发情绪变化事件
        if (this.emit) {
          this.emit('emotion:changed', newEmotionalState);
        }
      }
    } catch (error) {
      errorHandler.handle(error, { component: 'ContextAnalyzer', method: 'updateEmotionalState' });
      this.contextData.emotionalState = null;
    }
  }

  /**
   * 更新设备状态
   */
  async updateDeviceStatus() {
    try {
      // 这里应该从设备监测服务获取设备状态
      // 简化实现，使用模拟数据
      this.contextData.deviceStatus = {
        batteryLevel: 85,
        isCharging: false,
        networkType: 'wifi',
        signalStrength: 80,
        volumeLevel: 70,
        isDoNotDisturbOn: false,
        screenBrightness: 60,
        timestamp: new Date()
      };
    } catch (error) {
      errorHandler.handle(error, { component: 'ContextAnalyzer', method: 'updateDeviceStatus' });
      this.contextData.deviceStatus = {};
    }
  }

  /**
   * 检查是否适合显示提醒
   * @param {Object} reminder - 提醒对象
   * @returns {Object} 包含是否适合和原因的对象
   */
  async isSuitableForReminder(reminder) {
    const result = {
      suitable: true,
      reasons: []
    };
    
    // 检查时间是否合适
    const timeCheck = this.checkTimeSuitability(reminder);
    if (!timeCheck.suitable) {
      result.suitable = false;
      result.reasons.push(...timeCheck.reasons);
    }
    
    // 检查活动是否合适
    const activityCheck = this.checkActivitySuitability(reminder);
    if (!activityCheck.suitable) {
      result.suitable = false;
      result.reasons.push(...activityCheck.reasons);
    }
    
    // 检查位置是否合适
    const locationCheck = this.checkLocationSuitability(reminder);
    if (!locationCheck.suitable) {
      result.suitable = false;
      result.reasons.push(...locationCheck.reasons);
    }
    
    // 检查设备状态是否合适
    const deviceCheck = this.checkDeviceSuitability(reminder);
    if (!deviceCheck.suitable) {
      result.suitable = false;
      result.reasons.push(...deviceCheck.reasons);
    }
    
    // 检查情绪状态是否合适
    const emotionCheck = this.checkEmotionSuitability(reminder);
    if (!emotionCheck.suitable) {
      result.suitable = false;
      result.reasons.push(...emotionCheck.reasons);
    }
    
    // 检查界面是否合适
    const screenCheck = this.checkScreenSuitability(reminder);
    if (!screenCheck.suitable) {
      result.suitable = false;
      result.reasons.push(...screenCheck.reasons);
    }
    
    // 检查用户偏好
    const preferenceCheck = this.checkUserPreferences(reminder);
    if (!preferenceCheck.suitable) {
      result.suitable = false;
      result.reasons.push(...preferenceCheck.reasons);
    }
    
    return result;
  }

  /**
   * 检查时间是否合适
   * @param {Object} reminder - 提醒对象
   * @returns {Object} 检查结果
   */
  checkTimeSuitability(reminder) {
    const result = { suitable: true, reasons: [] };
    const now = new Date();
    const hour = now.getHours();
    
    // 检查是否在免打扰时间
    const quietHours = this.contextData.userPreferences.quietHours;
    if (quietHours) {
      if (quietHours.start > quietHours.end) {
        // 跨天情况，如22:00到8:00
        if (hour >= quietHours.start || hour < quietHours.end) {
          result.suitable = false;
          result.reasons.push('当前处于免打扰时间');
        }
      } else {
        // 同天情况
        if (hour >= quietHours.start && hour < quietHours.end) {
          result.suitable = false;
          result.reasons.push('当前处于免打扰时间');
        }
      }
    }
    
    // 检查是否在避免提醒的时间
    const avoidTimes = this.contextData.userPreferences.avoidTimes || [];
    if (avoidTimes.includes(hour)) {
      result.suitable = false;
      result.reasons.push('当前时间不适合提醒');
    }
    
    // 检查提醒是否有特定时间要求
    if (reminder.triggerConditions && reminder.triggerConditions.timeRange) {
      const { start, end } = reminder.triggerConditions.timeRange;
      const startHour = parseInt(start.split(':')[0]);
      const endHour = parseInt(end.split(':')[0]);
      
      if (startHour > endHour) {
        // 跨天情况
        if (hour < startHour && hour >= endHour) {
          result.suitable = false;
          result.reasons.push('不在提醒指定时间范围内');
        }
      } else {
        // 同天情况
        if (hour < startHour || hour >= endHour) {
          result.suitable = false;
          result.reasons.push('不在提醒指定时间范围内');
        }
      }
    }
    
    return result;
  }

  /**
   * 检查活动是否合适
   * @param {Object} reminder - 提醒对象
   * @returns {Object} 检查结果
   */
  checkActivitySuitability(reminder) {
    const result = { suitable: true, reasons: [] };
    
    if (!this.contextData.activity || !this.contextData.userPreferences.activityBasedReminders) {
      return result; // 不启用基于活动的提醒，默认合适
    }
    
    const currentActivity = this.contextData.activity.type;
    
    // 根据提醒类型和当前活动判断是否合适
    if (reminder.type === 'health_wellness' && currentActivity === 'working') {
      result.suitable = false;
      result.reasons.push('工作时不宜显示健康提醒');
    } else if (reminder.type === 'social_emotional' && currentActivity === 'meeting') {
      result.suitable = false;
      result.reasons.push('会议中不宜显示社交情感提醒');
    }
    
    return result;
  }

  /**
   * 检查位置是否合适
   * @param {Object} reminder - 提醒对象
   * @returns {Object} 检查结果
   */
  checkLocationSuitability(reminder) {
    const result = { suitable: true, reasons: [] };
    
    if (!this.contextData.location || !this.contextData.userPreferences.locationBasedReminders) {
      return result; // 不启用基于位置的提醒，默认合适
    }
    
    const currentLocation = this.contextData.location.type;
    
    // 检查提醒是否有位置要求
    if (reminder.triggerConditions && reminder.triggerConditions.location) {
      const requiredLocation = reminder.triggerConditions.location;
      
      if (requiredLocation !== currentLocation && requiredLocation !== 'any') {
        result.suitable = false;
        result.reasons.push(`当前位置(${currentLocation})不符合提醒要求的位置(${requiredLocation})`);
      }
    }
    
    return result;
  }

  /**
   * 检查设备状态是否合适
   * @param {Object} reminder - 提醒对象
   * @returns {Object} 检查结果
   */
  checkDeviceSuitability(reminder) {
    const result = { suitable: true, reasons: [] };
    
    if (!this.contextData.deviceStatus) {
      return result; // 无设备状态信息，默认合适
    }
    
    const deviceStatus = this.contextData.deviceStatus;
    
    // 检查是否处于免打扰模式
    if (deviceStatus.isDoNotDisturbOn && reminder.priority !== 'urgent') {
      result.suitable = false;
      result.reasons.push('设备处于免打扰模式');
    }
    
    // 检查电量是否过低
    if (deviceStatus.batteryLevel < 20 && reminder.priority !== 'urgent') {
      result.suitable = false;
      result.reasons.push('设备电量过低');
    }
    
    return result;
  }

  /**
   * 检查情绪状态是否合适
   * @param {Object} reminder - 提醒对象
   * @returns {Object} 检查结果
   */
  checkEmotionSuitability(reminder) {
    const result = { suitable: true, reasons: [] };
    
    // 只有情绪相关的提醒（social_emotional类型）才需要检查情绪状态
    if (reminder.type !== 'social_emotional') {
      return result;
    }
    
    if (!this.contextData.emotionalState) {
      return result; // 无情绪状态信息，默认合适
    }
    
    const emotionalState = this.contextData.emotionalState;
    
    // 如果用户情绪状态非常负面，避免非紧急的情绪相关提醒
    if (emotionalState.valence < -0.5 && reminder.priority !== 'urgent') {
      result.suitable = false;
      result.reasons.push('用户情绪状态不佳，避免非紧急的情绪相关提醒');
    }
    
    return result;
  }

  /**
   * 检查界面是否合适
   * @param {Object} reminder - 提醒对象
   * @returns {Object} 检查结果
   */
  checkScreenSuitability(reminder) {
    const result = { suitable: true, reasons: [] };
    const currentScreen = this.contextData.currentScreen;
    
    if (!currentScreen) {
      return result; // 无当前界面信息，默认合适
    }
    
    const relevantScreens = reminder.relevantScreens || reminder.context?.relevantScreens;
    
    // 如果提醒没有指定相关界面，则默认在所有界面显示
    if (!relevantScreens || relevantScreens.length === 0) {
      return result;
    }
    
    // 检查当前界面是否在提醒的相关界面列表中
    if (!relevantScreens.includes(currentScreen.id) && !relevantScreens.includes('all')) {
      result.suitable = false;
      result.reasons.push(`当前界面(${currentScreen.id})不在提醒相关界面列表中`);
    }
    
    return result;
  }

  /**
   * 检查用户偏好
   * @param {Object} reminder - 提醒对象
   * @returns {Object} 检查结果
   */
  checkUserPreferences(reminder) {
    const result = { suitable: true, reasons: [] };
    const userPrefs = this.contextData.userPreferences;
    
    // 检查提醒类型是否在用户偏好中
    if (userPrefs.avoidTypes && userPrefs.avoidTypes.includes(reminder.type)) {
      result.suitable = false;
      result.reasons.push('提醒类型在用户避免列表中');
    }
    
    return result;
  }

  /**
   * 获取当前上下文
   * @returns {Object} 当前上下文数据
   */
  getCurrentContext() {
    return { ...this.contextData };
  }

  /**
   * 分析提醒上下文
   * @param {Object} reminder - 提醒对象
   * @returns {Object} 分析后的上下文信息
   */
  async analyze(reminder, context = {}) {
    // 分析提醒与当前上下文的相关性
    const suitability = await this.isSuitableForReminder(reminder);
    
    // 分析提醒的类型与当前上下文的匹配度
    const typeMatch = this.analyzeTypeMatch(reminder);
    
    return {
      suitability,
      typeMatch,
      currentContext: this.getCurrentContext(),
      analyzedAt: Date.now()
    };
  }
  
  /**
   * 分析提醒类型与当前上下文的匹配度
   * @param {Object} reminder - 提醒对象
   * @returns {number} 匹配度分数 (0-100)
   */
  analyzeTypeMatch(reminder) {
    const currentContext = this.getCurrentContext();
    const { currentScreen, timeOfDay, activity } = currentContext;
    
    let matchScore = 50; // 默认匹配度
    
    // 根据提醒类型和当前上下文调整匹配度
    switch (reminder.type) {
      case 'health_wellness':
        // 健康提醒在健康页面或早晨/晚上更匹配
        if (currentScreen?.id === 'health') {
          matchScore += 30;
        } else if (timeOfDay === 'morning' || timeOfDay === 'evening') {
          matchScore += 20;
        }
        break;
        
      case 'time_management':
        // 时间管理提醒在工作页面或工作时间更匹配
        if (currentScreen?.id === 'work') {
          matchScore += 30;
        } else if (activity === 'working') {
          matchScore += 25;
        }
        break;
        
      case 'social_emotional':
        // 社交情感提醒在社交页面或休息时间更匹配
        if (currentScreen?.id === 'social') {
          matchScore += 30;
        } else if (activity === 'relaxing') {
          matchScore += 20;
        }
        break;
        
      case 'environmental':
        // 环境提醒在天气页面或户外活动时更匹配
        if (currentScreen?.id === 'weather') {
          matchScore += 30;
        }
        break;
        
      case 'fortune_prediction':
        // 运势预测提醒在运势页面更匹配
        if (currentScreen?.id === 'fortune') {
          matchScore += 30;
        }
        break;
        
      case 'intelligent':
        // 智能提醒在所有页面都有一定匹配度
        matchScore += 10;
        break;
    }
    
    // 确保匹配度在0-100范围内
    return Math.max(0, Math.min(100, matchScore));
  }

  /**
   * 获取上下文历史
   * @param {number} limit - 返回的历史记录数量限制
   * @returns {Array} 上下文历史记录
   */
  getContextHistory(limit = 10) {
    return this.contextHistory.slice(-limit);
  }

  /**
   * 添加交互记录
   * @param {Object} interaction - 交互记录
   */
  addInteraction(interaction) {
    this.contextData.recentInteractions.push({
      timestamp: new Date(),
      ...interaction
    });
    
    // 限制交互记录数量
    if (this.contextData.recentInteractions.length > 50) {
      this.contextData.recentInteractions.shift();
    }
  }

  /**
   * 更新用户偏好
   * @param {Object} preferences - 新的用户偏好
   */
  updateUserPreferences(preferences) {
    this.contextData.userPreferences = {
      ...this.contextData.userPreferences,
      ...preferences
    };
    
    // 这里应该保存到数据存储中
    errorHandler.debug('用户偏好已更新', {}, 'context_analyzer');
  }

  /**
   * 销毁上下文分析器
   */
  destroy() {
    // 清理数据
    this.contextData = null;
    this.contextHistory = [];
    this.maxHistorySize = 0;
    
    errorHandler.info('上下文分析器已销毁', {}, 'context_analyzer');
  }
}