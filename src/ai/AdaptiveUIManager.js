import { EventEmitter } from '../utils/EventEmitter.js';
import { getLocalStorageItem, setLocalStorageItem } from '../services/storageService.js';

/**
 * 自适应UI管理器 - 根据用户行为和偏好动态调整界面
 * 提供个性化布局、主题、交互方式等功能
 */
export class AdaptiveUIManager extends EventEmitter {
  constructor() {
    super();
    this.initialized = false;
    this.currentProfile = null;
    this.adaptationHistory = [];
    this.userPreferences = new Map();
    this.behaviorPatterns = new Map();
    
    this.config = {
      adaptationThreshold: 0.7, // 适应阈值
      minInteractionsBeforeAdaptation: 10, // 适应前最少交互次数
      adaptationCooldown: 300000, // 适应冷却时间 (5分钟)
      maxAdaptationsPerSession: 5, // 每会话最大适应次数
      profileUpdateInterval: 60000, // 画像更新间隔 (1分钟)
    };
    
    this.sessionStats = {
      interactions: 0,
      adaptations: 0,
      lastAdaptation: 0,
      sessionStart: Date.now()
    };
  }

  async initialize() {
    if (this.initialized) return;
    
    try {
      // 加载用户偏好
      await this.loadUserPreferences();
      
      // 初始化当前配置文件
      this.currentProfile = await this.loadUserProfile();
      
      // 启动行为监控
      this.startBehaviorMonitoring();
      
      // 启动定期适应检查
      this.startAdaptationCheck();
      
      this.initialized = true;
      this.emit('ui:initialized');
      
      console.log('自适应UI管理器初始化完成');
    } catch (error) {
      console.error('自适应UI管理器初始化失败:', error);
      throw error;
    }
  }

  /**
   * 记录用户交互行为
   */
  recordInteraction(interactionType, element, context = {}) {
    const interaction = {
      type: interactionType,
      element,
      context,
      timestamp: Date.now(),
      sessionId: this.sessionStats.sessionStart
    };
    
    // 更新会话统计
    this.sessionStats.interactions++;
    
    // 更新行为模式
    this.updateBehaviorPatterns(interaction);
    
    // 检查是否需要适应
    this.checkForAdaptation(interaction);
    
    this.emit('interaction:recorded', interaction);
    
    return interaction;
  }

  /**
   * 获取当前UI配置
   */
  getCurrentUIConfig() {
    return {
      theme: this.currentProfile?.theme || 'default',
      layout: this.currentProfile?.layout || 'default',
      density: this.currentProfile?.density || 'comfortable',
      fontSize: this.currentProfile?.fontSize || 'medium',
      language: this.currentProfile?.language || 'zh-CN',
      animations: this.currentProfile?.animations !== false,
      shortcuts: this.currentProfile?.shortcuts || {},
      widgets: this.currentProfile?.widgets || [],
      adaptations: this.adaptationHistory.slice(-10)
    };
  }

  /**
   * 应用UI适应
   */
  async applyAdaptation(adaptation) {
    const { type, target, changes, reason } = adaptation;
    
    try {
      // 检查适应冷却时间
      const now = Date.now();
      if (now - this.sessionStats.lastAdaptation < this.config.adaptationCooldown) {
        return { success: false, reason: 'adaptation_cooldown' };
      }
      
      // 检查会话适应次数限制
      if (this.sessionStats.adaptations >= this.config.maxAdaptationsPerSession) {
        return { success: false, reason: 'max_adaptations_reached' };
      }
      
      // 应用适应变化
      const result = await this.executeAdaptation(type, target, changes);
      
      if (result.success) {
        // 记录适应历史
        this.adaptationHistory.push({
          type,
          target,
          changes,
          reason,
          timestamp: now,
          sessionId: this.sessionStats.sessionStart
        });
        
        // 更新会话统计
        this.sessionStats.adaptations++;
        this.sessionStats.lastAdaptation = now;
        
        // 更新用户配置文件
        await this.updateUserProfile(type, changes);
        
        // 触发适应事件
        this.emit('ui:adapted', { type, target, changes, reason });
        
        console.log(`UI适应已应用: ${type} - ${reason}`);
      }
      
      return result;
    } catch (error) {
      console.error('应用UI适应失败:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * 分析用户行为模式
   */
  analyzeBehaviorPatterns() {
    const patterns = {};
    
    // 分析交互频率
    patterns.interactionFrequency = this.calculateInteractionFrequency();
    
    // 分析偏好元素
    patterns.preferredElements = this.identifyPreferredElements();
    
    // 分析使用路径
    patterns.usagePaths = this.identifyUsagePaths();
    
    // 分析时间模式
    patterns.timePatterns = this.identifyTimePatterns();
    
    // 分析效率指标
    patterns.efficiencyMetrics = this.calculateEfficiencyMetrics();
    
    return patterns;
  }

  /**
   * 生成UI适应建议
   */
  generateAdaptationSuggestions(patterns) {
    const suggestions = [];
    
    // 基于交互频率的建议
    if (patterns.interactionFrequency.highFrequencyElements) {
      suggestions.push({
        type: 'layout',
        target: 'main',
        changes: {
          prioritizeElements: patterns.interactionFrequency.highFrequencyElements
        },
        reason: 'high_frequency_usage',
        priority: 'high'
      });
    }
    
    // 基于偏好元素的建议
    if (patterns.preferredElements.underused) {
      suggestions.push({
        type: 'visibility',
        target: patterns.preferredElements.underused,
        changes: {
          visibility: 'hidden',
          animation: 'fade'
        },
        reason: 'underused_elements',
        priority: 'medium'
      });
    }
    
    // 基于使用路径的建议
    if (patterns.usagePaths.common) {
      suggestions.push({
        type: 'shortcuts',
        target: 'navigation',
        changes: {
          addShortcuts: patterns.usagePaths.common
        },
        reason: 'common_usage_paths',
        priority: 'high'
      });
    }
    
    // 基于时间模式的建议
    if (patterns.timePatterns.workingHours) {
      suggestions.push({
        type: 'theme',
        target: 'global',
        changes: {
          schedule: {
            '08:00-18:00': 'light',
            '18:00-08:00': 'dark'
          }
        },
        reason: 'time_based_theme',
        priority: 'medium'
      });
    }
    
    // 基于效率指标的建议
    if (patterns.efficiencyMetrics.lowEfficiencyAreas) {
      suggestions.push({
        type: 'workflow',
        target: patterns.efficiencyMetrics.lowEfficiencyAreas,
        changes: {
          streamline: true,
          reduceSteps: true
        },
        reason: 'efficiency_improvement',
        priority: 'high'
      });
    }
    
    return suggestions.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  /**
   * 加载用户偏好
   */
  async loadUserPreferences() {
    try {
      // 在实际应用中，这里会从本地存储或服务器加载用户偏好
      const savedPreferences = getLocalStorageItem('uiPreferences');
      
      if (savedPreferences) {
        const preferences = savedPreferences;
        this.userPreferences = new Map(Object.entries(preferences));
      } else {
        // 设置默认偏好
        this.setDefaultPreferences();
      }
    } catch (error) {
      console.error('加载用户偏好失败:', error);
      this.setDefaultPreferences();
    }
  }

  /**
   * 设置默认用户偏好
   */
  setDefaultPreferences() {
    this.userPreferences.set('theme', 'light');
    this.userPreferences.set('layout', 'default');
    this.userPreferences.set('density', 'comfortable');
    this.userPreferences.set('fontSize', 'medium');
    this.userPreferences.set('language', 'zh-CN');
    this.userPreferences.set('animations', true);
    this.userPreferences.set('shortcuts', {});
    this.userPreferences.set('widgets', []);
  }

  /**
   * 加载用户配置文件
   */
  async loadUserProfile() {
    try {
      // 在实际应用中，这里会从本地存储或服务器加载用户配置文件
      const savedProfile = getLocalStorageItem('uiProfile');
      
      if (savedProfile) {
        return savedProfile;
      } else {
        // 创建默认配置文件
        return this.createDefaultProfile();
      }
    } catch (error) {
      console.error('加载用户配置文件失败:', error);
      return this.createDefaultProfile();
    }
  }

  /**
   * 创建默认配置文件
   */
  createDefaultProfile() {
    return {
      theme: 'light',
      layout: 'default',
      density: 'comfortable',
      fontSize: 'medium',
      language: 'zh-CN',
      animations: true,
      shortcuts: {},
      widgets: [],
      adaptations: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
  }

  /**
   * 启动行为监控
   */
  startBehaviorMonitoring() {
    // 设置定期行为分析
    this.behaviorAnalysisInterval = setInterval(() => {
      const patterns = this.analyzeBehaviorPatterns();
      this.emit('behavior:analyzed', patterns);
    }, this.config.profileUpdateInterval);
  }

  /**
   * 启动适应检查
   */
  startAdaptationCheck() {
    // 设置定期适应检查
    this.adaptationCheckInterval = setInterval(() => {
      if (this.sessionStats.interactions >= this.config.minInteractionsBeforeAdaptation) {
        const patterns = this.analyzeBehaviorPatterns();
        const suggestions = this.generateAdaptationSuggestions(patterns);
        
        // 应用高优先级建议
        const highPrioritySuggestions = suggestions.filter(s => s.priority === 'high');
        
        if (highPrioritySuggestions.length > 0) {
          this.applyAdaptation(highPrioritySuggestions[0]);
        }
      }
    }, this.config.adaptationInterval);
  }

  /**
   * 更新行为模式
   */
  updateBehaviorPatterns(interaction) {
    const key = `${interaction.type}:${interaction.element}`;
    
    if (!this.behaviorPatterns.has(key)) {
      this.behaviorPatterns.set(key, {
        count: 0,
        lastInteraction: 0,
        contexts: []
      });
    }
    
    const pattern = this.behaviorPatterns.get(key);
    pattern.count++;
    pattern.lastInteraction = interaction.timestamp;
    pattern.contexts.push(interaction.context);
    
    // 限制上下文历史长度
    if (pattern.contexts.length > 10) {
      pattern.contexts = pattern.contexts.slice(-10);
    }
  }

  /**
   * 检查是否需要适应
   */
  checkForAdaptation(interaction) {
    // 如果交互次数达到阈值，触发适应检查
    if (this.sessionStats.interactions % this.config.minInteractionsBeforeAdaptation === 0) {
      const patterns = this.analyzeBehaviorPatterns();
      const suggestions = this.generateAdaptationSuggestions(patterns);
      
      // 如果有高优先级建议，应用第一个
      if (suggestions.length > 0 && suggestions[0].priority === 'high') {
        this.applyAdaptation(suggestions[0]);
      }
    }
  }

  /**
   * 执行UI适应
   */
  async executeAdaptation(type, target, changes) {
    try {
      switch (type) {
        case 'layout':
          return this.applyLayoutAdaptation(target, changes);
        case 'theme':
          return this.applyThemeAdaptation(target, changes);
        case 'visibility':
          return this.applyVisibilityAdaptation(target, changes);
        case 'shortcuts':
          return this.applyShortcutsAdaptation(target, changes);
        case 'workflow':
          return this.applyWorkflowAdaptation(target, changes);
        default:
          return { success: false, error: 'Unknown adaptation type' };
      }
    } catch (error) {
      console.error('执行UI适应失败:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * 应用布局适应
   */
  applyLayoutAdaptation(target, changes) {
    // 在实际应用中，这里会修改DOM结构或CSS样式
    console.log('应用布局适应:', target, changes);
    return { success: true };
  }

  /**
   * 应用主题适应
   */
  applyThemeAdaptation(target, changes) {
    // 在实际应用中，这里会修改CSS变量或类名
    console.log('应用主题适应:', target, changes);
    return { success: true };
  }

  /**
   * 应用可见性适应
   */
  applyVisibilityAdaptation(target, changes) {
    // 在实际应用中，这里会修改元素的可见性
    console.log('应用可见性适应:', target, changes);
    return { success: true };
  }

  /**
   * 应用快捷键适应
   */
  applyShortcutsAdaptation(target, changes) {
    // 在实际应用中，这里会添加或修改快捷键
    console.log('应用快捷键适应:', target, changes);
    return { success: true };
  }

  /**
   * 应用工作流适应
   */
  applyWorkflowAdaptation(target, changes) {
    // 在实际应用中，这里会优化工作流程
    console.log('应用工作流适应:', target, changes);
    return { success: true };
  }

  /**
   * 更新用户配置文件
   */
  async updateUserProfile(type, changes) {
    if (!this.currentProfile) return;
    
    // 根据适应类型更新配置文件
    switch (type) {
      case 'layout':
        if (changes.prioritizeElements) {
          this.currentProfile.layout = {
            ...this.currentProfile.layout,
            prioritizeElements: changes.prioritizeElements
          };
        }
        break;
      case 'theme':
        if (changes.schedule) {
          this.currentProfile.theme = {
            ...this.currentProfile.theme,
            schedule: changes.schedule
          };
        }
        break;
      case 'shortcuts':
        if (changes.addShortcuts) {
          this.currentProfile.shortcuts = {
            ...this.currentProfile.shortcuts,
            ...changes.addShortcuts
          };
        }
        break;
    }
    
    this.currentProfile.updatedAt = Date.now();
    
    // 保存配置文件
    try {
      setLocalStorageItem('uiProfile', this.currentProfile);
    } catch (error) {
      console.error('保存用户配置文件失败:', error);
    }
  }

  /**
   * 计算交互频率
   */
  calculateInteractionFrequency() {
    const frequency = {};
    let totalInteractions = 0;
    
    // 统计各元素的交互频率
    for (const [key, pattern] of this.behaviorPatterns) {
      const [type, element] = key.split(':');
      if (!frequency[element]) {
        frequency[element] = 0;
      }
      frequency[element] += pattern.count;
      totalInteractions += pattern.count;
    }
    
    // 计算高频元素
    const avgFrequency = totalInteractions / Object.keys(frequency).length;
    const highFrequencyElements = [];
    const lowFrequencyElements = [];
    
    for (const [element, count] of Object.entries(frequency)) {
      if (count > avgFrequency * 1.5) {
        highFrequencyElements.push(element);
      } else if (count < avgFrequency * 0.5) {
        lowFrequencyElements.push(element);
      }
    }
    
    return {
      frequency,
      highFrequencyElements,
      lowFrequencyElements,
      avgFrequency
    };
  }

  /**
   * 识别偏好元素
   */
  identifyPreferredElements() {
    const preferred = {};
    const underused = [];
    
    // 分析各元素的偏好度
    for (const [key, pattern] of this.behaviorPatterns) {
      const [type, element] = key.split(':');
      
      // 计算偏好度（基于交互频率和最近交互时间）
      const now = Date.now();
      const timeSinceLastInteraction = now - pattern.lastInteraction;
      const recencyScore = Math.max(0, 1 - timeSinceLastInteraction / (7 * 24 * 60 * 60 * 1000)); // 7天内的交互
      
      const preferenceScore = (pattern.count / this.sessionStats.interactions) * 0.7 + recencyScore * 0.3;
      
      if (!preferred[element]) {
        preferred[element] = 0;
      }
      preferred[element] += preferenceScore;
    }
    
    // 识别使用不足的元素
    for (const [element, score] of Object.entries(preferred)) {
      if (score < 0.1) {
        underused.push(element);
      }
    }
    
    return {
      preferred,
      underused
    };
  }

  /**
   * 识别使用路径
   */
  identifyUsagePaths() {
    const paths = [];
    const pathCounts = {};
    
    // 分析常见的使用路径
    for (const [key, pattern] of this.behaviorPatterns) {
      const [type, element] = key.split(':');
      
      // 获取最近的上下文
      const recentContexts = pattern.contexts.slice(-5);
      
      for (const context of recentContexts) {
        if (context.previousElement) {
          const path = `${context.previousElement} -> ${element}`;
          
          if (!pathCounts[path]) {
            pathCounts[path] = 0;
          }
          pathCounts[path]++;
        }
      }
    }
    
    // 识别常见路径
    for (const [path, count] of Object.entries(pathCounts)) {
      if (count >= 3) {
        paths.push({
          path,
          count,
          elements: path.split(' -> ')
        });
      }
    }
    
    // 按使用频率排序
    paths.sort((a, b) => b.count - a.count);
    
    return {
      common: paths.slice(0, 5), // 前5个最常见路径
      all: paths
    };
  }

  /**
   * 识别时间模式
   */
  identifyTimePatterns() {
    const hourCounts = new Array(24).fill(0);
    const dayCounts = new Array(7).fill(0);
    
    // 统计各时间段的使用频率
    for (const [key, pattern] of this.behaviorPatterns) {
      for (const context of pattern.contexts) {
        if (context.timestamp) {
          const date = new Date(context.timestamp);
          const hour = date.getHours();
          const day = date.getDay();
          
          hourCounts[hour]++;
          dayCounts[day]++;
        }
      }
    }
    
    // 识别工作时间
    const workingHours = [];
    for (let i = 9; i <= 17; i++) {
      if (hourCounts[i] > 0) {
        workingHours.push(i);
      }
    }
    
    // 识别活跃日
    const activeDays = [];
    for (let i = 0; i < 7; i++) {
      if (dayCounts[i] > 0) {
        activeDays.push(i);
      }
    }
    
    return {
      hourlyDistribution: hourCounts,
      dailyDistribution: dayCounts,
      workingHours: workingHours.length > 0 ? `${workingHours[0]}:00-${workingHours[workingHours.length - 1] + 1}:00` : null,
      activeDays
    };
  }

  /**
   * 计算效率指标
   */
  calculateEfficiencyMetrics() {
    // 在实际应用中，这里会计算各种效率指标
    // 这里只是一个示例实现
    
    const metrics = {
      averageTaskCompletionTime: 0, // 平均任务完成时间
      clickEfficiency: 0, // 点击效率
      navigationEfficiency: 0, // 导航效率
      errorRate: 0, // 错误率
      lowEfficiencyAreas: [] // 低效率区域
    };
    
    // 识别低效率区域（示例）
    for (const [key, pattern] of this.behaviorPatterns) {
      const [type, element] = key.split(':');
      
      // 如果某个元素的错误交互较多，标记为低效率区域
      const errorContexts = pattern.contexts.filter(c => c.error === true);
      if (errorContexts.length > pattern.count * 0.3) {
        metrics.lowEfficiencyAreas.push(element);
      }
    }
    
    return metrics;
  }

  /**
   * 清理资源
   */
  cleanup() {
    if (this.behaviorAnalysisInterval) {
      clearInterval(this.behaviorAnalysisInterval);
    }
    
    if (this.adaptationCheckInterval) {
      clearInterval(this.adaptationCheckInterval);
    }
    
    this.initialized = false;
    this.emit('ui:cleanup');
  }
  
  /**
   * 销毁管理器
   */
  async destroy() {
    // 调用清理方法
    this.cleanup();
    
    // 清理所有事件监听器
    this.removeAllListeners();
    
    // 清空数据
    this.adaptationHistory = [];
    this.userPreferences.clear();
    this.behaviorPatterns.clear();
    
    console.log('自适应UI管理器已销毁');
  }
}