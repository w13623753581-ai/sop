/**
 * 基于算法的提醒生成器 - 在AI不可用时根据用户数据生成智能提醒
 */

import { PageType, AIReminder } from './PageAIIntegrationService';

/**
 * 算法提醒生成器类
 */
export class AlgorithmBasedReminderGenerator {
  /**
   * 生成提醒
   */
  public generateReminders(pageType: PageType, data: any): AIReminder[] {
    switch (pageType) {
      case 'tasks':
        return this.generateTaskReminders(data);
      case 'emotions':
        return this.generateEmotionReminders(data);
      case 'social':
        return this.generateSocialReminders(data);
      case 'lifeMap':
        return this.generateLifeMapReminders(data);
      case 'pomodoro':
        return this.generatePomodoroReminders(data);
      case 'dashboard':
        return this.generateDashboardReminders(data);
      case 'learningPartner':
        return this.generateLearningPartnerReminders(data);
      case 'reading':
      case 'reading-management':
        return this.generateReadingReminders(data);
      case 'habit':
      case 'habit-management':
      case 'habit-tracking':
      case 'habit-goal':
      case 'habit-goals':
        return this.generateHabitReminders(data);
      case 'inbox':
      case 'inbox-free':
        return this.generateInboxReminders(data);
      case 'calendar':
        return this.generateCalendarReminders(data);
      case 'finance':
      case 'finance-hub':
      case 'asset-management':
      case 'financial-management':
        return this.generateFinanceReminders(data);
      case 'happy-things':
        return this.generateHappyThingsReminders(data);
      case 'diary':
      case 'multi-year-diary':
        return this.generateDiaryReminders(data);
      case 'recipe':
      case 'yo-recipe':
        return this.generateRecipeReminders(data);
      case 'fitness':
      case 'fitness-center':
        return this.generateFitnessReminders(data);
      case 'wishlist':
        return this.generateWishlistReminders(data);
      case 'today-task':
        return this.generateTodayTaskReminders(data);
      case 'creative-project':
      case 'creative-projects':
      case 'creative-idea':
        return this.generateCreativeReminders(data);
      case 'course':
      case 'course-management':
      case 'unified-course-management':
        return this.generateCourseReminders(data);
      default:
        return this.generateDefaultReminders(pageType, data);
    }
  }

  /**
   * 生成任务提醒
   */
  private generateTaskReminders(data: any): AIReminder[] {
    const { tasks, stats } = data || {};
    const allTasks = Array.isArray(tasks) ? tasks : [];
    const now = new Date();
    const reminders: AIReminder[] = [];

    // 检查逾期任务
    const overdueTasks = allTasks.filter(task => {
      if (!task.dueDate) return false;
      const taskDate = new Date(task.dueDate);
      return taskDate < now && task.status !== 'completed';
    });

    if (overdueTasks.length > 0) {
      reminders.push({
        id: `reminder-tasks-${Date.now()}-overdue`,
        type: 'warning',
        title: `你有 ${overdueTasks.length} 个任务已逾期！`,
        content: `请尽快处理这些逾期任务，避免影响你的计划进度。`,
        priority: 'high',
        actionable: true,
        actions: ['查看逾期任务', '调整任务截止日期'],
        timestamp: new Date().toISOString(),
        pageType: 'tasks'
      });
    }

    // 检查高优先级任务
    const highPriorityTasks = allTasks.filter(task => task.priority === 3 && task.status !== 'completed');
    if (highPriorityTasks.length > 0) {
      reminders.push({
        id: `reminder-tasks-${Date.now()}-high-priority`,
        type: 'suggestion',
        title: `你有 ${highPriorityTasks.length} 个高优先级任务待处理`,
        content: `建议你优先处理这些高优先级任务，它们对你的目标实现非常重要。`,
        priority: 'medium',
        actionable: true,
        actions: ['查看高优先级任务', '开始处理'],
        timestamp: new Date().toISOString(),
        pageType: 'tasks'
      });
    }

    // 检查任务完成率
    const completionRate = stats?.completionRate || 0;
    if (completionRate < 50 && allTasks.length > 0) {
      reminders.push({
        id: `reminder-tasks-${Date.now()}-low-completion`,
        type: 'encouragement',
        title: `你的任务完成率为 ${completionRate}%`,
        content: `不要灰心，继续努力！建议你分解大任务，从小目标开始逐步完成。`,
        priority: 'low',
        actionable: true,
        actions: ['查看任务分析', '调整计划'],
        timestamp: new Date().toISOString(),
        pageType: 'tasks'
      });
    }

    // 检查今日任务
    const today = new Date();
    const todayTasks = allTasks.filter(task => {
      if (!task.dueDate) return false;
      const taskDate = new Date(task.dueDate);
      return taskDate.toDateString() === today.toDateString() && task.status !== 'completed';
    });

    if (todayTasks.length > 0) {
      reminders.push({
        id: `reminder-tasks-${Date.now()}-today`,
        type: 'insight',
        title: `今天你有 ${todayTasks.length} 个任务要完成`,
        content: `合理安排时间，祝你今天一切顺利！`,
        priority: 'medium',
        actionable: true,
        actions: ['查看今日任务', '开始工作'],
        timestamp: new Date().toISOString(),
        pageType: 'tasks'
      });
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultTaskReminder()];
  }

  /**
   * 生成情绪提醒
   */
  private generateEmotionReminders(data: any): AIReminder[] {
    const { moodEntries, recentMoods, moodTrend } = data || {};
    const allMoods = Array.isArray(moodEntries) ? moodEntries : Array.isArray(recentMoods) ? recentMoods : [];
    const reminders: AIReminder[] = [];

    // 检查是否很久没有记录情绪
    if (allMoods.length === 0) {
      reminders.push({
        id: `reminder-emotions-${Date.now()}-no-entries`,
        type: 'suggestion',
        title: `你还没有记录过情绪`,
        content: `记录情绪有助于你更好地了解自己，建议你开始记录。`,
        priority: 'medium',
        actionable: true,
        actions: ['记录当前情绪', '查看情绪趋势'],
        timestamp: new Date().toISOString(),
        pageType: 'emotions'
      });
    } else {
      // 检查最近情绪
      const latestMood = allMoods[allMoods.length - 1];
      if (latestMood) {
        if (['angry', 'sad', 'anxious'].includes(latestMood.mood)) {
          reminders.push({
            id: `reminder-emotions-${Date.now()}-negative`,
            type: 'encouragement',
            title: `看起来你最近情绪不太好`,
            content: `情绪是暂时的，建议你做些让自己开心的事情，或者找朋友聊聊天。`,
            priority: 'high',
            actionable: true,
            actions: ['记录当前情绪', '查看情绪调节建议'],
            timestamp: new Date().toISOString(),
            pageType: 'emotions'
          });
        } else if (['happy', 'excited', 'grateful'].includes(latestMood.mood)) {
          reminders.push({
            id: `reminder-emotions-${Date.now()}-positive`,
            type: 'insight',
            title: `看到你心情不错，真替你开心！`,
            content: `保持这种积极的状态，继续享受美好的一天吧！`,
            priority: 'low',
            actionable: true,
            actions: ['记录当前情绪', '分享快乐'],
            timestamp: new Date().toISOString(),
            pageType: 'emotions'
          });
        }
      }
    }

    // 检查情绪趋势
    if (moodTrend && moodTrend.trend === 'declining') {
      reminders.push({
        id: `reminder-emotions-${Date.now()}-declining`,
        type: 'warning',
        title: `你的情绪有下降趋势`,
        content: `注意关注自己的情绪变化，必要时寻求帮助。`,
        priority: 'medium',
        actionable: true,
        actions: ['查看情绪趋势', '寻求支持'],
        timestamp: new Date().toISOString(),
        pageType: 'emotions'
      });
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultEmotionReminder()];
  }

  /**
   * 生成社交提醒
   */
  private generateSocialReminders(data: any): AIReminder[] {
    const { contacts, socialStats } = data || {};
    const allContacts = Array.isArray(contacts) ? contacts : [];
    const reminders: AIReminder[] = [];

    // 检查联系人数量
    if (allContacts.length === 0) {
      reminders.push({
        id: `reminder-social-${Date.now()}-no-contacts`,
        type: 'suggestion',
        title: `你还没有添加任何联系人`,
        content: `建立良好的人际关系对身心健康很重要，建议你开始添加联系人。`,
        priority: 'medium',
        actionable: true,
        actions: ['添加联系人', '导入联系人'],
        timestamp: new Date().toISOString(),
        pageType: 'social'
      });
    } else {
      // 检查互动频率
      const interactionCount = socialStats?.totalInteractions || 0;
      const contactCount = allContacts.length;
      const interactionRate = contactCount > 0 ? interactionCount / contactCount : 0;

      if (interactionRate < 0.5) {
        reminders.push({
          id: `reminder-social-${Date.now()}-low-interaction`,
          type: 'insight',
          title: `你最近社交互动较少`,
          content: `保持与朋友和家人的联系有助于保持良好的心理状态，建议你主动联系他们。`,
          priority: 'low',
          actionable: true,
          actions: ['查看联系人', '发送消息'],
          timestamp: new Date().toISOString(),
          pageType: 'social'
        });
      }
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultSocialReminder()];
  }

  /**
   * 生成人生地图提醒
   */
  private generateLifeMapReminders(data: any): AIReminder[] {
    const { milestones, goals, lifeMapStats } = data || {};
    const allMilestones = Array.isArray(milestones) ? milestones : [];
    const allGoals = Array.isArray(goals) ? goals : [];
    const reminders: AIReminder[] = [];

    // 检查目标进度
    const activeGoals = allGoals.filter(goal => goal.status === 'active');
    if (activeGoals.length > 0) {
      const lowProgressGoals = activeGoals.filter(goal => (goal.progress || 0) < 30);
      if (lowProgressGoals.length > 0) {
        reminders.push({
          id: `reminder-lifeMap-${Date.now()}-low-progress`,
          type: 'suggestion',
          title: `你有 ${lowProgressGoals.length} 个目标进度较低`,
          content: `建议你关注这些目标，制定具体的行动计划来推进它们。`,
          priority: 'medium',
          actionable: true,
          actions: ['查看目标', '制定计划'],
          timestamp: new Date().toISOString(),
          pageType: 'lifeMap'
        });
      }
    }

    // 检查里程碑
    const upcomingMilestones = allMilestones.filter(milestone => {
      if (!milestone.date || milestone.completed) return false;
      const milestoneDate = new Date(milestone.date);
      const now = new Date();
      const diffTime = milestoneDate.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 30;
    });

    if (upcomingMilestones.length > 0) {
      reminders.push({
        id: `reminder-lifeMap-${Date.now()}-upcoming-milestone`,
        type: 'warning',
        title: `你有 ${upcomingMilestones.length} 个里程碑即将到来`,
        content: `准备好迎接这些重要时刻了吗？建议你提前规划。`,
        priority: 'high',
        actionable: true,
        actions: ['查看里程碑', '准备庆祝'],
        timestamp: new Date().toISOString(),
        pageType: 'lifeMap'
      });
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultLifeMapReminder()];
  }

  /**
   * 生成番茄钟提醒
   */
  private generatePomodoroReminders(data: any): AIReminder[] {
    const { pomodoroStats, todaySessions, currentSession } = data || {};
    const reminders: AIReminder[] = [];

    // 检查今日专注时长
    const totalFocusTime = pomodoroStats?.totalFocusTime || 0;
    if (totalFocusTime < 30) {
      reminders.push({
        id: `reminder-pomodoro-${Date.now()}-low-focus`,
        type: 'suggestion',
        title: `你今日的专注时间较少`,
        content: `建议你使用番茄工作法来提高工作效率，25分钟专注工作，5分钟休息。`,
        priority: 'medium',
        actionable: true,
        actions: ['开始番茄钟', '查看专注统计'],
        timestamp: new Date().toISOString(),
        pageType: 'pomodoro'
      });
    } else if (totalFocusTime > 240) {
      reminders.push({
        id: `reminder-pomodoro-${Date.now()}-high-focus`,
        type: 'encouragement',
        title: `你今日已经专注了 ${totalFocusTime} 分钟，太棒了！`,
        content: `记得适当休息，保持良好的工作生活平衡。`,
        priority: 'low',
        actionable: true,
        actions: ['查看专注统计', '休息一下'],
        timestamp: new Date().toISOString(),
        pageType: 'pomodoro'
      });
    }

    // 检查当前会话
    if (currentSession && currentSession.isActive) {
      reminders.push({
        id: `reminder-pomodoro-${Date.now()}-active-session`,
        type: 'insight',
        title: `你正在进行专注会话`,
        content: `保持专注，你已经工作了 ${currentSession.elapsedTime || 0} 分钟。`,
        priority: 'medium',
        actionable: true,
        actions: ['继续专注', '结束会话'],
        timestamp: new Date().toISOString(),
        pageType: 'pomodoro'
      });
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultPomodoroReminder()];
  }

  /**
   * 生成仪表板提醒
   */
  private generateDashboardReminders(data: any): AIReminder[] {
    const { overview, stats } = data || {};
    const reminders: AIReminder[] = [];

    // 检查任务完成率
    if (stats && stats.completionRate < 50) {
      reminders.push({
        id: `reminder-dashboard-${Date.now()}-low-completion`,
        type: 'warning',
        title: `你的任务完成率较低`,
        content: `建议你调整工作方式，提高任务完成率。`,
        priority: 'medium',
        actionable: true,
        actions: ['查看任务分析', '调整计划'],
        timestamp: new Date().toISOString(),
        pageType: 'dashboard'
      });
    }

    // 检查活跃度
    if (overview && overview.activity === 'low') {
      reminders.push({
        id: `reminder-dashboard-${Date.now()}-low-activity`,
        type: 'suggestion',
        title: `你的活跃度较低`,
        content: `建议你增加使用频率，充分利用系统的各项功能。`,
        priority: 'low',
        actionable: true,
        actions: ['探索新功能', '查看使用指南'],
        timestamp: new Date().toISOString(),
        pageType: 'dashboard'
      });
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultDashboardReminder()];
  }

  /**
   * 生成学习伴侣提醒
   */
  private generateLearningPartnerReminders(data: any): AIReminder[] {
    const { tasks, taskStats } = data || {};
    const allTasks = Array.isArray(tasks) ? tasks : [];
    const reminders: AIReminder[] = [];

    // 检查学习任务
    const overdueTasks = allTasks.filter(task => {
      if (!task.deadline) return false;
      const taskDate = new Date(task.deadline);
      return taskDate < new Date() && task.status !== 'completed';
    });

    if (overdueTasks.length > 0) {
      reminders.push({
        id: `reminder-learning-${Date.now()}-overdue`,
        type: 'warning',
        title: `你有 ${overdueTasks.length} 个学习任务已逾期`,
        content: `请尽快完成这些学习任务，保持学习进度。`,
        priority: 'high',
        actionable: true,
        actions: ['查看逾期任务', '调整学习计划'],
        timestamp: new Date().toISOString(),
        pageType: 'learningPartner'
      });
    }

    // 检查完成率
    const completionRate = taskStats?.completionRate || 0;
    if (completionRate > 80) {
      reminders.push({
        id: `reminder-learning-${Date.now()}-high-completion`,
        type: 'encouragement',
        title: `你的学习完成率很高，继续保持！`,
        content: `你的努力正在得到回报，继续加油！`,
        priority: 'low',
        actionable: true,
        actions: ['查看学习统计', '设置新目标'],
        timestamp: new Date().toISOString(),
        pageType: 'learningPartner'
      });
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultLearningPartnerReminder()];
  }

  /**
   * 生成默认提醒
   */
  private generateDefaultReminders(pageType: PageType, data: any): AIReminder[] {
    const pageTypeName = this.getPageTypeName(pageType);
    return [{
      id: `reminder-${pageType}-${Date.now()}-default`,
      type: 'insight',
      title: `${pageTypeName}智能提醒`,
      content: `这是基于你在${pageTypeName}页面的数据生成的智能提醒。`,
      priority: 'medium',
      actionable: false,
      timestamp: new Date().toISOString(),
      pageType
    }];
  }

  /**
   * 生成默认任务提醒
   */
  private generateDefaultTaskReminder(): AIReminder {
    return {
      id: `reminder-tasks-${Date.now()}-default`,
      type: 'suggestion',
      title: '开始规划你的任务吧！',
      content: '任务管理有助于提高工作效率，建议你开始添加任务。',
      priority: 'medium',
      actionable: true,
      actions: ['添加任务', '查看任务指南'],
      timestamp: new Date().toISOString(),
      pageType: 'tasks'
    };
  }

  /**
   * 生成默认情绪提醒
   */
  private generateDefaultEmotionReminder(): AIReminder {
    return {
      id: `reminder-emotions-${Date.now()}-default`,
      type: 'encouragement',
      title: '记录情绪，了解自己',
      content: '情绪记录是自我探索的重要工具，建议你每天记录一次。',
      priority: 'low',
      actionable: true,
      actions: ['记录当前情绪', '查看情绪趋势'],
      timestamp: new Date().toISOString(),
      pageType: 'emotions'
    };
  }

  /**
   * 生成默认社交提醒
   */
  private generateDefaultSocialReminder(): AIReminder {
    return {
      id: `reminder-social-${Date.now()}-default`,
      type: 'suggestion',
      title: '建立良好的人际关系',
      content: '社交关系是生活的重要组成部分，建议你保持与他人的联系。',
      priority: 'medium',
      actionable: true,
      actions: ['查看联系人', '发送消息'],
      timestamp: new Date().toISOString(),
      pageType: 'social'
    };
  }

  /**
   * 生成默认人生地图提醒
   */
  private generateDefaultLifeMapReminder(): AIReminder {
    return {
      id: `reminder-lifeMap-${Date.now()}-default`,
      type: 'insight',
      title: '规划你的人生地图',
      content: '人生地图帮助你清晰地看到自己的目标和里程碑，建议你开始规划。',
      priority: 'low',
      actionable: true,
      actions: ['添加目标', '添加里程碑'],
      timestamp: new Date().toISOString(),
      pageType: 'lifeMap'
    };
  }

  /**
   * 生成默认番茄钟提醒
   */
  private generateDefaultPomodoroReminder(): AIReminder {
    return {
      id: `reminder-pomodoro-${Date.now()}-default`,
      type: 'suggestion',
      title: '尝试番茄工作法',
      content: '番茄工作法有助于提高专注度和工作效率，建议你尝试一下。',
      priority: 'medium',
      actionable: true,
      actions: ['开始番茄钟', '查看使用指南'],
      timestamp: new Date().toISOString(),
      pageType: 'pomodoro'
    };
  }

  /**
   * 生成默认仪表板提醒
   */
  private generateDefaultDashboardReminder(): AIReminder {
    return {
      id: `reminder-dashboard-${Date.now()}-default`,
      type: 'insight',
      title: '欢迎使用仪表板',
      content: '仪表板显示你的整体数据概览，帮助你了解自己的情况。',
      priority: 'low',
      actionable: false,
      timestamp: new Date().toISOString(),
      pageType: 'dashboard'
    };
  }

  /**
   * 生成默认学习伴侣提醒
   */
  private generateDefaultLearningPartnerReminder(): AIReminder {
    return {
      id: `reminder-learning-${Date.now()}-default`,
      type: 'suggestion',
      title: '开始你的学习之旅',
      content: '学习伴侣帮助你管理学习任务，提高学习效率，建议你开始使用。',
      priority: 'medium',
      actionable: true,
      actions: ['添加学习任务', '查看学习指南'],
      timestamp: new Date().toISOString(),
      pageType: 'learningPartner'
    };
  }

  /**
   * 生成阅读提醒
   */
  private generateReadingReminders(data: any): AIReminder[] {
    const { books, stats } = data || {};
    const allBooks = Array.isArray(books) ? books : [];
    const reminders: AIReminder[] = [];

    // 检查阅读进度
    const readingBooks = allBooks.filter(book => book.status === 'reading');
    if (readingBooks.length > 0) {
      const lowProgressBooks = readingBooks.filter(book => {
        const progress = book.progress || 0;
        return progress < 30;
      });

      if (lowProgressBooks.length > 0) {
        reminders.push({
          id: `reminder-reading-${Date.now()}-low-progress`,
          type: 'suggestion',
          title: `你有 ${lowProgressBooks.length} 本书阅读进度较低`,
          content: `建议你每天安排固定时间阅读，逐步提高阅读进度。`,
          priority: 'medium',
          actionable: true,
          actions: ['查看阅读统计', '开始阅读'],
          timestamp: new Date().toISOString(),
          pageType: 'reading'
        });
      }
    } else {
      reminders.push({
        id: `reminder-reading-${Date.now()}-no-reading`,
        type: 'suggestion',
        title: '你当前没有正在阅读的书籍',
        content: `阅读是自我提升的重要方式，建议你开始阅读一本新书。`,
        priority: 'low',
        actionable: true,
        actions: ['添加新书', '查看书架'],
        timestamp: new Date().toISOString(),
        pageType: 'reading'
      });
    }

    // 检查阅读完成率
    if (stats && stats.completed > 0 && stats.total > 0) {
      const completionRate = (stats.completed / stats.total) * 100;
      if (completionRate > 70) {
        reminders.push({
          id: `reminder-reading-${Date.now()}-high-completion`,
          type: 'encouragement',
          title: `你的阅读完成率很高，继续保持！`,
          content: `恭喜你已经完成了 ${stats.completed} 本书，继续享受阅读的乐趣吧！`,
          priority: 'low',
          actionable: true,
          actions: ['查看阅读统计', '添加新书'],
          timestamp: new Date().toISOString(),
          pageType: 'reading'
        });
      }
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultReadingReminder()];
  }

  /**
   * 生成习惯提醒
   */
  private generateHabitReminders(data: any): AIReminder[] {
    const { habits, stats } = data || {};
    const allHabits = Array.isArray(habits) ? habits : [];
    const reminders: AIReminder[] = [];

    // 检查习惯完成情况
    if (stats && stats.completionRate < 50) {
      reminders.push({
        id: `reminder-habit-${Date.now()}-low-completion`,
        type: 'warning',
        title: `你的习惯完成率较低`,
        content: `建议你简化习惯目标，从小习惯开始培养，逐步提高完成率。`,
        priority: 'medium',
        actionable: true,
        actions: ['查看习惯统计', '调整习惯目标'],
        timestamp: new Date().toISOString(),
        pageType: 'habit'
      });
    }

    // 检查活跃习惯数量
    const activeHabits = allHabits.filter(habit => habit.status === 'active');
    if (activeHabits.length === 0) {
      reminders.push({
        id: `reminder-habit-${Date.now()}-no-active`,
        type: 'suggestion',
        title: `你当前没有活跃的习惯`,
        content: `习惯是成功的基石，建议你开始培养一个新习惯。`,
        priority: 'low',
        actionable: true,
        actions: ['添加新习惯', '查看习惯模板'],
        timestamp: new Date().toISOString(),
        pageType: 'habit'
      });
    } else if (activeHabits.length > 5) {
      reminders.push({
        id: `reminder-habit-${Date.now()}-too-many`,
        type: 'insight',
        title: `你同时培养的习惯较多`,
        content: `建议你专注于少数几个核心习惯，提高完成质量。`,
        priority: 'medium',
        actionable: true,
        actions: ['查看习惯统计', '调整习惯数量'],
        timestamp: new Date().toISOString(),
        pageType: 'habit'
      });
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultHabitReminder()];
  }

  /**
   * 生成收件箱提醒
   */
  private generateInboxReminders(data: any): AIReminder[] {
    const { items, stats } = data || {};
    const allItems = Array.isArray(items) ? items : [];
    const reminders: AIReminder[] = [];

    // 检查收件箱数量
    const totalItems = stats?.total || allItems.length;
    if (totalItems > 10) {
      reminders.push({
        id: `reminder-inbox-${Date.now()}-too-many`,
        type: 'warning',
        title: `你的收件箱有 ${totalItems} 个条目待处理`,
        content: `建议你定期清理收件箱，保持高效的信息管理。`,
        priority: 'high',
        actionable: true,
        actions: ['查看收件箱', '开始处理'],
        timestamp: new Date().toISOString(),
        pageType: 'inbox'
      });
    }

    // 检查未处理项目
    const unprocessedItems = stats?.unprocessed || allItems.filter(item => item.status !== 'processed').length;
    if (unprocessedItems > 5) {
      reminders.push({
        id: `reminder-inbox-${Date.now()}-unprocessed`,
        type: 'suggestion',
        title: `你有 ${unprocessedItems} 个未处理的项目`,
        content: `建议你优先处理重要的项目，提高工作效率。`,
        priority: 'medium',
        actionable: true,
        actions: ['查看未处理项目', '开始处理'],
        timestamp: new Date().toISOString(),
        pageType: 'inbox'
      });
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultInboxReminder()];
  }

  /**
   * 生成日历提醒
   */
  private generateCalendarReminders(data: any): AIReminder[] {
    const { events, tasks } = data || {};
    const allEvents = Array.isArray(events) ? events : [];
    const allTasks = Array.isArray(tasks) ? tasks : [];
    const reminders: AIReminder[] = [];

    // 检查今日事件数量
    const today = new Date();
    const todayEvents = allEvents.filter(event => {
      if (!event.start) return false;
      const eventDate = new Date(event.start);
      return eventDate.toDateString() === today.toDateString();
    });

    if (todayEvents.length > 3) {
      reminders.push({
        id: `reminder-calendar-${Date.now()}-busy-day`,
        type: 'insight',
        title: `你今天的日程比较繁忙`,
        content: `你今天有 ${todayEvents.length} 个事件，建议你合理安排时间，避免冲突。`,
        priority: 'medium',
        actionable: true,
        actions: ['查看今日日程', '调整日程'],
        timestamp: new Date().toISOString(),
        pageType: 'calendar'
      });
    }

    // 检查即将到来的事件
    const upcomingEvents = allEvents.filter(event => {
      if (!event.start) return false;
      const eventDate = new Date(event.start);
      const now = new Date();
      const diffHours = (eventDate.getTime() - now.getTime()) / (1000 * 60 * 60);
      return diffHours > 0 && diffHours < 24;
    });

    if (upcomingEvents.length > 0) {
      reminders.push({
        id: `reminder-calendar-${Date.now()}-upcoming`,
        type: 'warning',
        title: `你有 ${upcomingEvents.length} 个事件即将到来`,
        content: `建议你提前准备，确保按时参加这些事件。`,
        priority: 'high',
        actionable: true,
        actions: ['查看即将到来的事件', '设置提醒'],
        timestamp: new Date().toISOString(),
        pageType: 'calendar'
      });
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultCalendarReminder()];
  }

  /**
   * 生成财务提醒
   */
  private generateFinanceReminders(data: any): AIReminder[] {
    const { transactions, accounts, stats } = data || {};
    const reminders: AIReminder[] = [];

    // 检查预算使用情况
    if (stats && stats.totalExpense > (stats.totalIncome * 0.8)) {
      reminders.push({
        id: `reminder-finance-${Date.now()}-high-expense`,
        type: 'warning',
        title: `你的支出已达到收入的 80% 以上`,
        content: `建议你控制支出，避免超支。`,
        priority: 'high',
        actionable: true,
        actions: ['查看支出分析', '调整预算'],
        timestamp: new Date().toISOString(),
        pageType: 'finance'
      });
    }

    // 检查账户余额
    if (accounts) {
      const lowBalanceAccounts = accounts.filter((account: any) => {
        return account.balance < 1000;
      });

      if (lowBalanceAccounts.length > 0) {
        reminders.push({
          id: `reminder-finance-${Date.now()}-low-balance`,
          type: 'warning',
          title: `你有 ${lowBalanceAccounts.length} 个账户余额较低`,
          content: `建议你关注这些账户，确保有足够的资金储备。`,
          priority: 'medium',
          actionable: true,
          actions: ['查看账户详情', '调整资金'],
          timestamp: new Date().toISOString(),
          pageType: 'finance'
        });
      }
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultFinanceReminder()];
  }

  /**
   * 生成开心事提醒
   */
  private generateHappyThingsReminders(data: any): AIReminder[] {
    const { happyThings, stats } = data || {};
    const allHappyThings = Array.isArray(happyThings) ? happyThings : [];
    const reminders: AIReminder[] = [];

    // 检查开心事数量
    const totalHappyThings = stats?.totalHappyThings || allHappyThings.length;
    if (totalHappyThings < 5) {
      reminders.push({
        id: `reminder-happy-things-${Date.now()}-few`,
        type: 'suggestion',
        title: `你记录的开心事较少`,
        content: `每天记录一件开心的事情有助于保持积极的心态，建议你每天记录。`,
        priority: 'low',
        actionable: true,
        actions: ['记录开心事', '查看开心事'],
        timestamp: new Date().toISOString(),
        pageType: 'happy-things'
      });
    }

    // 检查最近记录
    if (allHappyThings.length > 0) {
      const latestHappyThing = allHappyThings[allHappyThings.length - 1];
      const latestDate = new Date(latestHappyThing.date || latestHappyThing.createdAt);
      const now = new Date();
      const diffDays = Math.ceil((now.getTime() - latestDate.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays > 7) {
        reminders.push({
          id: `reminder-happy-things-${Date.now()}-stale`,
          type: 'suggestion',
          title: `你已经一周没有记录开心事了`,
          content: `建议你记录一件最近发生的开心事情，保持积极的心态。`,
          priority: 'medium',
          actionable: true,
          actions: ['记录开心事', '查看开心事'],
          timestamp: new Date().toISOString(),
          pageType: 'happy-things'
        });
      }
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultHappyThingsReminder()];
  }

  /**
   * 生成日记提醒
   */
  private generateDiaryReminders(data: any): AIReminder[] {
    const { entries, stats } = data || {};
    const allEntries = Array.isArray(entries) ? entries : [];
    const reminders: AIReminder[] = [];

    // 检查日记记录频率
    const totalEntries = stats?.totalEntries || allEntries.length;
    if (totalEntries < 5) {
      reminders.push({
        id: `reminder-diary-${Date.now()}-few`,
        type: 'suggestion',
        title: `你记录的日记较少`,
        content: `日记是自我反思的重要方式，建议你每天写一点。`,
        priority: 'low',
        actionable: true,
        actions: ['写日记', '查看日记'],
        timestamp: new Date().toISOString(),
        pageType: 'diary'
      });
    }

    // 检查连续记录天数
    if (stats && stats.streakDays < 5) {
      reminders.push({
        id: `reminder-diary-${Date.now()}-short-streak`,
        type: 'encouragement',
        title: `你的日记连续记录天数较短`,
        content: `建议你坚持每天写日记，培养良好的习惯。`,
        priority: 'low',
        actionable: true,
        actions: ['写日记', '查看日记统计'],
        timestamp: new Date().toISOString(),
        pageType: 'diary'
      });
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultDiaryReminder()];
  }

  /**
   * 生成食谱提醒
   */
  private generateRecipeReminders(data: any): AIReminder[] {
    const { recipes, stats } = data || {};
    const allRecipes = Array.isArray(recipes) ? recipes : [];
    const reminders: AIReminder[] = [];

    // 检查食谱数量
    const totalRecipes = stats?.total || allRecipes.length;
    if (totalRecipes < 10) {
      reminders.push({
        id: `reminder-recipe-${Date.now()}-few`,
        type: 'suggestion',
        title: `你的食谱库比较小`,
        content: `建议你添加更多的食谱，丰富你的饮食选择。`,
        priority: 'low',
        actionable: true,
        actions: ['添加食谱', '浏览食谱'],
        timestamp: new Date().toISOString(),
        pageType: 'recipe'
      });
    }

    // 检查收藏食谱
    const favoritedRecipes = stats?.favorited || allRecipes.filter(recipe => recipe.favorite).length;
    if (favoritedRecipes === 0) {
      reminders.push({
        id: `reminder-recipe-${Date.now()}-no-favorites`,
        type: 'suggestion',
        title: `你还没有收藏任何食谱`,
        content: `建议你收藏喜欢的食谱，方便以后查找。`,
        priority: 'low',
        actionable: true,
        actions: ['浏览食谱', '收藏食谱'],
        timestamp: new Date().toISOString(),
        pageType: 'recipe'
      });
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultRecipeReminder()];
  }

  /**
   * 生成健身提醒
   */
  private generateFitnessReminders(data: any): AIReminder[] {
    const { workouts, stats } = data || {};
    const reminders: AIReminder[] = [];

    // 检查本周锻炼次数
    const weeklyWorkouts = stats?.weeklyWorkouts || 0;
    if (weeklyWorkouts < 3) {
      reminders.push({
        id: `reminder-fitness-${Date.now()}-low-weekly`,
        type: 'suggestion',
        title: `你本周的锻炼次数较少`,
        content: `建议你每周至少锻炼3次，保持身体健康。`,
        priority: 'medium',
        actionable: true,
        actions: ['查看健身统计', '开始锻炼'],
        timestamp: new Date().toISOString(),
        pageType: 'fitness'
      });
    }

    // 检查最近锻炼
    if (stats && stats.totalWorkouts > 0) {
      const lastWorkoutDate = stats.lastWorkoutDate ? new Date(stats.lastWorkoutDate) : null;
      if (lastWorkoutDate) {
        const now = new Date();
        const diffDays = Math.ceil((now.getTime() - lastWorkoutDate.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays > 5) {
          reminders.push({
            id: `reminder-fitness-${Date.now()}-stale`,
            type: 'suggestion',
            title: `你已经5天没有锻炼了`,
            content: `建议你恢复锻炼，保持良好的身体状态。`,
            priority: 'high',
            actionable: true,
            actions: ['查看健身计划', '开始锻炼'],
            timestamp: new Date().toISOString(),
            pageType: 'fitness'
          });
        }
      }
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultFitnessReminder()];
  }

  /**
   * 生成购物清单提醒
   */
  private generateWishlistReminders(data: any): AIReminder[] {
    const { items, stats } = data || {};
    const allItems = Array.isArray(items) ? items : [];
    const reminders: AIReminder[] = [];

    // 检查购物清单数量
    const totalItems = stats?.totalItems || allItems.length;
    if (totalItems > 20) {
      reminders.push({
        id: `reminder-wishlist-${Date.now()}-too-many`,
        type: 'insight',
        title: `你的购物清单中有 ${totalItems} 个物品`,
        content: `建议你定期清理不需要的物品，保持清单简洁。`,
        priority: 'medium',
        actionable: true,
        actions: ['查看购物清单', '清理清单'],
        timestamp: new Date().toISOString(),
        pageType: 'wishlist'
      });
    }

    // 检查已购买物品
    const purchasedItems = stats?.purchasedItems || allItems.filter(item => item.purchased).length;
    if (purchasedItems > 0) {
      reminders.push({
        id: `reminder-wishlist-${Date.now()}-purchased`,
        type: 'suggestion',
        title: `你有 ${purchasedItems} 个已购买的物品`,
        content: `建议你将已购买的物品标记为已完成或删除。`,
        priority: 'low',
        actionable: true,
        actions: ['查看已购买物品', '管理清单'],
        timestamp: new Date().toISOString(),
        pageType: 'wishlist'
      });
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultWishlistReminder()];
  }

  /**
   * 生成今日任务提醒
   */
  private generateTodayTaskReminders(data: any): AIReminder[] {
    const { tasks, stats } = data || {};
    const allTasks = Array.isArray(tasks) ? tasks : [];
    const reminders: AIReminder[] = [];

    // 检查今日任务完成情况
    const completedTasks = allTasks.filter(task => task.status === 'completed').length;
    const totalTasks = allTasks.length;

    if (totalTasks > 0 && completedTasks === 0) {
      reminders.push({
        id: `reminder-today-task-${Date.now()}-no-completed`,
        type: 'warning',
        title: `你今天还没有完成任何任务`,
        content: `建议你尽快开始工作，完成今日任务。`,
        priority: 'high',
        actionable: true,
        actions: ['查看今日任务', '开始工作'],
        timestamp: new Date().toISOString(),
        pageType: 'today-task'
      });
    } else if (completedTasks > 0 && completedTasks < totalTasks) {
      const progress = Math.round((completedTasks / totalTasks) * 100);
      reminders.push({
        id: `reminder-today-task-${Date.now()}-in-progress`,
        type: 'encouragement',
        title: `你今天已经完成了 ${progress}% 的任务`,
        content: `继续加油，完成剩余的任务！`,
        priority: 'medium',
        actionable: true,
        actions: ['查看今日任务', '继续工作'],
        timestamp: new Date().toISOString(),
        pageType: 'today-task'
      });
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultTodayTaskReminder()];
  }

  /**
   * 生成创意提醒
   */
  private generateCreativeReminders(data: any): AIReminder[] {
    const { projects, ideas, stats } = data || {};
    const allProjects = Array.isArray(projects) ? projects : [];
    const allIdeas = Array.isArray(ideas) ? ideas : [];
    const reminders: AIReminder[] = [];

    // 检查创意项目进度
    const activeProjects = allProjects.filter(project => project.status === 'active');
    if (activeProjects.length > 0) {
      const stalledProjects = activeProjects.filter(project => {
        return project.progress < 10;
      });

      if (stalledProjects.length > 0) {
        reminders.push({
          id: `reminder-creative-${Date.now()}-stalled`,
          type: 'suggestion',
          title: `你有 ${stalledProjects.length} 个创意项目进度缓慢`,
          content: `建议你定期投入时间推进这些项目，避免项目停滞。`,
          priority: 'medium',
          actionable: true,
          actions: ['查看创意项目', '开始创作'],
          timestamp: new Date().toISOString(),
          pageType: 'creative-project'
        });
      }
    }

    // 检查创意想法数量
    if (allIdeas.length < 5) {
      reminders.push({
        id: `reminder-creative-${Date.now()}-few-ideas`,
        type: 'suggestion',
        title: `你的创意想法库比较小`,
        content: `建议你定期记录灵感，丰富你的创意想法库。`,
        priority: 'low',
        actionable: true,
        actions: ['添加创意想法', '浏览想法'],
        timestamp: new Date().toISOString(),
        pageType: 'creative-idea'
      });
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultCreativeReminder()];
  }

  /**
   * 生成课程提醒
   */
  private generateCourseReminders(data: any): AIReminder[] {
    const { courses, stats } = data || {};
    const allCourses = Array.isArray(courses) ? courses : [];
    const reminders: AIReminder[] = [];

    // 检查课程完成情况
    if (stats && stats.completionRate < 50) {
      reminders.push({
        id: `reminder-course-${Date.now()}-low-completion`,
        type: 'warning',
        title: `你的课程完成率较低`,
        content: `建议你合理安排时间，提高课程完成率。`,
        priority: 'medium',
        actionable: true,
        actions: ['查看课程统计', '调整学习计划'],
        timestamp: new Date().toISOString(),
        pageType: 'course'
      });
    }

    // 检查进行中的课程数量
    const activeCourses = allCourses.filter(course => course.status === 'in_progress');
    if (activeCourses.length > 3) {
      reminders.push({
        id: `reminder-course-${Date.now()}-too-many-active`,
        type: 'insight',
        title: `你同时学习的课程较多`,
        content: `建议你专注于少数几个核心课程，提高学习质量。`,
        priority: 'medium',
        actionable: true,
        actions: ['查看课程', '调整课程计划'],
        timestamp: new Date().toISOString(),
        pageType: 'course'
      });
    }

    return reminders.length > 0 ? reminders : [this.generateDefaultCourseReminder()];
  }

  /**
   * 生成默认阅读提醒
   */
  private generateDefaultReadingReminder(): AIReminder {
    return {
      id: `reminder-reading-${Date.now()}-default`,
      type: 'suggestion',
      title: '开始阅读，开阔视野',
      content: '阅读是获取知识和提升自我的重要方式，建议你每天安排一些时间阅读。',
      priority: 'low',
      actionable: true,
      actions: ['添加新书', '开始阅读'],
      timestamp: new Date().toISOString(),
      pageType: 'reading'
    };
  }

  /**
   * 生成默认习惯提醒
   */
  private generateDefaultHabitReminder(): AIReminder {
    return {
      id: `reminder-habit-${Date.now()}-default`,
      type: 'encouragement',
      title: '培养良好习惯，改变人生',
      content: '习惯决定命运，建议你从小习惯开始培养，逐步改变自己。',
      priority: 'medium',
      actionable: true,
      actions: ['添加新习惯', '查看习惯模板'],
      timestamp: new Date().toISOString(),
      pageType: 'habit'
    };
  }

  /**
   * 生成默认收件箱提醒
   */
  private generateDefaultInboxReminder(): AIReminder {
    return {
      id: `reminder-inbox-${Date.now()}-default`,
      type: 'suggestion',
      title: '管理信息，保持高效',
      content: '有效的信息管理是提高工作效率的关键，建议你定期清理收件箱。',
      priority: 'low',
      actionable: true,
      actions: ['查看收件箱', '开始处理'],
      timestamp: new Date().toISOString(),
      pageType: 'inbox'
    };
  }

  /**
   * 生成默认日历提醒
   */
  private generateDefaultCalendarReminder(): AIReminder {
    return {
      id: `reminder-calendar-${Date.now()}-default`,
      type: 'insight',
      title: '合理规划时间',
      content: '时间是最宝贵的资源，建议你使用日历来规划和管理时间。',
      priority: 'low',
      actionable: true,
      actions: ['添加日历事件', '查看日历'],
      timestamp: new Date().toISOString(),
      pageType: 'calendar'
    };
  }

  /**
   * 生成默认财务提醒
   */
  private generateDefaultFinanceReminder(): AIReminder {
    return {
      id: `reminder-finance-${Date.now()}-default`,
      type: 'suggestion',
      title: '管理财务，实现目标',
      content: '良好的财务管理是实现财务自由的基础，建议你定期记录和分析收支情况。',
      priority: 'medium',
      actionable: true,
      actions: ['添加交易记录', '查看财务统计'],
      timestamp: new Date().toISOString(),
      pageType: 'finance'
    };
  }

  /**
   * 生成默认开心事提醒
   */
  private generateDefaultHappyThingsReminder(): AIReminder {
    return {
      id: `reminder-happy-things-${Date.now()}-default`,
      type: 'encouragement',
      title: '记录快乐，传递正能量',
      content: '每天记录一件开心的事情，有助于保持积极的心态和幸福感。',
      priority: 'low',
      actionable: true,
      actions: ['记录开心事', '查看开心事'],
      timestamp: new Date().toISOString(),
      pageType: 'happy-things'
    };
  }

  /**
   * 生成默认日记提醒
   */
  private generateDefaultDiaryReminder(): AIReminder {
    return {
      id: `reminder-diary-${Date.now()}-default`,
      type: 'suggestion',
      title: '写日记，记录生活',
      content: '日记是记录生活、反思自我的重要方式，建议你每天写一点。',
      priority: 'low',
      actionable: true,
      actions: ['写日记', '查看日记'],
      timestamp: new Date().toISOString(),
      pageType: 'diary'
    };
  }

  /**
   * 生成默认食谱提醒
   */
  private generateDefaultRecipeReminder(): AIReminder {
    return {
      id: `reminder-recipe-${Date.now()}-default`,
      type: 'suggestion',
      title: '探索美食，享受生活',
      content: '美食是生活的重要组成部分，建议你尝试新的食谱，丰富你的饮食。',
      priority: 'low',
      actionable: true,
      actions: ['添加食谱', '浏览食谱'],
      timestamp: new Date().toISOString(),
      pageType: 'recipe'
    };
  }

  /**
   * 生成默认健身提醒
   */
  private generateDefaultFitnessReminder(): AIReminder {
    return {
      id: `reminder-fitness-${Date.now()}-default`,
      type: 'encouragement',
      title: '保持运动，健康生活',
      content: '运动是保持身体健康的重要方式，建议你每周至少锻炼3次。',
      priority: 'medium',
      actionable: true,
      actions: ['查看健身计划', '开始锻炼'],
      timestamp: new Date().toISOString(),
      pageType: 'fitness'
    };
  }

  /**
   * 生成默认购物清单提醒
   */
  private generateDefaultWishlistReminder(): AIReminder {
    return {
      id: `reminder-wishlist-${Date.now()}-default`,
      type: 'suggestion',
      title: '合理规划购物，避免冲动消费',
      content: '购物清单可以帮助你控制消费，避免冲动购物，建议你使用购物清单来管理购物需求。',
      priority: 'low',
      actionable: true,
      actions: ['添加购物物品', '查看购物清单'],
      timestamp: new Date().toISOString(),
      pageType: 'wishlist'
    };
  }

  /**
   * 生成默认今日任务提醒
   */
  private generateDefaultTodayTaskReminder(): AIReminder {
    return {
      id: `reminder-today-task-${Date.now()}-default`,
      type: 'suggestion',
      title: '专注今日，成就未来',
      content: '今天是实现未来目标的基础，建议你专注于今日任务，高效完成。',
      priority: 'medium',
      actionable: true,
      actions: ['查看今日任务', '开始工作'],
      timestamp: new Date().toISOString(),
      pageType: 'today-task'
    };
  }

  /**
   * 生成默认创意提醒
   */
  private generateDefaultCreativeReminder(): AIReminder {
    return {
      id: `reminder-creative-${Date.now()}-default`,
      type: 'encouragement',
      title: '释放你的创造力',
      content: '每个人都有创造力，建议你定期投入时间进行创意活动，释放你的潜能。',
      priority: 'low',
      actionable: true,
      actions: ['添加创意想法', '开始创作'],
      timestamp: new Date().toISOString(),
      pageType: 'creative-project'
    };
  }

  /**
   * 生成默认课程提醒
   */
  private generateDefaultCourseReminder(): AIReminder {
    return {
      id: `reminder-course-${Date.now()}-default`,
      type: 'suggestion',
      title: '持续学习，不断成长',
      content: '学习是终身事业，建议你选择感兴趣的课程，持续学习和成长。',
      priority: 'medium',
      actionable: true,
      actions: ['添加新课程', '开始学习'],
      timestamp: new Date().toISOString(),
      pageType: 'course'
    };
  }

  /**
   * 获取页面类型名称
   */
  private getPageTypeName(pageType: PageType): string {
    switch (pageType) {
      case 'tasks': return '任务管理';
      case 'dashboard': return '系统概览';
      case 'emotions': return '情绪监测';
      case 'pomodoro': return '番茄钟';
      case 'social': return '社交网络';
      case 'lifeMap': return '人生地图';
      case 'futureLetter': return '未来信件';
      case 'aiAssistant': return 'AI助手';
      case 'learningPartner': return '学习伴侣';
      default: return '未知页面';
    }
  }
}

// 导出单例实例
export const algorithmBasedReminderGenerator = new AlgorithmBasedReminderGenerator();
