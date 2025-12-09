/**
 * 提醒优先级排序器
 * 根据多种因素计算提醒的优先级
 */

export class ReminderPrioritizer {
  constructor() {
    this.priorityWeights = {
      urgency: 0.3,        // 紧急程度
      importance: 0.25,    // 重要程度
      userPreference: 0.2, // 用户偏好
      contextRelevance: 0.15, // 上下文相关性
      timing: 0.1          // 时间适宜性
    };
    
    this.contextFactors = {
      location: 0.4,       // 位置相关性
      activity: 0.3,       // 活动相关性
      timeOfDay: 0.2,      // 时间相关性
      weather: 0.1         // 天气相关性
    };
  }

  async initialize() {
    // 初始化优先级排序器
    console.log('[ReminderPrioritizer] 初始化完成');
  }

  /**
   * 计算提醒优先级
   * @param {Object} reminder - 提醒对象
   * @returns {number} 优先级分数 (0-100)
   */
  async calculatePriority(reminder) {
    let priority = 0;
    
    // 计算紧急程度
    const urgency = this.calculateUrgency(reminder);
    priority += urgency * this.priorityWeights.urgency;
    
    // 计算重要程度
    const importance = this.calculateImportance(reminder);
    priority += importance * this.priorityWeights.importance;
    
    // 计算用户偏好
    const userPreference = this.calculateUserPreference(reminder);
    priority += userPreference * this.priorityWeights.userPreference;
    
    // 计算上下文相关性
    const contextRelevance = await this.calculateContextRelevance(reminder);
    priority += contextRelevance * this.priorityWeights.contextRelevance;
    
    // 计算时间适宜性
    const timing = this.calculateTiming(reminder);
    priority += timing * this.priorityWeights.timing;
    
    // 确保优先级在0-100范围内
    return Math.max(0, Math.min(100, Math.round(priority)));
  }

  /**
   * 计算紧急程度
   * @param {Object} reminder - 提醒对象
   * @returns {number} 紧急程度分数 (0-100)
   */
  calculateUrgency(reminder) {
    const now = new Date();
    let urgency = 50; // 默认中等紧急程度
    
    // 检查是否有截止时间
    if (reminder.triggerConditions && reminder.triggerConditions.deadline) {
      const deadline = new Date(reminder.triggerConditions.deadline);
      const timeUntilDeadline = deadline - now;
      
      // 根据截止时间计算紧急程度
      if (timeUntilDeadline < 0) {
        urgency = 100; // 已过期，最高紧急程度
      } else if (timeUntilDeadline < 60 * 60 * 1000) { // 1小时内
        urgency = 90;
      } else if (timeUntilDeadline < 24 * 60 * 60 * 1000) { // 1天内
        urgency = 80;
      } else if (timeUntilDeadline < 3 * 24 * 60 * 60 * 1000) { // 3天内
        urgency = 70;
      } else if (timeUntilDeadline < 7 * 24 * 60 * 60 * 1000) { // 1周内
        urgency = 60;
      } else {
        urgency = 40; // 超过1周，紧急程度较低
      }
    }
    
    // 检查是否有紧急标记
    if (reminder.priority === 'high' || reminder.priority === 'urgent') {
      urgency = Math.max(urgency, 80);
    }
    
    return urgency;
  }

  /**
   * 计算重要程度
   * @param {Object} reminder - 提醒对象
   * @returns {number} 重要程度分数 (0-100)
   */
  calculateImportance(reminder) {
    let importance = 50; // 默认中等重要程度
    
    // 根据提醒类型确定重要程度
    const typeImportance = {
      health_wellness: 85,    // 健康相关
      time_management: 75,    // 时间管理
      social_emotional: 70,    // 社交情感
      environmental: 60,       // 环境相关
      fortune_prediction: 40, // 运势预测
      intelligent: 65         // 智能提醒
    };
    
    if (reminder.type && typeImportance[reminder.type]) {
      importance = typeImportance[reminder.type];
    }
    
    // 检查是否有重要标记
    if (reminder.metadata && reminder.metadata.importance === 'high') {
      importance = Math.max(importance, 90);
    } else if (reminder.metadata && reminder.metadata.importance === 'low') {
      importance = Math.min(importance, 40);
    }
    
    // 检查是否与长期目标相关
    if (reminder.metadata && reminder.metadata.relatedToGoals) {
      importance = Math.max(importance, 75);
    }
    
    return importance;
  }

  /**
   * 计算用户偏好
   * @param {Object} reminder - 提醒对象
   * @returns {number} 用户偏好分数 (0-100)
   */
  calculateUserPreference(reminder) {
    let preference = 50; // 默认中等偏好
    
    // 根据用户历史反馈调整偏好
    if (reminder.userFeedback && reminder.userFeedback.length > 0) {
      const positiveFeedback = reminder.userFeedback.filter(f => f.type === 'positive').length;
      const negativeFeedback = reminder.userFeedback.filter(f => f.type === 'negative').length;
      const totalFeedback = reminder.userFeedback.length;
      
      // 计算正面反馈比例
      const positiveRatio = positiveFeedback / totalFeedback;
      preference = 30 + (positiveRatio * 70); // 30-100范围
    }
    
    // 根据用户偏好设置调整
    if (reminder.context && reminder.context.userPreferences) {
      const userPrefs = reminder.context.userPreferences;
      
      // 检查提醒类型偏好
      if (userPrefs.preferredTypes && userPrefs.preferredTypes.includes(reminder.type)) {
        preference = Math.max(preference, 75);
      }
      
      // 检查提醒时间偏好
      if (userPrefs.preferredTimes) {
        const now = new Date();
        const currentHour = now.getHours();
        
        if (userPrefs.preferredTimes.includes(currentHour)) {
          preference = Math.max(preference, 70);
        } else if (userPrefs.avoidTimes && userPrefs.avoidTimes.includes(currentHour)) {
          preference = Math.min(preference, 30);
        }
      }
    }
    
    return preference;
  }

  /**
   * 计算上下文相关性
   * @param {Object} reminder - 提醒对象
   * @returns {number} 上下文相关性分数 (0-100)
   */
  async calculateContextRelevance(reminder) {
    let relevance = 50; // 默认中等相关性
    
    if (!reminder.context) {
      return relevance;
    }
    
    // 计算位置相关性
    const locationRelevance = this.calculateLocationRelevance(reminder);
    relevance += locationRelevance * this.contextFactors.location;
    
    // 计算活动相关性
    const activityRelevance = this.calculateActivityRelevance(reminder);
    relevance += activityRelevance * this.contextFactors.activity;
    
    // 计算时间相关性
    const timeRelevance = this.calculateTimeRelevance(reminder);
    relevance += timeRelevance * this.contextFactors.timeOfDay;
    
    // 计算天气相关性
    const weatherRelevance = this.calculateWeatherRelevance(reminder);
    relevance += weatherRelevance * this.contextFactors.weather;
    
    return relevance;
  }

  /**
   * 计算位置相关性
   * @param {Object} reminder - 提醒对象
   * @returns {number} 位置相关性分数 (0-100)
   */
  calculateLocationRelevance(reminder) {
    // 这里应该根据当前位置和提醒中的位置信息计算相关性
    // 简化实现，返回默认值
    return 50;
  }

  /**
   * 计算活动相关性
   * @param {Object} reminder - 提醒对象
   * @returns {number} 活动相关性分数 (0-100)
   */
  calculateActivityRelevance(reminder) {
    // 这里应该根据当前活动和提醒中的活动信息计算相关性
    // 简化实现，返回默认值
    return 50;
  }

  /**
   * 计算时间相关性
   * @param {Object} reminder - 提醒对象
   * @returns {number} 时间相关性分数 (0-100)
   */
  calculateTimeRelevance(reminder) {
    const now = new Date();
    const currentHour = now.getHours();
    
    // 根据提醒类型和时间计算相关性
    if (reminder.type === 'health_wellness') {
      // 健康提醒在早晨和晚上更相关
      if (currentHour >= 6 && currentHour <= 9) {
        return 90; // 早晨
      } else if (currentHour >= 20 && currentHour <= 22) {
        return 80; // 晚上
      } else {
        return 30; // 其他时间
      }
    } else if (reminder.type === 'time_management') {
      // 时间管理提醒在工作时间更相关
      if (currentHour >= 9 && currentHour <= 17) {
        return 90;
      } else {
        return 40;
      }
    } else if (reminder.type === 'social_emotional') {
      // 社交情感提醒在休息时间更相关
      if (currentHour >= 18 || currentHour <= 8) {
        return 80;
      } else {
        return 50;
      }
    }
    
    return 50; // 默认相关性
  }

  /**
   * 计算天气相关性
   * @param {Object} reminder - 提醒对象
   * @returns {number} 天气相关性分数 (0-100)
   */
  calculateWeatherRelevance(reminder) {
    // 这里应该根据当前天气和提醒中的天气条件计算相关性
    // 简化实现，返回默认值
    return 50;
  }

  /**
   * 计算时间适宜性
   * @param {Object} reminder - 提醒对象
   * @returns {number} 时间适宜性分数 (0-100)
   */
  calculateTiming(reminder) {
    const now = new Date();
    const currentHour = now.getHours();
    const currentDay = now.getDay(); // 0=周日, 1=周一, ..., 6=周六
    
    let timing = 50; // 默认中等适宜性
    
    // 检查是否在用户活跃时间段
    if (currentHour >= 8 && currentHour <= 22) {
      timing = 70; // 活跃时间段
    } else {
      timing = 30; // 休息时间段
    }
    
    // 检查是否在工作日
    if (currentDay >= 1 && currentDay <= 5) {
      // 工作日
      if (reminder.type === 'time_management' || reminder.type === 'health_wellness') {
        timing = Math.max(timing, 70);
      }
    } else {
      // 周末
      if (reminder.type === 'social_emotional' || reminder.type === 'environmental') {
        timing = Math.max(timing, 70);
      }
    }
    
    // 检查是否有特定时间要求
    if (reminder.triggerConditions && reminder.triggerConditions.timeRange) {
      const { start, end } = reminder.triggerConditions.timeRange;
      const startHour = parseInt(start.split(':')[0]);
      const endHour = parseInt(end.split(':')[0]);
      
      if (currentHour >= startHour && currentHour <= endHour) {
        timing = 90; // 在指定时间范围内
      } else {
        timing = 20; // 不在指定时间范围内
      }
    }
    
    return timing;
  }

  /**
   * 批量计算提醒优先级
   * @param {Array} reminders - 提醒对象数组
   * @returns {Array} 包含优先级的提醒数组
   */
  async calculatePriorities(reminders) {
    const prioritizedReminders = [];
    
    for (const reminder of reminders) {
      const priority = await this.calculatePriority(reminder);
      prioritizedReminders.push({
        ...reminder,
        calculatedPriority: priority
      });
    }
    
    // 按优先级排序
    prioritizedReminders.sort((a, b) => b.calculatedPriority - a.calculatedPriority);
    
    return prioritizedReminders;
  }

  /**
   * 销毁优先级排序器
   */
  destroy() {
    // 清理数据
    this.priorityWeights = null;
    this.contextFactors = null;
    
    console.log('[ReminderPrioritizer] 优先级排序器已销毁');
  }
}