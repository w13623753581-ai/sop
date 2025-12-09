import React, { useState, useEffect } from 'react';
import { callQwenModel } from '../services/AIService';
import { getData } from '../services/storageService';
import { useCalendarContext } from '@/features/calendar/CalendarContext';
import './SmartReminderCard.css';

interface SmartReminderCardProps {
  className?: string;
}

interface ReminderData {
  tasks?: any;
  pomodoro?: any;
  emotions?: any;
  lifeMap?: any;
  socialNetwork?: any;
  festivals?: any;
  solarTerms?: any;
  reflections?: any;
  userProfile?: any;
}

interface GeneratedReminders {
  fortune?: string;
  emotion?: string;
  task?: string;
  festival?: string;
  solarTerm?: string;
  risk?: string;
  reflection?: string;
  planning?: string;
  goal?: string;
  lifeMap?: string;
  health?: string;
}

const SmartReminderCard: React.FC<SmartReminderCardProps> = ({ className = '' }) => {
  const [reminders, setReminders] = useState<GeneratedReminders>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [calendarData, setCalendarData] = useState<any>(null);
  const [processedData, setProcessedData] = useState<any>(null);
  const { getCalendarStats, generateAIInsights, getEventsForDate, getTasksForDate, getEventsForDateRange, getTasksForDateRange } = useCalendarContext();

  // 获取所有组件的数据
  const fetchAllComponentData = async () => {
    try {
      // 获取日历数据
      const calendarStats = await getCalendarStats();
      const calendarInsights = await generateAIInsights();
      
      // 获取今日和即将到来的日历事件和任务
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const nextWeek = new Date(today);
      nextWeek.setDate(nextWeek.getDate() + 7);
      
      const todayEvents = getEventsForDate(today);
      const todayTasks = getTasksForDate(today);
      const upcomingEvents = getEventsForDateRange(today, nextWeek);
      const upcomingTasks = getTasksForDateRange(today, nextWeek);

      const data = {
        // 用户资料数据
        userProfile: await getData('userProfile', {}),

        // 任务数据
        tasks: await getData('sop-tasks', []),

        // 日历数据
        calendarStats,
        calendarInsights,
        todayEvents,
        todayTasks,
        upcomingEvents,
        upcomingTasks,

        // 番茄钟数据
        pomodoroSessions: await getData('sop-pomodoro-sessions', []),
        pomodoroStats: await getData('sop-pomodoro-stats', {}),
        pomodoroSettings: await getData('sop-pomodoro-settings', {}),

        // 情绪数据
        emotionRecords: await getData('sop-emotion-records', []),

        // 人生地图数据
        lifeMapEvents: await getData('lifeMapEvents', []),

        // 社交网络数据
        socialContacts: await getData('socialContacts', []),
        socialGroups: await getData('socialGroups', []),



        // 节日数据
        festivals: await getData('festivals', []),

        // 反思数据
        reflections: await getData('reflections', []),

        // 目标数据
        goals: await getData('goals', [])
      };

      // 尝试从 DataStoreCenter 获取数据
      try {
        // 检查 DataStoreCenter 是否可用
        let dataStore = null;
        
        // 尝试从全局服务注册表获取
        if (typeof window !== 'undefined' && (window as any).sopSystem?.dataStore) {
          dataStore = (window as any).sopSystem.dataStore;
        }
        
        // 如果没有找到，尝试直接导入
        if (!dataStore) {
          try {
            const { dataStoreCenter } = await import('../features/social/utils/DataStoreCenter.js');
            dataStore = dataStoreCenter;
          } catch (importError) {
            console.warn('无法导入 DataStoreCenter:', importError);
          }
        }
        
        // 如果找到了 DataStoreCenter，尝试获取数据
        if (dataStore) {
          // 等待 DataStoreCenter 初始化
          if (dataStore.waitForInitialization) {
            await dataStore.waitForInitialization();
          }
          
          // 获取各个模块的数据
          try {
            const emotionData = dataStore.getData('EmotionMonitor');
            if (emotionData && emotionData.records) {
              data.emotionRecords = [...data.emotionRecords, ...emotionData.records];
            }
          } catch (error) {
            console.warn('获取情绪监控数据失败:', error);
          }
          
          try {
            const lifeMapData = dataStore.getData('LifeMap');
            if (lifeMapData && Array.isArray(lifeMapData)) {
              data.lifeMapEvents = [...data.lifeMapEvents, ...lifeMapData];
            }
          } catch (error) {
            console.warn('获取人生地图数据失败:', error);
          }
          
          try {
            const socialData = dataStore.getData('SocialNetwork');
            if (socialData && socialData.contacts) {
              data.socialContacts = [...data.socialContacts, ...socialData.contacts];
            }
          } catch (error) {
            console.warn('获取社交网络数据失败:', error);
          }

          try {
            const futureLetterData = dataStore.getData('FutureLetter');
            if (futureLetterData && Array.isArray(futureLetterData.letters)) {
              (data as any).futureLetters = futureLetterData.letters;
            }
          } catch (error) {
            console.warn('获取未来信件数据失败:', error);
          }
          
          try {
            const pomodoroData = dataStore.getData('PomodoroTimer');
            if (pomodoroData) {
              if (pomodoroData.history && Array.isArray(pomodoroData.history)) {
                data.pomodoroSessions = [...data.pomodoroSessions, ...pomodoroData.history];
              }
              if (pomodoroData.stats) {
                data.pomodoroStats = { ...data.pomodoroStats, ...pomodoroData.stats };
              }
              if (pomodoroData.settings) {
                data.pomodoroSettings = { ...data.pomodoroSettings, ...pomodoroData.settings };
              }
            }
          } catch (error) {
            console.warn('获取番茄钟数据失败:', error);
          }
          
          try {
            const taskData = dataStore.getData('Tasks');
            if (taskData && Array.isArray(taskData)) {
              data.tasks = [...data.tasks, ...taskData];
            }
          } catch (error) {
            console.warn('获取任务数据失败:', error);
          }
        }
      } catch (error) {
        console.warn('DataStoreCenter 不可用，仅使用 localStorage 数据:', error);
      }

      // 处理数据，计算一些统计信息
      const processedData = {
        ...data,
        // 计算任务完成情况
        completedTasks: data.tasks.filter(task => task.completed).length,
        totalTasks: data.tasks.length,
        
        // 日历数据统计
        calendarEvents: data.calendarStats?.totalEvents || 0,
        calendarTasks: data.calendarStats?.totalTasks || 0,
        calendarCompletedTasks: data.calendarStats?.completedTasks || 0,
        calendarCompletionRate: data.calendarStats?.totalTasks > 0 ? 
          Math.round((data.calendarStats?.completedTasks / data.calendarStats?.totalTasks) * 100) : 0,
        
        // 今日和即将到来的日历事件和任务
        todayEvents: data.todayEvents || [],
        todayTasks: data.todayTasks || [],
        upcomingEvents: data.upcomingEvents || [],
        upcomingTasks: data.upcomingTasks || [],
        
        // 计算番茄钟统计
        totalPomodoroSessions: data.pomodoroSessions.length,
        averageSessionDuration: calculateWeeklyAverage(data.pomodoroSessions.map(s => s.duration || 25)),
        
        // 计算情绪趋势
        emotionTrend: analyzeMoodPattern(data.emotionRecords),
        
        // 计算目标进度
        goalProgress: calculateGoalProgress(data.goals),
        
        // 计算反思频率
        reflectionFrequency: calculateReflectionFrequency(data.reflections, new Date()),
        

        
        // 获取即将到来的节日
        upcomingFestivals: getUpcomingFestivals(new Date()),
        
        // 获取即将到来的节气
        upcomingSolarTerms: getUpcomingSolarTerms(new Date())
      };

      // 保存处理后的数据到组件状态
      setProcessedData(processedData);

      return processedData;
    } catch (error) {
      console.error('获取组件数据失败:', error);
      return {};
    }
  };

  // 计算每周平均值
  const calculateWeeklyAverage = (values: number[]): number => {
    if (!values || values.length === 0) return 0;
    const sum = values.reduce((acc, val) => acc + val, 0);
    return Math.round(sum / values.length);
  };

  // 分析情绪模式
  const analyzeMoodPattern = (emotions: any[]): string => {
    if (!emotions || emotions.length < 3) return "数据不足";
    
    const recentEmotions = emotions.slice(-7);
    const avgMood = recentEmotions.reduce((sum, e) => sum + (e.mood || 5), 0) / recentEmotions.length;
    
    if (avgMood >= 7) return "情绪积极";
    if (avgMood >= 5) return "情绪稳定";
    if (avgMood >= 3) return "情绪偏低";
    return "情绪低落";
  };

  // 分类目标
  const categorizeGoals = (goals: any[]): Record<string, number> => {
    const categories: Record<string, number> = {};
    
    goals.forEach((goal: any) => {
      const category = goal.category || '未分类';
      categories[category] = (categories[category] || 0) + 1;
    });
    
    return categories;
  };

  // 计算目标进度
  const calculateGoalProgress = (goals: any[]): number => {
    if (!goals || goals.length === 0) return 0;
    
    const completedGoals = goals.filter(goal => goal.completed).length;
    return Math.round((completedGoals / goals.length) * 100);
  };

  // 计算反思频率
  const calculateReflectionFrequency = (reflections: any[], today: Date): number => {
    if (!reflections || reflections.length < 2) return 0;
    
    // 获取最近30天内的反思
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(today.getDate() - 30);
    
    const recentReflections = reflections.filter(reflection => {
      const reflectionDate = new Date(reflection.date);
      return reflectionDate >= thirtyDaysAgo;
    });
    
    return recentReflections.length;
  };



  // 获取即将到来的节日
  const getUpcomingFestivals = (today: Date) => {
    const currentYear = today.getFullYear();
    const festivals = [
      { name: '元旦', date: new Date(currentYear, 0, 1) },
      { name: '情人节', date: new Date(currentYear, 1, 14) },
      { name: '妇女节', date: new Date(currentYear, 2, 8) },
      { name: '植树节', date: new Date(currentYear, 2, 12) },
      { name: '愚人节', date: new Date(currentYear, 3, 1) },
      { name: '劳动节', date: new Date(currentYear, 4, 1) },
      { name: '母亲节', date: getMothersDay(currentYear) },
      { name: '儿童节', date: new Date(currentYear, 5, 1) },
      { name: '父亲节', date: getFathersDay(currentYear) },
      { name: '建党节', date: new Date(currentYear, 6, 1) },
      { name: '建军节', date: new Date(currentYear, 7, 1) },
      { name: '教师节', date: new Date(currentYear, 8, 10) },
      { name: '国庆节', date: new Date(currentYear, 9, 1) },
      { name: '圣诞节', date: new Date(currentYear, 11, 25) }
    ];

    // 获取未来30天内的节日
    const thirtyDaysLater = new Date(today);
    thirtyDaysLater.setDate(today.getDate() + 30);

    return festivals.filter(festival => {
      return festival.date >= today && festival.date <= thirtyDaysLater;
    });
  };

  // 获取母亲节日期（5月第二个星期日）
  const getMothersDay = (year: number): Date => {
    const may = new Date(year, 4, 1);
    const dayOfWeek = may.getDay();
    const daysUntilSecondSunday = (7 - dayOfWeek + 7) % 7 + 7;
    return new Date(year, 4, 1 + daysUntilSecondSunday);
  };

  // 获取父亲节日期（6月第三个星期日）
  const getFathersDay = (year: number): Date => {
    const june = new Date(year, 5, 1);
    const dayOfWeek = june.getDay();
    const daysUntilThirdSunday = (7 - dayOfWeek + 7) % 7 + 14;
    return new Date(year, 5, 1 + daysUntilThirdSunday);
  };

  // 获取即将到来的节气
  const getUpcomingSolarTerms = (today: Date) => {
    const currentYear = today.getFullYear();
      const solarTerms = [
      { name: '立春', date: getSolarTermDate(currentYear, 2) },
      { name: '雨水', date: getSolarTermDate(currentYear, 3) },
      { name: '惊蛰', date: getSolarTermDate(currentYear, 4) },
      { name: '春分', date: getSolarTermDate(currentYear, 5) },
      { name: '清明', date: getSolarTermDate(currentYear, 6) },
      { name: '谷雨', date: getSolarTermDate(currentYear, 7) },
      { name: '立夏', date: getSolarTermDate(currentYear, 8) },
      { name: '小满', date: getSolarTermDate(currentYear, 9) },
      { name: '芒种', date: getSolarTermDate(currentYear, 10) },
      { name: '夏至', date: getSolarTermDate(currentYear, 11) },
      { name: '小暑', date: getSolarTermDate(currentYear, 12) },
      { name: '大暑', date: getSolarTermDate(currentYear, 13) },
      { name: '立秋', date: getSolarTermDate(currentYear, 14) },
      { name: '处暑', date: getSolarTermDate(currentYear, 15) },
      { name: '白露', date: getSolarTermDate(currentYear, 16) },
      { name: '秋分', date: getSolarTermDate(currentYear, 17) },
      { name: '寒露', date: getSolarTermDate(currentYear, 18) },
      { name: '霜降', date: getSolarTermDate(currentYear, 19) },
      { name: '立冬', date: getSolarTermDate(currentYear, 20) },
      { name: '小雪', date: getSolarTermDate(currentYear, 21) },
      { name: '大雪', date: getSolarTermDate(currentYear, 22) },
      { name: '冬至', date: getSolarTermDate(currentYear, 23) },
      { name: '小寒', date: getSolarTermDate(currentYear, 24) },
      { name: '大寒', date: getSolarTermDate(currentYear, 25) }
    ];

    // 获取未来30天内的节气
    const thirtyDaysLater = new Date(today);
    thirtyDaysLater.setDate(today.getDate() + 30);

    return solarTerms.filter(term => {
      return term.date >= today && term.date <= thirtyDaysLater;
    });
  };

  // 获取节气日期（简化版，实际节气日期需要精确计算）
  const getSolarTermDate = (year: number, termIndex: number): Date => {
    // 这里使用简化的计算方法，实际节气日期需要更精确的算法
    const baseDate = new Date(year, 0, 1); // 1月1日
    const daysPerTerm = 365.25 / 24; // 每个节气大约15.2天
    const daysToAdd = Math.floor(daysPerTerm * termIndex);
    const termDate = new Date(baseDate);
    termDate.setDate(baseDate.getDate() + daysToAdd);
    return termDate;
  };



  // 生成默认提醒（当AI调用失败时使用）
  const generateDefaultReminders = (data: any) => {
    const today = new Date();
    const activeGoals = (data.goals || []).filter((g: any) => !g.completed);
    const overdueTasks = (data.tasks || []).filter((t: any) => {
      if (!t.dueDate) return false;
      return new Date(t.dueDate) < today && !t.completed;
    });
    const todayTasks = (data.tasks || []).filter((t: any) => {
      if (!t.dueDate) return false;
      const taskDate = new Date(t.dueDate);
      return taskDate.toDateString() === today.toDateString() && !t.completed;
    });
    const lastMood = (data.emotionRecords || []).length > 0 ? 
      data.emotionRecords[data.emotionRecords.length - 1].mood : 5;
    const lastReflection = (data.reflections || []).length > 0 ? 
      data.reflections[data.reflections.length - 1] : null;
    const daysSinceLastReflection = lastReflection 
      ? Math.floor((today.getTime() - new Date(lastReflection.date).getTime()) / (1000 * 60 * 60 * 24))
      : 30;
    const todayPomodoroSessions = (data.pomodoroSessions || []).filter((session: any) => {
      const sessionDate = new Date(session.date);
      return sessionDate.toDateString() === today.toDateString();
    });
    const totalFocusTime = todayPomodoroSessions.reduce((total: number, session: any) => 
      total + (session.duration || 25), 0
    );
    
    return [
      {
        type: "goal",
        title: "目标提醒",
        content: activeGoals.length > 0 
          ? `你有${activeGoals.length}个进行中的目标，继续保持动力！`
          : "还没有设定目标，可以考虑设定一些短期和长期目标。",
        priority: "medium"
      },
      {
        type: "task",
        title: "任务提醒",
        content: overdueTasks.length > 0 
          ? `你有${overdueTasks.length}个逾期任务需要优先处理。`
          : todayTasks.length > 0
          ? `今天有${todayTasks.length}个任务需要完成，合理安排时间。`
          : "今天没有待办任务，可以专注于重要项目或学习新技能。",
        priority: overdueTasks.length > 0 ? "high" : "medium"
      },
      {
        type: "emotion",
        title: "情绪提醒",
        content: lastMood < 4 
          ? "最近情绪状态较低，建议进行一些放松活动或与朋友交流。"
          : lastMood > 7
          ? "最近情绪状态很好，保持这种积极的心态！"
          : "情绪状态平稳，继续保持良好的生活习惯。",
        priority: lastMood < 4 ? "high" : "medium"
      },
      {
        type: "reflection",
        title: "反思提醒",
        content: daysSinceLastReflection > 7 
          ? `距离上次反思已经过去${daysSinceLastReflection}天，建议花些时间回顾和总结。`
          : "保持反思的习惯有助于个人成长。",
        priority: daysSinceLastReflection > 7 ? "high" : "low"
      },
      {
        type: "pomodoro",
        title: "专注提醒",
        content: totalFocusTime === 0 
          ? "今天还没有开始专注工作，试试番茄工作法提高效率。"
          : `今天已经专注了${totalFocusTime}分钟，继续保持！`,
        priority: totalFocusTime === 0 ? "medium" : "low"
      }
    ];
  };

  // 生成所有提醒内容 - 优化为单次AI调用
  const generateAllReminders = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const data = await fetchAllComponentData();
      
      // 保存处理后的数据到组件状态
      setProcessedData(data);
      
      // 准备所有数据
      const userProfile = data.userProfile || {};
      const goals = data.goals || [];
      const tasks = data.tasks || [];
      const emotions = data.emotionRecords || [];
      const lifeMapEvents = data.lifeMapEvents || [];
      const socialContacts = data.socialContacts || [];
      const futureLetters = (data as any).futureLetters || [];
      const reflections = data.reflections || [];
      const pomodoroSessions = data.pomodoroSessions || [];
      const upcomingFestivals = data.upcomingFestivals || [];
      const upcomingSolarTerms = data.upcomingSolarTerms || [];

      // 计算统计数据
      const today = new Date();
      const timeContext = {
        currentDate: today.toISOString().split('T')[0], // YYYY-MM-DD格式
        dayOfWeek: today.getDay(), // 0-6，0为周日
        dayOfMonth: today.getDate(),
        month: today.getMonth() + 1, // 1-12
        year: today.getFullYear(),
        isWeekend: today.getDay() === 0 || today.getDay() === 6,
        isMonthStart: today.getDate() === 1,
        isMonthEnd: today.getDate() >= 28, // 简化处理
        isQuarterStart: today.getMonth() % 3 === 0 && today.getDate() === 1,
        isQuarterEnd: today.getMonth() % 3 === 2 && today.getDate() >= 28
      };

      // 任务分析
      const overdueTasks = tasks.filter(task => {
        if (!task.dueDate) return false;
        return new Date(task.dueDate) < today && !task.completed;
      });
      const highPriorityTasks = tasks.filter(task => task.priority === 'high' && !task.completed);
      const todayTasks = tasks.filter(task => {
        if (!task.dueDate) return false;
        const taskDate = new Date(task.dueDate);
        return taskDate.toDateString() === today.toDateString() && !task.completed;
      });
      const completedTasks = tasks.filter(task => task.completed);
      const taskCompletionRate = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;
      
      // 获取任务类别分布
      const tasksByCategory = tasks.reduce((acc, task) => {
        const category = task.category || '未分类';
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // 情绪分析
      const recentEmotions = emotions.slice(-7);
      const avgEmotionScore = recentEmotions.length > 0 
        ? recentEmotions.reduce((sum, e) => sum + (e.mood || 5), 0) / recentEmotions.length 
        : 5;
      const lastMood = emotions.length > 0 ? emotions[emotions.length - 1].mood : 5;
      const lowMoodDays = recentEmotions.filter(e => (e.mood || 5) < 4).length;
      
      // 情绪趋势分析
      const emotionTrend = emotions.length > 7 ? 
        (() => {
          const recent = emotions.slice(-7).reduce((sum, e) => sum + (e.mood || 5), 0) / 7;
          const previous = emotions.slice(-14, -7).reduce((sum, e) => sum + (e.mood || 5), 0) / 7;
          if (recent > previous + 0.5) return "上升";
          if (recent < previous - 0.5) return "下降";
          return "稳定";
        })() : "数据不足";

      // 目标分析
      const activeGoals = goals.filter(goal => !goal.completed);
      const completedGoals = goals.filter(goal => goal.completed);
      const goalsByCategory = activeGoals.reduce((acc, goal) => {
        acc[goal.category || '未分类'] = (acc[goal.category || '未分类'] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      // 获取即将到期的目标
      const upcomingGoals = activeGoals.filter(goal => {
        if (!goal.deadline) return false;
        const daysUntil = Math.ceil((new Date(goal.deadline).getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        return daysUntil >= 0 && daysUntil <= 7;
      });

      // 人生地图分析
      const recentMilestones = lifeMapEvents.filter(event => {
        const eventDate = new Date(event.date);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return eventDate >= thirtyDaysAgo && event.type === 'milestone';
      });
      
      // 获取即将到来的事件
      const upcomingEvents = lifeMapEvents.filter(event => {
        const eventDate = new Date(event.date);
        const thirtyDaysLater = new Date();
        thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);
        return eventDate >= today && eventDate <= thirtyDaysLater;
      });
      
      // 获取所有事件，按类型分类
      const allEvents = lifeMapEvents || [];
      const milestones = allEvents.filter(event => event.type === 'milestone');
      const achievements = allEvents.filter(event => event.type === 'achievement');
      const challenges = allEvents.filter(event => event.type === 'challenge');
      const memories = allEvents.filter(event => event.type === 'memory');
      
      // 获取带有情感标注的事件
      const eventsWithEmotions = allEvents.filter(event => event.emotion && event.emotion.trim() !== '');
      
      // 获取带有教训/收获的事件
      const eventsWithLessons = allEvents.filter(event => event.lesson && event.lesson.trim() !== '');
      
      // 获取最近的重要事件（包括里程碑、成就、挑战）
      const recentImportantEvents = allEvents.filter(event => {
        const eventDate = new Date(event.date);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return eventDate >= thirtyDaysAgo && ['milestone', 'achievement', 'challenge'].includes(event.type);
      });
      
      // 获取人生地图中的目标
      const lifeMapGoals = allEvents.filter(event => event.type === 'goal');
      const activeLifeMapGoals = lifeMapGoals.filter(goal => goal.status !== 'completed');
      const completedLifeMapGoals = lifeMapGoals.filter(goal => goal.status === 'completed');
      
      // 计算人生事件的时间分布
      const eventsByYear = allEvents.reduce((acc, event) => {
        const year = new Date(event.date).getFullYear();
        acc[year] = (acc[year] || 0) + 1;
        return acc;
      }, {} as Record<number, number>);

      // 反思分析
      const lastReflection = reflections.length > 0 ? reflections[reflections.length - 1] : null;
      const daysSinceLastReflection = lastReflection 
        ? Math.floor((today.getTime() - new Date(lastReflection.date).getTime()) / (1000 * 60 * 60 * 24))
        : 30;
      
      // 获取最近30天内的反思数量
      const recentReflections = reflections.filter(reflection => {
        const reflectionDate = new Date(reflection.date);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return reflectionDate >= thirtyDaysAgo;
      });

      // 番茄钟分析
      const todayPomodoroSessions = pomodoroSessions.filter(session => {
        const sessionDate = new Date(session.date);
        return sessionDate.toDateString() === today.toDateString();
      });
      const totalFocusTime = todayPomodoroSessions.reduce((total, session) => 
        total + (session.duration || 25), 0
      );
      
      // 获取本周的番茄钟数据
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const weekPomodoroSessions = pomodoroSessions.filter(session => {
        const sessionDate = new Date(session.date);
        return sessionDate >= weekAgo;
      });
      const weeklyFocusTime = weekPomodoroSessions.reduce((total, session) => 
        total + (session.duration || 25), 0
      );
      const weeklyAverage = weekPomodoroSessions.length > 0 ? 
        Math.round(weeklyFocusTime / weekPomodoroSessions.length) : 0;

      // 社交网络分析
      const recentContacts = socialContacts.filter(contact => {
        if (!contact.lastContact) return false;
        const lastContactDate = new Date(contact.lastContact);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return lastContactDate >= thirtyDaysAgo;
      });

      // 计算生日信息
      const upcomingBirthdays = socialContacts.filter(contact => {
        if (!contact.importantDates?.birthday) return false;
        const birthdayDate = new Date(contact.importantDates.birthday);
        const thisYearBirthday = new Date(today.getFullYear(), birthdayDate.getMonth(), birthdayDate.getDate());
        const daysUntilBirthday = Math.ceil((thisYearBirthday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        // 如果生日已过，计算下一年的生日
        if (daysUntilBirthday < 0) {
          const nextYearBirthday = new Date(today.getFullYear() + 1, birthdayDate.getMonth(), birthdayDate.getDate());
          const daysUntilNextBirthday = Math.ceil((nextYearBirthday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
          return daysUntilNextBirthday <= 7;
        }
        return daysUntilBirthday >= 0 && daysUntilBirthday <= 7;
      });

      const todayBirthdays = socialContacts.filter(contact => {
        if (!contact.importantDates?.birthday) return false;
        const birthdayDate = new Date(contact.importantDates.birthday);
        return birthdayDate.getMonth() === today.getMonth() && birthdayDate.getDate() === today.getDate();
      });

      // 获取今日的未来信件
      const todaysLetters = futureLetters.filter(letter => {
        if (!letter.targetDate) return false;
        const targetDate = new Date(letter.targetDate);
        return targetDate.toDateString() === today.toDateString() && !letter.isRead;
      });

      // 构建更全面的数据结构
      const comprehensiveData = {
        // 时间上下文
        timeContext,
        
        // 用户档案
        userProfile: {
          name: userProfile.name || "用户",
          preferences: userProfile.preferences || {},
          habits: userProfile.habits || {},
          ...userProfile
        },
        
        // 任务数据
        tasks: {
          total: tasks.length,
          completed: completedTasks.length,
          overdue: overdueTasks.length,
          highPriority: highPriorityTasks.length,
          today: todayTasks.length,
          completionRate: taskCompletionRate,
          byCategory: tasksByCategory,
          recentCompleted: completedTasks.slice(-5).map(t => ({ title: t.title, completedDate: t.completedDate }))
        },
        
        // 情绪数据
        emotions: {
          currentScore: lastMood,
          weeklyAverage: avgEmotionScore,
          trend: emotionTrend,
          lowMoodDays: lowMoodDays,
          records: recentEmotions.slice(-7).map(e => ({ 
            date: e.date, 
            mood: e.mood, 
            note: e.note 
          }))
        },
        
        // 目标数据
        goals: {
          total: goals.length,
          active: activeGoals.length,
          completed: completedGoals.length,
          byCategory: goalsByCategory,
          upcomingDeadlines: upcomingGoals.map(g => ({ 
            title: g.title, 
            deadline: g.deadline,
            category: g.category 
          }))
        },
        
        // 人生地图数据
        lifeMap: {
          // 基本统计
          totalEvents: allEvents.length,
          milestones: milestones.length,
          achievements: achievements.length,
          challenges: challenges.length,
          memories: memories.length,
          
          // 目标相关
          goals: {
            total: lifeMapGoals.length,
            active: activeLifeMapGoals.length,
            completed: completedLifeMapGoals.length,
            activeGoals: activeLifeMapGoals.map(g => ({ 
              title: g.title, 
              category: g.category,
              progress: g.progress || 0,
              deadline: g.deadline
            }))
          },
          
          // 最近重要事件（包含情感和教训）
          recentMilestones: recentMilestones.map(m => ({ 
            title: m.title, 
            date: m.date,
            type: m.type,
            emotion: m.emotion,
            lesson: m.lesson
          })),
          
          recentImportantEvents: recentImportantEvents.map(e => ({
            title: e.title,
            date: e.date,
            type: e.type,
            emotion: e.emotion,
            lesson: e.lesson,
            description: e.description
          })),
          
          // 即将到来的事件
          upcomingEvents: upcomingEvents.map(e => ({ 
            title: e.title, 
            date: e.date,
            type: e.type,
            description: e.description
          })),
          
          // 带有情感标注的事件
          eventsWithEmotions: eventsWithEmotions.slice(-5).map(e => ({
            title: e.title,
            date: e.date,
            type: e.type,
            emotion: e.emotion
          })),
          
          // 带有教训/收获的事件
          eventsWithLessons: eventsWithLessons.slice(-5).map(e => ({
            title: e.title,
            date: e.date,
            type: e.type,
            lesson: e.lesson
          })),
          
          // 时间分布
          eventsByYear,
          
          // 最近记忆
          recentMemories: memories.slice(-3).map(m => ({
            title: m.title,
            date: m.date,
            description: m.description,
            emotion: m.emotion
          }))
        },
        
        // 反思数据
        reflections: {
          lastReflectionDate: lastReflection ? lastReflection.date : null,
          daysSinceLastReflection,
          recentCount: recentReflections.length,
          frequency: recentReflections.length >= 4 ? "频繁" : 
                   recentReflections.length >= 2 ? "适中" : "较少"
        },
        
        // 番茄钟数据
        pomodoro: {
          todaySessions: todayPomodoroSessions.length,
          todayFocusTime: totalFocusTime,
          weeklySessions: weekPomodoroSessions.length,
          weeklyFocusTime: weeklyFocusTime,
          weeklyAverage: weeklyAverage
        },
        
        // 社交数据
        social: {
          totalContacts: socialContacts.length,
          recentContacts: recentContacts.length,
          upcomingBirthdays: upcomingBirthdays.length,
          todayBirthdays: todayBirthdays.length
        },
        
        // 特殊日期
        specialDates: {
          upcomingFestivals: upcomingFestivals.map(f => ({ 
            name: f.name, 
            date: f.date.toISOString().split('T')[0] 
          })),
          upcomingSolarTerms: upcomingSolarTerms.map(s => ({ 
            name: s.name, 
            date: s.date.toISOString().split('T')[0] 
          }))
        },
        
        // 日历数据
        calendar: {
          stats: data.calendarStats || {},
          insights: data.calendarInsights || {},
          events: data.calendarEvents || 0,
          tasks: data.calendarTasks || 0,
          completedTasks: data.calendarCompletedTasks || 0,
          completionRate: data.calendarCompletionRate || 0,
          todayEvents: data.todayEvents || [],
          todayTasks: data.todayTasks || [],
          upcomingEvents: data.upcomingEvents || [],
          upcomingTasks: data.upcomingTasks || []
        }
      };

      // 构建综合提示词，让AI一次性生成所有提醒
      const comprehensivePrompt = `作为用户的智能生活助手，请基于以下全面的数据，生成个性化的智能提醒。请分析用户的当前状态和需求，提供有针对性的建议和提醒。

## 时间上下文
当前日期：${timeContext.currentDate}，星期${timeContext.dayOfWeek === 0 ? '日' : timeContext.dayOfWeek}，${timeContext.month}月${timeContext.dayOfMonth}日
特殊时间点：${timeContext.isWeekend ? '周末' : '工作日'}，${timeContext.isMonthStart ? '月初' : ''}，${timeContext.isMonthEnd ? '月末' : ''}，${timeContext.isQuarterStart ? '季度初' : ''}，${timeContext.isQuarterEnd ? '季度末' : ''}

## 用户档案
姓名：${comprehensiveData.userProfile.name}
偏好设置：${JSON.stringify(comprehensiveData.userProfile.preferences)}
习惯：${JSON.stringify(comprehensiveData.userProfile.habits)}

## 任务数据
总任务数：${comprehensiveData.tasks.total}
已完成：${comprehensiveData.tasks.completed}，完成率：${comprehensiveData.tasks.completionRate}%
逾期任务：${comprehensiveData.tasks.overdue}个
高优先级任务：${comprehensiveData.tasks.highPriority}个
今日任务：${comprehensiveData.tasks.today}个
任务类别分布：${JSON.stringify(comprehensiveData.tasks.byCategory)}
最近完成的任务：${JSON.stringify(comprehensiveData.tasks.recentCompleted)}

## 情绪数据
当前情绪评分：${comprehensiveData.emotions.currentScore}/10
周平均情绪：${comprehensiveData.emotions.weeklyAverage}/10
情绪趋势：${comprehensiveData.emotions.trend}
低情绪天数：${comprehensiveData.emotions.lowMoodDays}天
最近情绪记录：${JSON.stringify(comprehensiveData.emotions.records)}

## 目标数据
总目标数：${comprehensiveData.goals.total}
进行中：${comprehensiveData.goals.active}个，已完成：${comprehensiveData.goals.completed}个
目标类别分布：${JSON.stringify(comprehensiveData.goals.byCategory)}
即将到期的目标：${JSON.stringify(comprehensiveData.goals.upcomingDeadlines)}

## 人生地图数据
总事件数：${comprehensiveData.lifeMap.totalEvents}
里程碑：${comprehensiveData.lifeMap.milestones}个
成就：${comprehensiveData.lifeMap.achievements}个
挑战：${comprehensiveData.lifeMap.challenges}个
记忆：${comprehensiveData.lifeMap.memories}个

人生地图目标：
- 总目标数：${comprehensiveData.lifeMap.goals.total}
- 进行中：${comprehensiveData.lifeMap.goals.active}个
- 已完成：${comprehensiveData.lifeMap.goals.completed}个
- 进行中的目标：${JSON.stringify(comprehensiveData.lifeMap.goals.activeGoals)}

最近的里程碑：${JSON.stringify(comprehensiveData.lifeMap.recentMilestones)}
最近的重要事件：${JSON.stringify(comprehensiveData.lifeMap.recentImportantEvents)}
即将到来的事件：${JSON.stringify(comprehensiveData.lifeMap.upcomingEvents)}
带有情感标注的事件：${JSON.stringify(comprehensiveData.lifeMap.eventsWithEmotions)}
带有教训/收获的事件：${JSON.stringify(comprehensiveData.lifeMap.eventsWithLessons)}
最近的记忆：${JSON.stringify(comprehensiveData.lifeMap.recentMemories)}
事件时间分布：${JSON.stringify(comprehensiveData.lifeMap.eventsByYear)}

## 反思数据
上次反思日期：${comprehensiveData.reflections.lastReflectionDate}
距离上次反思：${comprehensiveData.reflections.daysSinceLastReflection}天
最近30天反思次数：${comprehensiveData.reflections.recentCount}
反思频率：${comprehensiveData.reflections.frequency}

## 番茄钟数据
今日番茄钟会话：${comprehensiveData.pomodoro.todaySessions}次
今日专注时间：${comprehensiveData.pomodoro.todayFocusTime}分钟
本周番茄钟会话：${comprehensiveData.pomodoro.weeklySessions}次
本周专注时间：${comprehensiveData.pomodoro.weeklyFocusTime}分钟
本周平均专注时间：${comprehensiveData.pomodoro.weeklyAverage}分钟

## 社交数据
总联系人：${comprehensiveData.social.totalContacts}人
最近联系：${comprehensiveData.social.recentContacts}人
本周生日：${comprehensiveData.social.upcomingBirthdays}人，今日生日：${comprehensiveData.social.todayBirthdays}人

## 特殊日期
即将到来的节日：${JSON.stringify(comprehensiveData.specialDates.upcomingFestivals)}
即将到来的节气：${JSON.stringify(comprehensiveData.specialDates.upcomingSolarTerms)}

## 日历数据
日历事件总数：${comprehensiveData.calendar.events}
日历任务总数：${comprehensiveData.calendar.tasks}
日历已完成任务：${comprehensiveData.calendar.completedTasks}
日历任务完成率：${comprehensiveData.calendar.completionRate}%
日历统计详情：${JSON.stringify(comprehensiveData.calendar.stats)}
日历AI洞察：${JSON.stringify(comprehensiveData.calendar.insights)}
今日日历事件：${JSON.stringify(comprehensiveData.calendar.todayEvents.map(e => ({ title: e.title, category: e.category, time: e.allDay ? '全天' : `${e.startDate}-${e.endDate}` })))}
今日日历任务：${JSON.stringify(comprehensiveData.calendar.todayTasks.map(t => ({ title: t.title, priority: t.priority, status: t.status })))}
即将到来的日历事件：${JSON.stringify(comprehensiveData.calendar.upcomingEvents.slice(0, 5).map(e => ({ title: e.title, date: e.startDate, category: e.category })))}
即将到来的日历任务：${JSON.stringify(comprehensiveData.calendar.upcomingTasks.slice(0, 5).map(t => ({ title: t.title, dueDate: t.dueDate, priority: t.priority })))}

请基于以上数据，生成JSON格式的提醒内容，包含以下类型：
1. goal - 目标提醒
2. task - 任务提醒
3. emotion - 情绪提醒
4. reflection - 反思提醒
5. milestone - 里程碑提醒
6. achievement - 成就提醒
7. challenge - 挑战提醒
8. memory - 记忆提醒
9. social - 社交提醒
10. festival - 节日提醒
11. solarTerm - 节气提醒
12. lifeEvent - 生活事件提醒
13. lifeMapGoal - 人生地图目标提醒
14. lesson - 教训/收获提醒

每个提醒对象应包含：
- type: 提醒类型
- title: 提醒标题
- content: 提醒内容（详细、个性化）
- priority: 优先级（high/medium/low）
- icon: 图标名称（可选）

请确保提醒内容：
1. 个性化，基于用户的具体数据
2. 有洞察力，提供有价值的建议
3. 积极正面，鼓励用户
4. 具体可操作，提供明确的行动建议
5. 考虑时间上下文，如周末、月末等特殊情况

请只返回有效的JSON格式，不要包含其他解释文字。`;

      // 记录请求调试信息
      if (window.logAIDebug) {
        window.logAIDebug('request', {
          prompt: comprehensivePrompt,
          data: comprehensiveData,
          timeContext
        }, 'generateAllReminders', 'POST');
      }

      // 调用AI服务获取综合提醒
      const aiResponse = await callQwenModel(comprehensivePrompt, 'data-analyst');
      
      // 记录响应调试信息
      if (window.logAIDebug) {
        window.logAIDebug('response', {
          response: aiResponse,
          type: typeof aiResponse
        }, 'generateAllReminders', 'POST');
      }
      
      // 记录响应调试信息
      if (window.logAIDebug) {
        window.logAIDebug('response', {
          response: aiResponse
        }, 'generateAllReminders', 'POST', aiResponse?.success ? 200 : 500);
      }
      
      // 解析AI响应
      let aiReminders;
      try {
        // 检查AI响应是否成功
        if (aiResponse && aiResponse.success) {
          // 确保aiResponse.content存在
          let responseContent = aiResponse.content || '';
          
          // 移除可能的Markdown代码块标记
          if (responseContent.includes('```json')) {
            responseContent = responseContent.replace(/```json\n?/, '').replace(/\n?```$/, '');
          } else if (responseContent.includes('```')) {
            responseContent = responseContent.replace(/```\n?/, '').replace(/\n?```$/, '');
          }
          
          if (responseContent.trim()) {
            aiReminders = JSON.parse(responseContent);
          } else {
            console.warn("AI返回空内容，使用默认提醒");
            aiReminders = generateDefaultReminders(data);
          }
        } else {
          // AI调用失败，使用默认提醒
          console.error("AI调用失败:", aiResponse?.error || "未知错误");
          aiReminders = generateDefaultReminders(data);
        }
      } catch (error) {
        console.error("AI响应解析失败:", error);
        console.log("AI响应内容:", aiResponse);
        // 如果解析失败，使用默认提醒
        aiReminders = generateDefaultReminders(data);
      }

      // 处理AI返回的提醒数据
      // AI返回的数据已经按类型分组，直接使用
      const remindersByType = aiReminders;

      // 更新提醒状态
      setReminders({
        goal: remindersByType.goal?.content || "",
        task: remindersByType.task?.content || "",
        emotion: remindersByType.emotion?.content || "",
        health: remindersByType.health?.content || "",
        lifeMap: remindersByType.milestone?.content || "",
        risk: remindersByType.risk?.content || "",
        reflection: remindersByType.reflection?.content || "",
        planning: remindersByType.planning?.content || "",
        fortune: remindersByType.fortune?.content || ""
      });

      // 原生提醒：未来信件与生日
      if ('Notification' in window) {
        if (todayBirthdays.length > 0 && Notification.permission === 'granted') {
          new Notification('生日提醒', { body: `${todayBirthdays.map((c: any) => c.name).join('、')} 今天生日，别忘了送上祝福！` });
        } else if (Notification.permission !== 'denied') {
          Notification.requestPermission();
        }
        if (todaysLetters.length > 0 && Notification.permission === 'granted') {
          new Notification('未来信件已送达', { body: `您有 ${todaysLetters.length} 封未来信件今日到达` });
        }
      }
    } catch (err) {
      console.error("生成提醒时出错:", err);
      setError("生成提醒失败，请稍后再试");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    generateAllReminders();
  }, []);

  // 渲染单个提醒项
  const renderReminderItem = (type: string, content: string, priority: string = 'normal') => {
    const getTypeClass = (type: string) => {
      switch (type) {
        case 'goal': return 'goal';
        case 'task': return 'task';
        case 'emotion': return 'emotion';
        case 'lifemap': return 'lifemap';
        case 'health': return 'health';
        case 'fortune': return 'fortune';
        case 'risk': return 'risk';
        case 'reflection': return 'reflection';
        case 'planning': return 'planning';
        default: return '';
      }
    };

    const getTypeIcon = (type: string) => {
      switch (type) {
        case 'goal': return '🎯';
        case 'task': return '📋';
        case 'emotion': return '😊';
        case 'lifemap': return '🗺️';
        case 'health': return '💪';
        case 'fortune': return '🔮';
        case 'risk': return '⚠️';
        case 'reflection': return '💭';
        case 'planning': return '📅';
        default: return '💡';
      }
    };

    const getTypeLabel = (type: string) => {
      switch (type) {
        case 'goal': return '目标提醒';
        case 'task': return '任务提醒';
        case 'emotion': return '情绪提醒';
        case 'lifemap': return '人生地图';
        case 'health': return '健康提醒';
        case 'fortune': return '运势提醒';
        case 'risk': return '风险提醒';
        case 'reflection': return '反思提醒';
        case 'planning': return '规划提醒';
        default: return '智能提醒';
      }
    };

    const isExpanded = expandedItems.has(type);
    const needsExpandButton = content && content.length > 100; // 如果内容超过100字，显示展开按钮

    const toggleExpanded = () => {
      setExpandedItems(prev => {
        const newSet = new Set(prev);
        if (newSet.has(type)) {
          newSet.delete(type);
        } else {
          newSet.add(type);
        }
        return newSet;
      });
    };

    return (
      <div 
        key={type} 
        className={`reminder-item ${getTypeClass(type)} ${priority === 'high' ? 'highlight' : ''} ${isExpanded ? 'expanded' : ''}`}
      >
        <div className="reminder-item-header">
          <span className="reminder-item-icon">{getTypeIcon(type)}</span>
          <span className="reminder-item-type">{getTypeLabel(type)}</span>
        </div>
        <div className="reminder-item-content">
          {content}
        </div>
        {needsExpandButton && (
          <button 
            className="reminder-item-expand-btn" 
            onClick={toggleExpanded}
          >
            {isExpanded ? '收起' : '展开'}
          </button>
        )}
      </div>
    );
  };

  // 渲染标签页内容
  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="reminder-overview">
            {reminders.fortune && renderReminderItem('fortune', reminders.fortune)}
            {reminders.emotion && renderReminderItem('emotion', reminders.emotion)}
            {reminders.health && renderReminderItem('health', reminders.health)}
            {reminders.task && renderReminderItem('task', reminders.task)}
            {reminders.goal && renderReminderItem('goal', reminders.goal)}
            {reminders.lifeMap && renderReminderItem('lifemap', reminders.lifeMap)}
            {reminders.risk && renderReminderItem('risk', reminders.risk, 'high')}
            {reminders.reflection && renderReminderItem('reflection', reminders.reflection)}
            {reminders.planning && renderReminderItem('planning', reminders.planning)}
            {/* 日历事件和任务展示 */}
            {(() => {
              const today = new Date();
              const todayEvents = processedData?.calendar?.todayEvents || [];
              const todayTasks = processedData?.calendar?.todayTasks || [];
              const upcomingEvents = processedData?.calendar?.upcomingEvents || [];
              const upcomingTasks = processedData?.calendar?.upcomingTasks || [];
              
              // 今日事件
              if (todayEvents.length > 0) {
                return renderReminderItem('planning', `今日事件：${todayEvents.map(e => `${e.title} (${e.allDay ? '全天' : e.startDate})`).join('、')}`);
              }
              return null;
            })()}
            {(() => {
              const todayTasks = processedData?.calendar?.todayTasks || [];
              
              // 今日任务
              if (todayTasks.length > 0) {
                return renderReminderItem('task', `今日任务：${todayTasks.map(t => `${t.title} (${t.priority}优先级)`).join('、')}`);
              }
              return null;
            })()}
            {(() => {
              const upcomingEvents = processedData?.calendar?.upcomingEvents || [];
              
              // 即将到来的事件
              if (upcomingEvents.length > 0) {
                return renderReminderItem('planning', `即将到来的事件：${upcomingEvents.slice(0, 3).map(e => `${e.title} (${e.startDate})`).join('、')}`);
              }
              return null;
            })()}
            {(() => {
              const upcomingTasks = processedData?.calendar?.upcomingTasks || [];
              
              // 即将到来的任务
              if (upcomingTasks.length > 0) {
                return renderReminderItem('task', `即将到来的任务：${upcomingTasks.slice(0, 3).map(t => `${t.title} (${t.dueDate})`).join('、')}`);
              }
              return null;
            })()}
            {/* 新增：到达的未来信件与生日卡片 */}
            {(() => {
              const today = new Date();
              const futureLetters = (window as any).sopSystem?.dataStore?.getData?.('FutureLetter')?.letters || [];
              const todaysLetters = (futureLetters || []).filter((l: any) => !l.isRead && new Date(l.targetDate).toDateString() === today.toDateString());
              if (todaysLetters.length > 0) {
                return renderReminderItem('planning', `未来信件今日送达：${todaysLetters.map((l: any) => `《${l.title}》`).join('、')}`);
              }
              return null;
            })()}
            {(() => {
              const contacts = (window as any).sopSystem?.dataStore?.getData?.('SocialNetwork')?.contacts || [];
              const today = new Date();
              const upcoming = (contacts || []).filter((c: any) => {
                const ts = c.importantDates?.birthday;
                if (!ts) return false;
                const bd = new Date(ts);
                const next = new Date(today.getFullYear(), bd.getMonth(), bd.getDate());
                const diffDays = Math.ceil((next.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                return diffDays >= 0 && diffDays <= 7;
              });
              if (upcoming.length > 0) {
                const todays = upcoming.filter((c: any) => {
                  const bd = new Date(c.importantDates?.birthday);
                  return bd.getMonth() === today.getMonth() && bd.getDate() === today.getDate();
                });
                const msg = todays.length > 0
                  ? `今天生日：${todays.map((c: any) => c.name).join('、')}`
                  : `最近一周生日：${upcoming.map((c: any) => c.name).join('、')}`;
                return renderReminderItem('planning', msg);
              }
              return null;
            })()}
            {!Object.values(reminders).some(Boolean) && (
              <div className="reminder-item">暂无特别提醒，保持良好的生活和工作状态！</div>
            )}
          </div>
        );
      case 'reflection':
        return (
          <div className="reminder-reflection">
            <h4>目标与进展回顾</h4>
            <p>明确初始目标（量化或质化），记录实际进展，分析目标与实际情况的偏差原因。</p>
            
            <h4>表现评估</h4>
            <p>识别个人强项与优势，诚实地评估不足之处，并分析这些因素对成就或任务完成的影响。</p>
            
            <h4>经验与教训总结</h4>
            <p>从成功和失败中提炼具体经验，例如新学到的技能、知识或行为模式。</p>
            
            <h4>计划执行检查</h4>
            <p>评估日常安排的有效性、休息与恢复是否充足，以及任务执行中的效率波动。</p>
            
            <h4>情绪与心态管理</h4>
            <p>回顾压力下的情绪调节策略，提醒保持积极心态，避免消极思维。</p>
            
            <h4>支持系统与反馈</h4>
            <p>检查是否建立了有效的反馈机制，并识别需要改进的具体行动步骤。</p>
            
            <h4>基础与系统巩固</h4>
            <p>提醒关注基础知识积累、细节把控，以及学习或工作系统的完善。</p>
          </div>
        );
      case 'planning':
        return (
          <div className="reminder-planning">
            <h4>目标设定</h4>
            <p>基于反思结果，设定短期（具体、可衡量）和长期（更具挑战性）目标，覆盖职业、健康、人际关系等领域。</p>
            
            <h4>行动计划制定</h4>
            <p>为每个目标列出具体行动步骤、时间表和资源需求，并规划如何获取新技能或知识。</p>
            
            <h4>持续改进机制</h4>
            <p>将反思视为周期性过程，定期回顾进度，调整计划以适应变化，并保持灵活性应对外部环境或自身需求。</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`smart-reminder-card ${className}`}>
      <div className="card-header">
        <h3 className="card-title">
          <span className="mr-2">💡</span>
          智能提醒
        </h3>
        <button 
          className="refresh-btn" 
          onClick={generateAllReminders}
          disabled={isLoading}
          title="刷新提醒"
        >
          {isLoading ? '⏳' : '🔄'}
        </button>
      </div>
      <div className="card-body">
        {isLoading ? (
          <div className="reminder-loading">
            <span>正在分析您的数据并生成个性化提醒...</span>
          </div>
        ) : error ? (
          <div className="reminder-error">
            <span>{error}</span>
          </div>
        ) : (
          <div className="reminder-content">
            <div className="reminder-tabs">
              <button 
                className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}
              >
                今日提醒
              </button>
              <button 
                className={`tab-btn ${activeTab === 'reflection' ? 'active' : ''}`}
                onClick={() => setActiveTab('reflection')}
              >
                反思指南
              </button>
              <button 
                className={`tab-btn ${activeTab === 'planning' ? 'active' : ''}`}
                onClick={() => setActiveTab('planning')}
              >
                规划指南
              </button>
            </div>
            {renderTabContent()}
          </div>
        )}
      </div>
    </div>
  );
};

export default SmartReminderCard;