/**
 * 页面AI集成服务 - 为各个页面提供AI功能
 */

import { callQwenModel, AI_ASSISTANTS } from '../services/AIService';

// 扩展Window接口以包含我们的调试函数
declare global {
  interface Window {
    logAIDebug?: (type: 'request' | 'response' | 'error', data: any, endpoint?: string, method?: string, status?: number) => void;
  }
}

// 调试日志函数
const logDebug = (type: 'request' | 'response' | 'error', data: any, endpoint?: string, method?: string, status?: number) => {
  // 尝试使用全局调试函数，如果不存在则使用console
  if (typeof window !== 'undefined' && window.logAIDebug) {
    window.logAIDebug(type, data, endpoint, method, status);
  } else {
    console.log(`PageAI Debug [${type}]:`, data);
  }
};

// 页面类型定义
export type PageType = 
  | 'tasks' 
  | 'dashboard' 
  | 'emotions' 
  | 'pomodoro' 
  | 'social' 
  | 'lifeMap' 
  | 'futureLetter' 
  | 'aiAssistant';

// 页面数据接口
export interface PageData {
  pageType: PageType;
  data: any;
  userContext?: {
    currentMood?: string;
    recentActivities?: string[];
    goals?: string[];
    preferences?: Record<string, any>;
  };
}

// AI提醒接口
export interface AIReminder {
  id: string;
  type: 'insight' | 'suggestion' | 'warning' | 'encouragement';
  title: string;
  content: string;
  priority: 'low' | 'medium' | 'high';
  actionable: boolean;
  actions?: string[];
  timestamp: string;
  pageType: PageType;
}

// AI问答接口
export interface AIQA {
  id: string;
  question: string;
  answer: string;
  context: any;
  timestamp: string;
  pageType: PageType;
  relatedData?: any;
}

/**
 * 页面AI集成服务类
 */
export class PageAIIntegrationService {
  private static instance: PageAIIntegrationService;
  private reminders: Map<PageType, AIReminder[]> = new Map();
  private qaHistory: Map<PageType, AIQA[]> = new Map();

  private constructor() {
    // 初始化各页面的提醒和问答历史
    this.initializePageData();
  }

  /**
   * 获取单例实例
   */
  public static getInstance(): PageAIIntegrationService {
    if (!PageAIIntegrationService.instance) {
      PageAIIntegrationService.instance = new PageAIIntegrationService();
    }
    return PageAIIntegrationService.instance;
  }

  /**
   * 初始化页面数据
   */
  private initializePageData(): void {
    const pageTypes: PageType[] = ['tasks', 'dashboard', 'emotions', 'pomodoro', 'social', 'lifeMap', 'futureLetter', 'aiAssistant'];
    
    pageTypes.forEach(pageType => {
      this.reminders.set(pageType, []);
      this.qaHistory.set(pageType, []);
    });
  }

  /**
   * 基于页面数据生成AI提醒
   */
  public async generatePageReminders(pageData: PageData): Promise<AIReminder[]> {
    const { pageType, data, userContext } = pageData;
    
    try {
      // 根据页面类型选择合适的AI助手
      const assistantId = this.getAssistantForPage(pageType);
      
      // 构建提示词
      const prompt = this.buildReminderPrompt(pageType, data, userContext);
      
      // 记录请求调试信息
      if (window.logAIDebug) {
        window.logAIDebug('request', {
          pageType,
          assistant: assistantId,
          prompt,
          data,
          userContext
        }, 'generateReminder', 'POST');
      }
      
      // 调用AI模型
      const response = await callQwenModel(prompt, assistantId);
      
      // 记录响应调试信息
      if (window.logAIDebug) {
        window.logAIDebug('response', {
          response,
          pageType,
          assistant: assistantId
        }, 'generateReminder', 'POST', response?.success ? 200 : 500);
      }
      
      // 解析AI响应为提醒对象
      const reminders = this.parseReminderResponse(response.content, pageType);
      
      // 记录解析后的提醒
      logDebug('response', { parsedReminders: reminders }, 'PageAIIntegrationService.generatePageReminders');
      
      // 保存提醒
      this.reminders.set(pageType, reminders);
      
      return reminders;
    } catch (error) {
      // 记录错误调试信息
      logDebug('error', {
        message: error instanceof Error ? error.message : '未知错误',
        stack: error instanceof Error ? error.stack : undefined,
        pageType
      }, 'PageAIIntegrationService.generatePageReminders');
      
      console.error(`生成${pageType}页面AI提醒时出错:`, error);
      return this.getDefaultReminders(pageType);
    }
  }

  /**
   * 基于页面数据回答用户问题
   */
  public async answerPageQuestion(
    pageData: PageData, 
    question: string
  ): Promise<AIQA> {
    const { pageType, data, userContext } = pageData;
    
    try {
      // 根据页面类型选择合适的AI助手
      const assistantId = this.getAssistantForPage(pageType);
      
      // 构建提示词
      const prompt = this.buildQAPrompt(pageType, data, userContext, question);
      
      // 调用AI模型
      const response = await callQwenModel(prompt, assistantId);
      
      // 创建问答对象
      const qa: AIQA = {
        id: `qa-${Date.now()}`,
        question,
        answer: response.content,
        context: data,
        timestamp: new Date().toISOString(),
        pageType,
        relatedData: this.extractRelatedData(data, question)
      };
      
      // 保存问答历史
      const history = this.qaHistory.get(pageType) || [];
      history.push(qa);
      this.qaHistory.set(pageType, history);
      
      return qa;
    } catch (error) {
      console.error(`回答${pageType}页面问题时出错:`, error);
      return {
        id: `qa-error-${Date.now()}`,
        question,
        answer: '抱歉，我现在无法回答您的问题。请稍后再试。',
        context: data,
        timestamp: new Date().toISOString(),
        pageType
      };
    }
  }

  /**
   * 获取页面提醒
   */
  public getPageReminders(pageType: PageType): AIReminder[] {
    return this.reminders.get(pageType) || [];
  }

  /**
   * 获取页面问答历史
   */
  public getPageQAHistory(pageType: PageType): AIQA[] {
    return this.qaHistory.get(pageType) || [];
  }

  /**
   * 根据页面类型获取合适的AI助手
   */
  private getAssistantForPage(pageType: PageType): string {
    switch (pageType) {
      case 'tasks':
        return 'productivity-coach';
      case 'emotions':
        return 'emotion-companion';
      case 'pomodoro':
        return 'productivity-coach';
      case 'social':
        return 'emotion-companion';
      case 'lifeMap':
      case 'futureLetter':
        return 'creative-partner';
      case 'dashboard':
        return 'data-analyst';
      case 'aiAssistant':
      default:
        return 'productivity-coach';
    }
  }

  /**
   * 格式化数据，使提供给AI的数据更具体、结构化
   */
  private formatDataForAI(pageType: PageType, data: any): string {
    let formattedData = '';
    
    switch (pageType) {
      case 'pomodoro':
        formattedData = this.formatPomodoroData(data);
        break;
      case 'tasks':
        formattedData = this.formatTasksData(data);
        break;
      case 'mood':
        formattedData = this.formatMoodData(data);
        break;
      case 'social':
        formattedData = this.formatSocialData(data);
        break;
      case 'lifeMap':
        formattedData = this.formatLifeMapData(data);
        break;
      case 'futureLetter':
        formattedData = this.formatFutureLetterData(data);
        break;
      case 'dashboard':
        formattedData = this.formatDashboardData(data);
        break;
      default:
        formattedData = JSON.stringify(data, null, 2);
    }
    
    return formattedData;
  }

  /**
   * 格式化番茄钟数据
   */
  private formatPomodoroData(data: any): string {
    const { pomodoroStats, todaySessions, currentSession } = data || {};
    
    let formatted = '番茄钟专注数据：\n';
    
    if (pomodoroStats) {
      formatted += `- 今日已完成专注时段：${pomodoroStats.todayCompleted || 0}个\n`;
      formatted += `- 本周已完成专注时段：${pomodoroStats.weekCompleted || 0}个\n`;
      formatted += `- 本月已完成专注时段：${pomodoroStats.monthCompleted || 0}个\n`;
      formatted += `- 总专注时长：${pomodoroStats.totalFocusTime || 0}分钟\n`;
      formatted += `- 平均专注时长：${pomodoroStats.averageSessionLength || 0}分钟\n`;
    }
    
    if (todaySessions && todaySessions.length > 0) {
      formatted += '\n今日专注时段详情：\n';
      todaySessions.forEach((session: any, index: number) => {
        formatted += `  ${index + 1}. ${session.startTime || '未知时间'} - ${session.duration || 0}分钟 - ${session.task || '无关联任务'}\n`;
      });
    }
    
    if (currentSession) {
      formatted += `\n当前专注状态：${currentSession.isActive ? '进行中' : '未开始'}\n`;
      if (currentSession.isActive) {
        formatted += `- 当前任务：${currentSession.task || '无'}\n`;
        formatted += `- 已用时：${currentSession.elapsedTime || 0}分钟\n`;
        formatted += `- 预计总时长：${currentSession.duration || 0}分钟\n`;
      }
    }
    
    return formatted;
  }

  /**
   * 格式化任务数据
   */
  private formatTasksData(data: any): string {
    const { tasks, todayTasks, highPriorityTasks, completedTasks } = data || {};
    
    let formatted = '任务管理数据：\n';
    
    if (tasks) {
      formatted += `- 总任务数：${tasks.length || 0}个\n`;
      formatted += `- 今日任务数：${todayTasks ? todayTasks.length : 0}个\n`;
      formatted += `- 高优先级任务数：${highPriorityTasks ? highPriorityTasks.length : 0}个\n`;
      formatted += `- 已完成任务数：${completedTasks ? completedTasks.length : 0}个\n`;
    }
    
    if (highPriorityTasks && highPriorityTasks.length > 0) {
      formatted += '\n高优先级任务：\n';
      highPriorityTasks.forEach((task: any, index: number) => {
        formatted += `  ${index + 1}. ${task.title || '无标题'} - ${task.status || '未知状态'} - ${task.dueDate || '无截止日期'}\n`;
      });
    }
    
    if (todayTasks && todayTasks.length > 0) {
      formatted += '\n今日任务：\n';
      todayTasks.forEach((task: any, index: number) => {
        formatted += `  ${index + 1}. ${task.title || '无标题'} - ${task.status || '未知状态'} - ${task.priority || '无优先级'}\n`;
      });
    }
    
    return formatted;
  }

  /**
   * 格式化情绪数据
   */
  private formatMoodData(data: any): string {
    const { moodEntries, recentMoods, moodTrend, moodPatterns } = data || {};
    
    let formatted = '情绪监测数据：\n';
    
    if (moodEntries) {
      formatted += `- 情绪记录总数：${moodEntries.length || 0}条\n`;
    }
    
    if (recentMoods && recentMoods.length > 0) {
      formatted += `- 最近情绪记录：${recentMoods.length}条\n`;
      recentMoods.slice(0, 3).forEach((entry: any, index: number) => {
        formatted += `  ${index + 1}. ${entry.date || '未知日期'} - ${entry.mood || '未知情绪'} - ${entry.note || '无备注'}\n`;
      });
    }
    
    if (moodTrend) {
      formatted += `- 情绪趋势：${moodTrend.trend || '未知'} (${moodTrend.description || '无描述'})\n`;
    }
    
    if (moodPatterns) {
      formatted += `- 情绪模式：${moodPatterns.pattern || '未知'}\n`;
      formatted += `- 最常见情绪：${moodPatterns.mostCommon || '未知'}\n`;
    }
    
    return formatted;
  }

  /**
   * 格式化社交数据
   */
  private formatSocialData(data: any): string {
    const { contacts, interactions, recentInteractions } = data || {};
    
    let formatted = '社交网络数据：\n';
    
    if (contacts) {
      formatted += `- 联系人总数：${contacts.length || 0}人\n`;
    }
    
    if (interactions) {
      formatted += `- 互动记录总数：${interactions.length || 0}条\n`;
    }
    
    if (recentInteractions && recentInteractions.length > 0) {
      formatted += '\n最近互动：\n';
      recentInteractions.slice(0, 3).forEach((interaction: any, index: number) => {
        formatted += `  ${index + 1}. ${interaction.contact || '未知联系人'} - ${interaction.type || '未知类型'} - ${interaction.date || '未知日期'}\n`;
      });
    }
    
    return formatted;
  }

  /**
   * 格式化人生地图数据
   */
  private formatLifeMapData(data: any): string {
    const { events, milestones, goals, memories, recentEvents, upcomingEvents } = data || {};
    
    let formatted = '人生地图数据：\n';
    
    if (events) {
      formatted += `- 人生事件总数：${events.length || 0}个\n`;
    }
    
    if (milestones) {
      formatted += `- 里程碑总数：${milestones.length || 0}个\n`;
    }
    
    if (goals) {
      formatted += `- 目标总数：${goals.length || 0}个\n`;
      
      // 按状态分类目标
      const activeGoals = goals.filter((g: any) => g.status === 'active');
      const completedGoals = goals.filter((g: any) => g.status === 'completed');
      const pausedGoals = goals.filter((g: any) => g.status === 'paused');
      
      formatted += `  - 进行中目标：${activeGoals.length}个\n`;
      formatted += `  - 已完成目标：${completedGoals.length}个\n`;
      formatted += `  - 暂停目标：${pausedGoals.length}个\n`;
      
      if (activeGoals.length > 0) {
        formatted += '\n进行中的目标：\n';
        activeGoals.slice(0, 3).forEach((goal: any, index: number) => {
          formatted += `  ${index + 1}. ${goal.title || '无标题'} - ${goal.category || '未分类'} - 进度：${goal.progress || 0}%\n`;
        });
      }
    }
    
    if (memories) {
      formatted += `- 记忆总数：${memories.length || 0}条\n`;
    }
    
    if (recentEvents && recentEvents.length > 0) {
      formatted += '\n最近事件：\n';
      recentEvents.slice(0, 3).forEach((event: any, index: number) => {
        formatted += `  ${index + 1}. ${event.title || '无标题'} - ${event.date || '未知日期'} - ${event.type || '未知类型'}\n`;
        if (event.emotion) {
          formatted += `     情感标注：${event.emotion}\n`;
        }
        if (event.lesson) {
          formatted += `     教训/收获：${event.lesson}\n`;
        }
      });
    }
    
    if (upcomingEvents && upcomingEvents.length > 0) {
      formatted += '\n即将到来的事件：\n';
      upcomingEvents.slice(0, 3).forEach((event: any, index: number) => {
        formatted += `  ${index + 1}. ${event.title || '无标题'} - ${event.date || '未知日期'} - ${event.type || '未知类型'}\n`;
      });
    }
    
    return formatted;
  }

  /**
   * 格式化未来信件数据
   */
  private formatFutureLetterData(data: any): string {
    const { letters, sentLetters, draftLetters } = data || {};
    
    let formatted = '未来信件数据：\n';
    
    if (letters) {
      formatted += `- 信件总数：${letters.length || 0}封\n`;
    }
    
    if (sentLetters) {
      formatted += `- 已发送信件：${sentLetters.length || 0}封\n`;
    }
    
    if (draftLetters) {
      formatted += `- 草稿信件：${draftLetters.length || 0}封\n`;
    }
    
    return formatted;
  }

  /**
   * 格式化仪表板数据
   */
  private formatDashboardData(data: any): string {
    const { overview, stats, recentActivities } = data || {};
    
    let formatted = '仪表板数据：\n';
    
    if (overview) {
      formatted += `- 用户活跃度：${overview.activity || '未知'}\n`;
      formatted += `- 最近登录：${overview.lastLogin || '未知'}\n`;
    }
    
    if (stats) {
      formatted += `- 任务完成率：${stats.taskCompletionRate || 0}%\n`;
      formatted += `- 专注时长：${stats.focusTime || 0}分钟\n`;
      formatted += `- 情绪记录数：${stats.moodEntries || 0}条\n`;
    }
    
    if (recentActivities && recentActivities.length > 0) {
      formatted += '\n最近活动：\n';
      recentActivities.slice(0, 3).forEach((activity: any, index: number) => {
        formatted += `  ${index + 1}. ${activity.type || '未知类型'} - ${activity.date || '未知日期'}\n`;
      });
    }
    
    return formatted;
  }

  /**
   * 构建生成提醒的提示词
   */
  private buildReminderPrompt(
    pageType: PageType, 
    data: any, 
    userContext?: any
  ): string {
    // 根据页面类型提取和格式化数据，使提供给AI的数据更具体、结构化
    const formattedData = this.formatDataForAI(pageType, data);
    
    let prompt = `嘿，我正在查看用户的${this.getPageTypeName(pageType)}数据，想请你帮忙生成1个贴心又实用的智能提醒。`;
    
    if (userContext) {
      prompt += `\n\n关于用户的一些情况：${JSON.stringify(userContext)}`;
    }
    
    prompt += `\n\n当前页面结构化数据：\n${formattedData}`;
    
    prompt += `
    
请以JSON格式返回一个提醒对象，但最重要的是要让提醒听起来像朋友在说话，而不是机器在执行命令！

提醒包含这些字段:
- type: 提醒类型 ('insight', 'suggestion', 'warning', 'encouragement')
- title: 用亲切自然的语言写提醒标题
- content: 提醒内容，请用口语化、温暖的表达方式，就像朋友在旁边提醒一样
- priority: 优先级 ('low', 'medium', 'high')
- actionable: 是否可操作
- actions: 可操作项列表(如果actionable为true)

请记住：
1. 用"你"而不是"用户"
2. 多用"我觉得"、"建议你"、"要不要试试"这样的表达
3. 避免生硬的指令式语言
4. 可以适当加入一些表情符号或轻松的语气词
5. 让内容看起来是真正关心用户，而不是完成任务
6. 只返回一个最重要的提醒，不要返回多个
7. 基于提供的具体数据生成有针对性的提醒，而不是泛泛而谈

举个例子，不要说"用户应该完成任务"，而要说"我看到你还有几个任务没完成，要不要先处理那个紧急的？"`;
    
    return prompt;
  }

  /**
   * 构建回答问题的提示词
   */
  private buildQAPrompt(
    pageType: PageType, 
    data: any, 
    userContext: any,
    question: string
  ): string {
    let prompt = `基于以下${this.getPageTypeName(pageType)}数据，回答用户的问题。`;
    
    if (userContext) {
      prompt += `\n用户背景: ${JSON.stringify(userContext)}`;
    }
    
    prompt += `\n页面数据: ${JSON.stringify(data)}`;
    prompt += `\n用户问题: ${question}`;
    
    prompt += `
    
请提供准确、有用的回答，并尽可能引用页面数据中的具体信息来支持你的回答。如果问题与页面数据无关，请礼貌地说明并提供一般性建议。`;
    
    return prompt;
  }

  /**
   * 解析AI响应为提醒对象
   */
  private parseReminderResponse(response: string, pageType: PageType): AIReminder[] {
    try {
      // 尝试直接解析JSON响应
      try {
        const remindersData = JSON.parse(response);
        
        // 处理单个提醒对象的情况
        if (!Array.isArray(remindersData) && typeof remindersData === 'object') {
          const reminder = remindersData;
          return [{
            id: `reminder-${pageType}-${Date.now()}`,
            type: reminder.type || 'suggestion',
            title: reminder.title || '智能提醒',
            content: reminder.content || '',
            priority: reminder.priority || 'medium',
            actionable: reminder.actionable || false,
            actions: reminder.actions || [],
            timestamp: new Date().toISOString(),
            pageType
          }];
        }
        
        if (Array.isArray(remindersData)) {
          // 只返回第一个提醒卡片
          const firstReminder = remindersData[0];
          if (firstReminder) {
            return [{
              id: `reminder-${pageType}-${Date.now()}`,
              type: firstReminder.type || 'suggestion',
              title: firstReminder.title || '智能提醒',
              content: firstReminder.content || '',
              priority: firstReminder.priority || 'medium',
              actionable: firstReminder.actionable || false,
              actions: firstReminder.actions || [],
              timestamp: new Date().toISOString(),
              pageType
            }];
          }
        }
      } catch (jsonError) {
        console.warn('无法直接解析AI提醒响应为JSON，尝试提取JSON部分:', jsonError);
      }
      
      // 尝试从响应中提取JSON部分（处理AI返回的包含```json标记的情况）
      const jsonMatch = response.match(/```json\s*([\s\S]*?)\s*```/);
      if (jsonMatch && jsonMatch[1]) {
        try {
          const remindersData = JSON.parse(jsonMatch[1]);
          
          // 处理单个提醒对象的情况
          if (!Array.isArray(remindersData) && typeof remindersData === 'object') {
            const reminder = remindersData;
            return [{
              id: `reminder-${pageType}-${Date.now()}`,
              type: reminder.type || 'suggestion',
              title: reminder.title || '智能提醒',
              content: reminder.content || '',
              priority: reminder.priority || 'medium',
              actionable: reminder.actionable || false,
              actions: reminder.actions || [],
              timestamp: new Date().toISOString(),
              pageType
            }];
          }
          
          if (Array.isArray(remindersData)) {
            // 只返回第一个提醒卡片
            const firstReminder = remindersData[0];
            if (firstReminder) {
              return [{
                id: `reminder-${pageType}-${Date.now()}`,
                type: firstReminder.type || 'suggestion',
                title: firstReminder.title || '智能提醒',
                content: firstReminder.content || '',
                priority: firstReminder.priority || 'medium',
                actionable: firstReminder.actionable || false,
                actions: firstReminder.actions || [],
                timestamp: new Date().toISOString(),
                pageType
              }];
            }
          }
        } catch (extractedJsonError) {
          console.warn('无法解析提取的JSON部分:', extractedJsonError);
        }
      }
      
      // 尝试查找JSON对象（不包含在代码块中的情况）
      const jsonObjectMatch = response.match(/\{[\s\S]*?\}/);
      if (jsonObjectMatch) {
        try {
          const reminder = JSON.parse(jsonObjectMatch[0]);
          return [{
            id: `reminder-${pageType}-${Date.now()}`,
            type: reminder.type || 'suggestion',
            title: reminder.title || '智能提醒',
            content: reminder.content || '',
            priority: reminder.priority || 'medium',
            actionable: reminder.actionable || false,
            actions: reminder.actions || [],
            timestamp: new Date().toISOString(),
            pageType
          }];
        } catch (jsonObjectError) {
          console.warn('无法解析JSON对象:', jsonObjectError);
        }
      }
      
      // 如果JSON解析失败，尝试从文本中提取提醒信息
      console.warn('JSON解析失败，尝试从文本中提取提醒信息');
      
      // 按行分割响应，尝试识别提醒内容
      const lines = response.split('\n').filter(line => line.trim());
      const reminders: AIReminder[] = [];
      
      // 查找可能的提醒模式
      let currentReminder: Partial<AIReminder> | null = null;
      
      for (const line of lines) {
        const trimmedLine = line.trim();
        
        // 跳过代码块标记
        if (trimmedLine.startsWith('```')) continue;
        
        // 尝试识别标题行（通常包含"提醒"、"建议"等关键词）
        if (trimmedLine.includes('标题') || trimmedLine.includes('提醒') || trimmedLine.includes('建议')) {
          // 如果已有当前提醒，先保存
          if (currentReminder && currentReminder.title) {
            reminders.push(this.createReminderFromPartial(currentReminder, pageType, reminders.length));
          }
          
          // 开始新提醒
          currentReminder = {
            title: trimmedLine.replace(/^["']|["']$/g, '').replace(/^(标题|提醒|建议)[:：]\s*/, ''),
            type: 'suggestion',
            priority: 'medium',
            actionable: false
          };
        }
        // 尝试识别内容行
        else if (currentReminder && trimmedLine.includes('内容')) {
          currentReminder.content = trimmedLine.replace(/^["']|["']$/g, '').replace(/^(内容)[:：]\s*/, '');
        }
        // 尝试识别类型行
        else if (currentReminder && (trimmedLine.includes('type') || trimmedLine.includes('类型'))) {
          const typeMatch = trimmedLine.match(/(type|类型)[:：]\s*["']?(\w+)["']?/);
          if (typeMatch && ['insight', 'suggestion', 'warning', 'encouragement'].includes(typeMatch[2])) {
            currentReminder.type = typeMatch[2] as 'insight' | 'suggestion' | 'warning' | 'encouragement';
          }
        }
        // 尝试识别优先级行
        else if (currentReminder && (trimmedLine.includes('priority') || trimmedLine.includes('优先级'))) {
          const priorityMatch = trimmedLine.match(/(priority|优先级)[:：]\s*["']?(\w+)["']?/);
          if (priorityMatch && ['low', 'medium', 'high'].includes(priorityMatch[2])) {
            currentReminder.priority = priorityMatch[2] as 'low' | 'medium' | 'high';
          }
        }
        // 如果当前行看起来像是一个完整的提醒（包含引号），尝试解析
        else if (trimmedLine.includes('"title"') || trimmedLine.includes("'title'")) {
          // 如果已有当前提醒，先保存
          if (currentReminder && currentReminder.title) {
            reminders.push(this.createReminderFromPartial(currentReminder, pageType, reminders.length));
          }
          
          // 尝试解析这一行中的JSON对象
          try {
            const objMatch = trimmedLine.match(/\{[^}]*\}/);
            if (objMatch) {
              const obj = JSON.parse(objMatch[0]);
              currentReminder = obj;
            }
          } catch (e) {
            // 忽略解析错误，继续处理下一行
          }
        }
        // 如果没有当前提醒，且当前行不为空，尝试创建一个简单的提醒
        else if (!currentReminder && trimmedLine.length > 10) {
          currentReminder = {
            title: trimmedLine.substring(0, 30),
            content: trimmedLine,
            type: 'suggestion',
            priority: 'medium',
            actionable: false
          };
        }
      }
      
      // 保存最后一个提醒
      if (currentReminder && currentReminder.title) {
        reminders.push(this.createReminderFromPartial(currentReminder, pageType, reminders.length));
      }
      
      // 如果成功提取了至少一个提醒，返回它们
      if (reminders.length > 0) {
        console.log(`成功从文本中提取了 ${reminders.length} 个提醒`);
        return reminders;
      }
      
      // 如果所有方法都失败，使用整个响应作为单个提醒的内容
      console.warn('无法从响应中提取结构化提醒，将整个响应作为单个提醒');
      return [{
        id: `reminder-${pageType}-${Date.now()}-0`,
        type: 'suggestion',
        title: 'AI智能提醒',
        content: response.length > 200 ? response.substring(0, 200) + '...' : response,
        priority: 'medium',
        actionable: false,
        timestamp: new Date().toISOString(),
        pageType
      }];
    } catch (error) {
      console.error('解析AI提醒响应时出错:', error);
    }
    
    // 如果所有方法都失败，返回默认提醒
    return this.getDefaultReminders(pageType);
  }
  
  /**
   * 从部分提醒对象创建完整的提醒对象
   */
  private createReminderFromPartial(
    partial: Partial<AIReminder>, 
    pageType: PageType, 
    index: number
  ): AIReminder {
    return {
      id: `reminder-${pageType}-${Date.now()}-${index}`,
      type: partial.type || 'suggestion',
      title: partial.title || '智能提醒',
      content: partial.content || '',
      priority: partial.priority || 'medium',
      actionable: partial.actionable || false,
      actions: partial.actions || [],
      timestamp: new Date().toISOString(),
      pageType
    };
  }

  /**
   * 获取默认提醒
   */
  private getDefaultReminders(pageType: PageType): AIReminder[] {
    const timestamp = new Date().toISOString();
    
    switch (pageType) {
      case 'tasks':
        return [
          {
            id: `reminder-tasks-${Date.now()}-1`,
            type: 'suggestion',
            title: '先处理重要的任务吧！',
            content: '我发现你还有几个任务没完成，要不要先处理那个紧急的？这样你会感觉更轻松一些～',
            priority: 'medium',
            actionable: true,
            actions: ['查看高优先级任务', '调整任务时间'],
            timestamp,
            pageType
          }
        ];
      
      case 'emotions':
        return [
          {
            id: `reminder-emotions-${Date.now()}-1`,
            type: 'insight',
            title: '今天心情怎么样？',
            content: '记录一下现在的心情吧，这样以后回头看会很有意思的！我发现坚持记录情绪的人，对自己了解会更深哦～',
            priority: 'medium',
            actionable: true,
            actions: ['记录当前情绪', '查看情绪趋势'],
            timestamp,
            pageType
          }
        ];
      
      case 'pomodoro':
        return [
          {
            id: `reminder-pomodoro-${Date.now()}-1`,
            type: 'suggestion',
            title: '来个番茄钟吧！',
            content: '要不要试试番茄工作法？25分钟专注工作，5分钟休息，这样效率会更高哦！我已经帮你准备好了～',
            priority: 'medium',
            actionable: true,
            actions: ['开始番茄钟', '查看工作统计'],
            timestamp,
            pageType
          }
        ];
      
      default:
        return [
          {
            id: `reminder-${pageType}-${Date.now()}-1`,
            type: 'suggestion',
            title: '发现新功能！',
            content: '我注意到你可能还没试过这个功能，要不要探索一下？说不定会有惊喜呢！',
            priority: 'medium',
            actionable: false,
            timestamp,
            pageType
          }
        ];
    }
  }

  /**
   * 提取与问题相关的数据
   */
  private extractRelatedData(data: any, question: string): any {
    // 简单实现：返回所有数据
    // 在实际应用中，可以根据问题关键词提取更相关的数据
    return data;
  }

  /**
   * 获取页面类型名称
   */
  private getPageTypeName(pageType: PageType): string {
    switch (pageType) {
      case 'tasks':
        return '任务管理';
      case 'dashboard':
        return '系统概览';
      case 'emotions':
        return '情绪监测';
      case 'pomodoro':
        return '番茄钟';
      case 'social':
        return '社交网络';
      case 'lifeMap':
        return '人生地图';
      case 'futureLetter':
        return '未来信件';
      case 'aiAssistant':
        return 'AI助手';
      default:
        return '未知页面';
    }
  }
}

// 导出单例实例
export const pageAIIntegrationService = PageAIIntegrationService.getInstance();