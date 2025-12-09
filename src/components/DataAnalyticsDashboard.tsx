import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Target, 
  Clock, 
  Brain, 
  Calendar, 
  BarChart3, 
  PieChart, 
  Activity, 
  Users, 
  Zap, 
  Lightbulb, 
  RefreshCw, 
  Download, 
  Filter, 
  Eye, 
  EyeOff,
  BarChart,
  LineChart,
  PieChart as PieChartIcon,
  Radar,
  ScatterChart
} from 'lucide-react';
import {
  TrendLineChart,
  AreaChartComponent,
  BarChartComponent,
  PieChartComponent,
  RadarChartComponent,
  TimeSeriesData,
  CategoryData,
  ScatterChartComponent,
  ScatterData
} from './charts/ChartTypes';
import { LocalDataService } from '@/services/localDataService';
import { PredictionService } from '@/services/predictionService';
import { computePearson } from '@/services/dataAnalysisService';
import { format, subDays } from 'date-fns';
import { getData, saveData } from '@/services/storageService';
import { testDataServices } from '@/services/testDataService';
import { BehaviorPredictionModel } from '@/ml/BehaviorPredictionModel.js';

interface DashboardData {
  taskStats: {
    total: number;
    completed: number;
    pending: number;
    overdue: number;
    completionRate: number;
    priorityDistribution: CategoryData[];
    completionTrend: TimeSeriesData[];
  };
  emotionStats: {
    averageMood: number;
    moodTrend: 'improving' | 'stable' | 'declining';
    dominantEmotion: string;
    emotionLogCount: number;
    emotionDistribution: CategoryData[];
    moodTrendData: TimeSeriesData[];
  };
  pomodoroStats: {
    totalSessions: number;
    totalFocusTime: number;
    averageSessionLength: number;
    dailyGoalProgress: number;
    focusEfficiency: number;
    sessionTrend: TimeSeriesData[];
    hourlyDistribution: CategoryData[];
  };
  aiStats: {
    totalInteractions: number;
    averageConfidence: number;
    mostUsedFeature: string;
    learningProgress: number;
    interactionTrend: TimeSeriesData[];
    featureUsage: CategoryData[];
  };
  productivity: {
    daily: TimeSeriesData[];
    weekly: number[];
    monthly: number[];
    trend: 'up' | 'down' | 'stable';
    efficiencyScore: number;
    peakHours: CategoryData[];
  };
  habits: {
    streak: number;
    consistency: number;
    improvement: number;
    patterns: string[];
    habitRadar: Array<{ subject: string; value: number; fullMark: number }>;
  };
  predictions: {
    tomorrowProductivity: number;
    recommendedFocusTime: string;
    emotionForecast: string;
    taskCompletionProbability: number;
    productivityForecast: TimeSeriesData[];
    confidence: number;
  };
}

const DataAnalyticsDashboard: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [selectedTimeRange, setSelectedTimeRange] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [visibleCards, setVisibleCards] = useState({
    overview: true,
    taskAnalytics: true,
    emotionAnalytics: true,
    pomodoroAnalytics: true,
    aiAnalytics: true,
    productivityTrends: true,
    habitInsights: true,
    predictions: true
  });
  const [chartTypes, setChartTypes] = useState({
    taskTrend: 'line',
    emotionTrend: 'area',
    pomodoroTrend: 'bar',
    productivityTrend: 'line'
  });
  const [predictionMethod, setPredictionMethod] = useState<'linear' | 'movingAverage' | 'exponential'>('linear');
  const [behaviorRecommendations, setBehaviorRecommendations] = useState<Array<{ type: string; content: string; score?: number }>>([]);
  const behaviorModelRef = React.useRef<any>(null);

  const dataService = LocalDataService.getInstance();
  const predictionService = PredictionService.getInstance();

  useEffect(() => {
    (async () => {
      try {
        behaviorModelRef.current = new BehaviorPredictionModel();
        await behaviorModelRef.current.initialize();
        const recs = await behaviorModelRef.current.getPersonalizedRecommendations('local-user');
        setBehaviorRecommendations(recs || []);
      } catch (e) {
        console.warn('行为推荐模型初始化失败:', e);
      }
    })();
  }, []);

  // 加载数据
  const loadDashboardData = async () => {
    setIsLoading(true);
    
    try {
      console.log('=== 开始加载仪表板数据 ===');
      
      // 获取所有基础数据
      const [taskResult, emotionResult, pomodoroResult, aiResult, productivityResult, habitResult] = await Promise.all([
        dataService.getTaskData(),
        dataService.getEmotionData(),
        dataService.getPomodoroData(),
        dataService.getAIInteractionData(),
        dataService.getProductivityData(),
        dataService.getHabitData()
      ]);

      console.log('数据加载结果:', {
        taskResult: taskResult.success ? `成功，${taskResult.data?.length || 0}条数据` : '失败',
        emotionResult: emotionResult.success ? `成功，${emotionResult.data?.length || 0}条数据` : '失败',
        pomodoroResult: pomodoroResult.success ? '成功' : '失败',
        aiResult: aiResult.success ? `成功，${aiResult.data?.length || 0}条数据` : '失败',
        productivityResult: productivityResult.success ? `成功，${productivityResult.data?.length || 0}条数据` : '失败',
        habitResult: habitResult.success ? `成功，${habitResult.data?.length || 0}条数据` : '失败'
      });

      // 处理任务数据
      const tasks = taskResult.success ? taskResult.data : [];
      const taskStats = processTaskData(tasks);

      // 处理情绪数据
      const emotions = emotionResult.success ? emotionResult.data : [];
      const emotionStats = processEmotionData(emotions);

      // 处理番茄钟数据
      const pomodoroData = pomodoroResult.success ? pomodoroResult.data : {};
      const pomodoroStats = processPomodoroData(pomodoroData);

      // 处理AI数据
      const aiInteractions = aiResult.success ? aiResult.data : [];
      const aiStats = processAIData(aiInteractions);

      // 处理生产力数据
      const productivityData = productivityResult.success ? productivityResult.data : {};
      const productivity = processProductivityData(productivityData);

      // 处理习惯数据
      const habitData = habitResult.success ? habitResult.data : {};
      const habits = processHabitData(habitData);

      // 生成预测数据
      const predictions = generatePredictions(
        productivity.daily,
        emotions,
        tasks,
        pomodoroData.sessions || []
      );

      setDashboardData({
        taskStats,
        emotionStats,
        pomodoroStats,
        aiStats,
        productivity,
        habits,
        predictions
      });

      console.log('=== 仪表板数据加载完成 ===');
      console.log('最终数据结构:', {
        taskStats: taskStats ? '已处理' : '未处理',
        emotionStats: emotionStats ? '已处理' : '未处理',
        pomodoroStats: pomodoroStats ? '已处理' : '未处理',
        aiStats: aiStats ? '已处理' : '未处理',
        productivity: productivity ? '已处理' : '未处理',
        habits: habits ? '已处理' : '未处理',
        predictions: predictions ? '已处理' : '未处理'
      });

      setLastUpdated(new Date());
    } catch (error) {
      console.error('加载仪表板数据失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 处理任务数据
  const processTaskData = (tasks: any[]): any => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const pending = tasks.filter(t => t.status === 'pending').length;
    const overdue = tasks.filter(t => t.status === 'overdue').length;
    const completionRate = total > 0 ? (completed / total) * 100 : 0;

    // 优先级分布
    const priorityCount = tasks.reduce((acc, task) => {
      const priority = task.priority || 'medium';
      acc[priority] = (acc[priority] || 0) + 1;
      return acc;
    }, {});

    const priorityDistribution: CategoryData[] = Object.entries(priorityCount).map(([name, value]) => ({
      name: name === 'high' ? '高优先级' : name === 'medium' ? '中优先级' : '低优先级',
      value: value as number
    }));

    // 完成趋势（最近7天）
    const completionTrend: TimeSeriesData[] = Array.from({ length: 7 }, (_, i) => {
      const date = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd');
      const dayTasks = tasks.filter(task => {
        const taskDate = task.completedAt ? format(new Date(task.completedAt), 'yyyy-MM-dd') : null;
        return taskDate === date && task.status === 'completed';
      });
      
      return {
        date,
        value: dayTasks.length
      };
    });

    return {
      total,
      completed,
      pending,
      overdue,
      completionRate,
      priorityDistribution,
      completionTrend
    };
  };

  // 处理情绪数据
  const processEmotionData = (emotions: any[]): any => {
    if (emotions.length === 0) {
      return {
        averageMood: 5,
        moodTrend: 'stable',
        dominantEmotion: '中性',
        emotionLogCount: 0,
        emotionDistribution: [],
        moodTrendData: []
      };
    }

    const averageMood = emotions.reduce((sum, e) => sum + (e.intensity || 5), 0) / emotions.length;
    
    // 情绪分布
    const emotionCount = emotions.reduce((acc, emotion) => {
      const emotionName = emotion.emotion || '中性';
      acc[emotionName] = (acc[emotionName] || 0) + 1;
      return acc;
    }, {});

    const emotionDistribution: CategoryData[] = Object.entries(emotionCount)
      .slice(0, 6) // 只显示前6种情绪
      .map(([name, value]) => ({ name, value: value as number }));

    // 情绪趋势（最近7天）
    const moodTrendData: TimeSeriesData[] = Array.from({ length: 7 }, (_, i) => {
      const date = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd');
      const dayEmotions = emotions.filter(emotion => {
        const emotionDate = format(new Date(emotion.timestamp), 'yyyy-MM-dd');
        return emotionDate === date;
      });
      
      const avgMood = dayEmotions.length > 0 
        ? dayEmotions.reduce((sum, e) => sum + (e.intensity || 5), 0) / dayEmotions.length
        : 5;
      
      return {
        date,
        value: avgMood
      };
    });

    // 计算情绪趋势
    const moodTrend = calculateMoodTrendImproved(moodTrendData);
    const dominantEmotion = Object.entries(emotionCount).sort(([,a], [,b]) => (b as number) - (a as number))[0][0];

    return {
      averageMood,
      moodTrend,
      dominantEmotion,
      emotionLogCount: emotions.length,
      emotionDistribution,
      moodTrendData
    };
  };

  // 处理番茄钟数据
  const processPomodoroData = (pomodoroData: any): any => {
    const sessions = pomodoroData.sessions || [];
    const totalSessions = sessions.length;
    const totalFocusTime = sessions.reduce((sum: number, s: any) => sum + (s.duration || 0), 0);
    const averageSessionLength = totalSessions > 0 ? totalFocusTime / totalSessions : 0;
    const completedSessions = sessions.filter((s: any) => s.completed).length;
    const focusEfficiency = totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0;

    // 会话趋势（最近7天）
    const sessionTrend: TimeSeriesData[] = Array.from({ length: 7 }, (_, i) => {
      const date = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd');
      const daySessions = sessions.filter((session: any) => {
        const sessionDate = format(new Date(session.startTime), 'yyyy-MM-dd');
        return sessionDate === date;
      });
      
      return {
        date,
        value: daySessions.length
      };
    });

    // 小时分布
    const hourlyDistribution: CategoryData[] = Array.from({ length: 6 }, (_, i) => {
      const startHour = i * 4;
      const endHour = startHour + 4;
      const hourSessions = sessions.filter((session: any) => {
        const hour = new Date(session.startTime).getHours();
        return hour >= startHour && hour < endHour;
      });
      
      return {
        name: `${startHour.toString().padStart(2, '0')}:00-${endHour.toString().padStart(2, '0')}:00`,
        value: hourSessions.length
      };
    }).filter(item => item.value > 0);

    return {
      totalSessions,
      totalFocusTime,
      averageSessionLength,
      dailyGoalProgress: focusEfficiency,
      focusEfficiency,
      sessionTrend,
      hourlyDistribution
    };
  };

  // 处理AI数据
  const processAIData = (aiInteractions: any[]): any => {
    const totalInteractions = aiInteractions.length;
    const averageConfidence = totalInteractions > 0 
      ? aiInteractions.reduce((sum, interaction) => sum + (interaction.confidence || 0.8), 0) / totalInteractions
      : 0.8;

    // 功能使用统计
    const featureCount = aiInteractions.reduce((acc, interaction) => {
      const feature = interaction.feature || 'general';
      acc[feature] = (acc[feature] || 0) + 1;
      return acc;
    }, {});

    const featureUsage: CategoryData[] = Object.entries(featureCount)
      .slice(0, 5) // 只显示前5个功能
      .map(([name, value]) => ({ name, value: value as number }));

    // 交互趋势（最近7天）
    const interactionTrend: TimeSeriesData[] = Array.from({ length: 7 }, (_, i) => {
      const date = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd');
      const dayInteractions = aiInteractions.filter(interaction => {
        const interactionDate = format(new Date(interaction.timestamp || Date.now()), 'yyyy-MM-dd');
        return interactionDate === date;
      });
      
      return {
        date,
        value: dayInteractions.length
      };
    });

    const mostUsedFeature = Object.entries(featureCount).sort(([,a], [,b]) => (b as number) - (a as number))[0]?.[0] || '通用对话';
    const learningProgress = Math.min(100, totalInteractions * 2); // 简单的学习进度计算

    return {
      totalInteractions,
      averageConfidence,
      mostUsedFeature,
      learningProgress,
      interactionTrend,
      featureUsage
    };
  };

  // 处理生产力数据
  const processProductivityData = (productivityData: any): any => {
    const dailyStats = productivityData.dailyStats || [];
    const efficiencyScore = productivityData.focusEfficiency || 0;

    // 转换数据格式
    const daily: TimeSeriesData[] = dailyStats.map((stat: any) => ({
      date: stat.date,
      value: stat.productivityScore || 0
    }));

    // 计算峰值时段
    const peakHours: CategoryData[] = [
      { name: '早晨 (6-12点)', value: dailyStats.filter((s: any) => {
        const hour = new Date(s.date).getHours();
        return hour >= 6 && hour < 12;
      }).length },
      { name: '下午 (12-18点)', value: dailyStats.filter((s: any) => {
        const hour = new Date(s.date).getHours();
        return hour >= 12 && hour < 18;
      }).length },
      { name: '晚上 (18-24点)', value: dailyStats.filter((s: any) => {
        const hour = new Date(s.date).getHours();
        return hour >= 18 && hour < 24;
      }).length }
    ];

    // 计算趋势
    const trend = calculateProductivityTrend(daily);

    return {
      daily,
      weekly: [], // 可以扩展为周数据
      monthly: [], // 可以扩展为月数据
      trend,
      efficiencyScore,
      peakHours
    };
  };

  // 处理习惯数据
  const processHabitData = (habitData: any): any => {
    const patterns = habitData.patterns || [];
    
    // 创建雷达图数据
    const habitRadar = [
      { subject: '连续性', value: habitData.streak || 0, fullMark: 30 },
      { subject: '一致性', value: habitData.consistency || 0, fullMark: 100 },
      { subject: '改善度', value: Math.max(0, habitData.improvement || 0), fullMark: 100 },
      { subject: '专注效率', value: habitData.focusEfficiency || 0, fullMark: 100 },
      { subject: '任务完成率', value: habitData.taskCompletionRate || 0, fullMark: 100 }
    ];

    return {
      streak: habitData.streak || 0,
      consistency: habitData.consistency || 0,
      improvement: habitData.improvement || 0,
      patterns: patterns.slice(0, 5), // 只显示前5个模式
      habitRadar
    };
  };

  // 生成预测数据
  const generatePredictions = (
    productivityData: TimeSeriesData[],
    emotions: any[],
    tasks: any[],
    sessions: any[]
  ): any => {
    // 生产力预测
    const productivityPrediction = predictionService.predictProductivity(productivityData);
    
    // 情绪预测
    const emotionPrediction = predictionService.predictEmotionTrend(emotions);
    
    // 任务完成概率预测
    const taskCompletionProbability = predictionService.predictTaskCompletionProbability(tasks);
    
    // 推荐专注时段预测
    const optimalFocusTime = predictionService.predictOptimalFocusTime(sessions);
    
    // 生产力趋势预测（未来7天）
    const productivityForecast = predictionService.linearRegressionPredict(productivityData, 7);

    return {
      tomorrowProductivity: productivityPrediction.score,
      recommendedFocusTime: optimalFocusTime.timeRange,
      emotionForecast: emotionPrediction.forecast,
      taskCompletionProbability,
      productivityForecast,
      confidence: Math.min(0.95, (productivityPrediction.score / 100) * 0.4 + emotionPrediction.confidence * 0.3 + optimalFocusTime.confidence * 0.3)
    };
  };

  // 计算情绪趋势
  const calculateMoodTrend = (moodData: TimeSeriesData[]): 'improving' | 'stable' | 'declining' => {
    if (moodData.length < 3) return 'stable';
    
    const recent = moodData.slice(-3);
    const earlier = moodData.slice(-6, -3);
    
    const recentAvg = recent.reduce((sum, item) => sum + item.value, 0) / recent.length;
    const earlierAvg = earlier.reduce((sum, item) => sum + item.value, 0) / earlier.length;
    
    const diff = recentAvg - earlierAvg;
    
    if (diff > 0.5) return 'improving';
    if (diff < -0.5) return 'declining';
    return 'stable';
  };

  // 改进的情绪趋势计算（指数平滑 + 斜率评估）
  const calculateMoodTrendImproved = (moodData: TimeSeriesData[]): 'improving' | 'stable' | 'declining' => {
    if (moodData.length < 5) return 'stable';
    const alpha = 0.3;
    const smoothed: number[] = [];
    for (let i = 0; i < moodData.length; i++) {
      const val = moodData[i].value;
      if (i === 0) smoothed.push(val);
      else smoothed.push(alpha * val + (1 - alpha) * smoothed[i - 1]);
    }
    const recent = smoothed.slice(-5);
    const earlier = smoothed.slice(-10, -5);
    const recentAvg = recent.reduce((s, v) => s + v, 0) / recent.length;
    const earlierAvg = earlier.length > 0 ? earlier.reduce((s, v) => s + v, 0) / earlier.length : recentAvg;
    const diff = recentAvg - earlierAvg;
    const threshold = 0.4;
    if (diff > threshold) return 'improving';
    if (diff < -threshold) return 'declining';
    return 'stable';
  };

  // 计算生产力趋势
  const calculateProductivityTrend = (productivityData: TimeSeriesData[]): 'up' | 'down' | 'stable' => {
    if (productivityData.length < 3) return 'stable';
    
    const recent = productivityData.slice(-3);
    const earlier = productivityData.slice(-6, -3);
    
    const recentAvg = recent.reduce((sum, item) => sum + item.value, 0) / recent.length;
    const earlierAvg = earlier.reduce((sum, item) => sum + item.value, 0) / earlier.length;
    
    const diff = recentAvg - earlierAvg;
    const threshold = 5;
    
    if (diff > threshold) return 'up';
    if (diff < -threshold) return 'down';
    return 'stable';
  };

  // 切换图表类型
  const toggleChartType = (chartKey: string) => {
    setChartTypes(prev => ({
      ...prev,
      [chartKey]: prev[chartKey as keyof typeof prev] === 'line' ? 'area' : 
                  prev[chartKey as keyof typeof prev] === 'area' ? 'bar' : 'line'
    }));
  };

  // 切换卡片可见性
  const toggleCardVisibility = (cardKey: string) => {
    setVisibleCards(prev => ({
      ...prev,
      [cardKey]: !prev[cardKey as keyof typeof prev]
    }));
  };

  // 渲染图表
  const renderChart = (data: any[], type: string, title: string, color: string) => {
    switch (type) {
      case 'area':
        return <AreaChartComponent data={data} title={title} color={color} />;
      case 'bar':
        return <BarChartComponent data={data} title={title} />;
      default:
        let predictionData: TimeSeriesData[] = [];
        try {
          if (predictionMethod === 'linear') {
            predictionData = predictionService.linearRegressionPredict(data as TimeSeriesData[], 7);
          } else if (predictionMethod === 'movingAverage') {
            predictionData = predictionService.movingAveragePredict(data as TimeSeriesData[], 3, 7);
          } else {
            predictionData = predictionService.exponentialSmoothingPredict(data as TimeSeriesData[], 0.3, 7);
          }
        } catch (e) {
          console.warn('预测数据生成失败:', e);
        }
        return <TrendLineChart data={data} title={title} color={color} showPrediction={true} predictionData={predictionData} onPointClick={(payload) => {
          const p = (payload as any)?.activePayload?.[0]?.payload;
          if (p) {
            alert(`日期: ${p.date}\n数值: ${p.value}`);
          }
        }} />;
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const savedVisible = await getData('analytics-visible-cards', null);
        const savedChartTypes = await getData('analytics-chart-types', null);
        const savedPredictionMethod = await getData('analytics-prediction-method', null);
        if (savedVisible) setVisibleCards(savedVisible);
        if (savedChartTypes) setChartTypes(savedChartTypes);
        if (savedPredictionMethod) setPredictionMethod(savedPredictionMethod);
      } catch (e) {
        console.warn('恢复偏好设置失败:', e);
      }
      loadDashboardData();
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        await saveData('analytics-visible-cards', visibleCards);
      } catch {}
    })();
  }, [visibleCards]);

  useEffect(() => {
    (async () => {
      try {
        await saveData('analytics-chart-types', chartTypes);
      } catch {}
    })();
  }, [chartTypes]);

  useEffect(() => {
    (async () => {
      try {
        await saveData('analytics-prediction-method', predictionMethod);
      } catch {}
    })();
  }, [predictionMethod]);

  if (isLoading || !dashboardData) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">正在加载数据分析...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="data-analytics-dashboard p-6 max-w-7xl mx-auto bg-gray-50 min-h-screen">
      {/* 头部 */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
              <BarChart3 className="w-8 h-8 text-blue-600" />
              <span>智能数据分析仪表板</span>
              <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded-full">新版</span>
            </h1>
            <p className="text-gray-600 mt-2">基于AI深度学习的个人表现分析与预测 - 数据来源于本地存储</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={loadDashboardData}
              disabled={isLoading}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? '刷新中...' : '刷新数据'}</span>
            </button>
            <button
              onClick={() => {
                const reportData = {
                  dashboardData,
                  exportTime: new Date().toISOString(),
                  timeRange: selectedTimeRange
  };

  const generateMarkdownReport = (range: 'weekly' | 'monthly'): string => {
    if (!dashboardData) return '# 报告\n暂无数据';
    const title = range === 'weekly' ? '周报' : '月报';
    const lines: string[] = [];
    lines.push(`# ${title}`);
    lines.push(`生成时间：${format(new Date(), 'yyyy-MM-dd HH:mm')}`);
    lines.push('');
    lines.push('## 概览');
    lines.push(`- 整体表现：${Math.round((dashboardData.productivity.efficiencyScore + dashboardData.habits.consistency) / 2)}%`);
    lines.push(`- 情绪趋势：${dashboardData.emotionStats.moodTrend}`);
    lines.push('');
    lines.push('## 任务');
    lines.push(`- 总数：${dashboardData.taskStats.total}，完成：${dashboardData.taskStats.completed}，逾期：${dashboardData.taskStats.overdue}`);
    lines.push('');
    lines.push('## 情绪');
    lines.push(`- 平均心情：${dashboardData.emotionStats.averageMood.toFixed(1)}，主导情绪：${dashboardData.emotionStats.dominantEmotion}`);
    lines.push('');
    lines.push('## 番茄钟');
    lines.push(`- 总会话：${dashboardData.pomodoroStats.totalSessions}，专注效率：${dashboardData.pomodoroStats.focusEfficiency.toFixed(1)}%`);
    lines.push('');
    lines.push('## 生产力');
    lines.push(`- 趋势：${dashboardData.productivity.trend}，效率分：${dashboardData.productivity.efficiencyScore.toFixed(1)}`);
    lines.push('');
    lines.push('## AI 洞察');
    lines.push(`- 交互次数：${dashboardData.aiStats.totalInteractions}，学习进度：${dashboardData.aiStats.learningProgress}%`);
    lines.push('');
    lines.push('## 预测');
    lines.push(`- 明日生产力：${dashboardData.predictions.tomorrowProductivity} 分`);
    lines.push(`- 推荐专注时段：${dashboardData.predictions.recommendedFocusTime}`);
    lines.push(`- 情绪预报：${dashboardData.predictions.emotionForecast}`);
    lines.push('');
    lines.push('> 方法说明：线性回归（拟合整体趋势）、移动平均（平滑短期波动）、指数平滑（更重近期数据）。');
    return lines.join('\n');
  };
                const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `analytics-report-${format(new Date(), 'yyyy-MM-dd')}.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>导出报告</span>
            </button>
            <button
              onClick={() => {
                const md = generateMarkdownReport('weekly');
                const blob = new Blob([md], { type: 'text/markdown' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `周报-${format(new Date(), 'yyyy-MM-dd')}.md`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>导出周报</span>
            </button>
            <button
              onClick={() => {
                const md = generateMarkdownReport('monthly');
                const blob = new Blob([md], { type: 'text/markdown' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `月报-${format(new Date(), 'yyyy-MM-dd')}.md`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>导出月报</span>
            </button>
            <button
              onClick={() => {
                console.log('=== 开始测试数据服务 ===');
                const result = testDataServices();
                if (result.success) {
                  console.log('数据服务测试成功！数据已加载');
                  alert('数据服务测试成功！请查看控制台获取详细信息。');
                } else {
                  console.error('数据服务测试失败:', result.error);
                  alert('数据服务测试失败，请查看控制台获取错误信息。');
                }
              }}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Zap className="w-4 h-4" />
              <span>测试数据</span>
            </button>
          </div>
        </div>
        
        {/* 控制面板 */}
        <div className="flex items-center justify-between bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-700">时间范围:</span>
              <select
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value as any)}
                className="px-3 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="daily">日</option>
                <option value="weekly">周</option>
                <option value="monthly">月</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-700">预测方法:</span>
              <select
                value={predictionMethod}
                onChange={(e) => setPredictionMethod(e.target.value as any)}
                className="px-3 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="linear">线性回归</option>
                <option value="movingAverage">移动平均</option>
                <option value="exponential">指数平滑</option>
              </select>
              <span title="线性回归：拟合整体趋势；移动平均：平滑短期波动；指数平滑：更重近期数据。" className="text-xs text-gray-500">方法说明</span>
            </div>
            <div className="text-sm text-gray-500">
              最后更新: {format(lastUpdated, 'HH:mm:ss')}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">显示卡片:</span>
            {Object.entries(visibleCards).map(([key, visible]) => (
              <button
                key={key}
                onClick={() => toggleCardVisibility(key)}
                className={`px-2 py-1 text-xs rounded border transition-colors ${
                  visible 
                    ? 'bg-blue-100 text-blue-800 border-blue-300' 
                    : 'bg-gray-100 text-gray-600 border-gray-300'
                }`}
              >
                {visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 概览卡片 */}
      {visibleCards.overview && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">整体表现</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round((dashboardData.productivity.efficiencyScore + dashboardData.habits.consistency) / 2)}%
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-green-600">比上周提升 12%</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">任务完成率</p>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardData.taskStats.completionRate.toFixed(1)}%
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Target className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-green-600">
                {dashboardData.taskStats.completed}/{dashboardData.taskStats.total} 已完成
              </span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">平均情绪</p>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardData.emotionStats.averageMood.toFixed(1)}/10
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Brain className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              {dashboardData.emotionStats.moodTrend === 'improving' ? (
                <>
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-green-600">情绪持续改善</span>
                </>
              ) : (
                <>
                  <TrendingUp className="w-4 h-4 text-gray-500 mr-1" />
                  <span className="text-gray-600">情绪状态稳定</span>
                </>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">专注时长</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.floor(dashboardData.pomodoroStats.totalFocusTime / 60)}h
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-green-600">
                {dashboardData.pomodoroStats.totalSessions} 个番茄钟
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 行为推荐卡片 */}
      {behaviorRecommendations && behaviorRecommendations.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <Brain className="w-5 h-5 text-purple-600" />
                <span>行为推荐</span>
              </h3>
            </div>
            <ul className="space-y-2 text-sm text-gray-700">
              {behaviorRecommendations.slice(0, 6).map((rec, idx) => (
                <li key={idx} className="flex items-start">
                  <span className="mr-2 text-purple-600">•</span>
                  <span>{rec.content}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 详细分析网格 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* 任务分析 */}
        {visibleCards.taskAnalytics && (
          <div className="bg-white p-6 rounded-lg shadow-sm border overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <Target className="w-5 h-5 text-blue-600" />
                <span>任务完成分析</span>
              </h3>
              <button
                onClick={() => toggleChartType('taskTrend')}
                className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
                title="切换图表类型"
              >
                {chartTypes.taskTrend === 'line' && <LineChart className="w-5 h-5" />}
                {chartTypes.taskTrend === 'area' && <BarChart className="w-5 h-5" />}
                {chartTypes.taskTrend === 'bar' && <PieChartIcon className="w-5 h-5" />}
              </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="min-h-[300px]">
                {renderChart(
                  dashboardData.taskStats.completionTrend,
                  chartTypes.taskTrend,
                  '完成趋势',
                  '#3B82F6'
                )}
              </div>
              <div className="min-h-[300px]">
                <PieChartComponent 
                  data={dashboardData.taskStats.priorityDistribution} 
                  title="优先级分布" 
                  height={300}
                />
              </div>
            </div>

            {/* 预测分析 */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2 flex items-center space-x-2">
                <TrendingUp className="w-4 h-4" />
                <span>任务完成预测</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-sm text-blue-800">
                  <span className="font-medium">明日完成概率:</span>
                  <span className="ml-2 font-bold">{(dashboardData.predictions.taskCompletionProbability * 100).toFixed(0)}%</span>
                </div>
                <div className="text-sm text-blue-800">
                  <span className="font-medium">建议关注:</span>
                  <span className="ml-2">{dashboardData.taskStats.overdue} 个逾期任务</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 情绪分析 */}
        {visibleCards.emotionAnalytics && (
          <div className="bg-white p-6 rounded-lg shadow-sm border overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <Brain className="w-5 h-5 text-yellow-600" />
                <span>情绪趋势分析</span>
              </h3>
              <button
                onClick={() => toggleChartType('emotionTrend')}
                className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
                title="切换图表类型"
              >
                {chartTypes.emotionTrend === 'line' && <LineChart className="w-5 h-5" />}
                {chartTypes.emotionTrend === 'area' && <BarChart className="w-5 h-5" />}
                {chartTypes.emotionTrend === 'bar' && <PieChartIcon className="w-5 h-5" />}
              </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="min-h-[300px]">
                {renderChart(
                  dashboardData.emotionStats.moodTrendData,
                  chartTypes.emotionTrend,
                  '情绪趋势',
                  '#F59E0B'
                )}
              </div>
              <div className="min-h-[300px]">
                <PieChartComponent 
                  data={dashboardData.emotionStats.emotionDistribution} 
                  title="情绪分布" 
                  height={300}
                />
              </div>
            </div>

            {/* 情绪预测 */}
            <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
              <h4 className="font-medium text-yellow-900 mb-2 flex items-center space-x-2">
                <Brain className="w-4 h-4" />
                <span>情绪预测</span>
              </h4>
              <div className="text-sm text-yellow-800">
                <span className="font-medium">明日情绪预报:</span>
                <span className="ml-2 font-bold">{dashboardData.predictions.emotionForecast}</span>
              </div>
            </div>
          </div>
        )}

        {/* 番茄钟分析 */}
        {visibleCards.pomodoroAnalytics && (
          <div className="bg-white p-6 rounded-lg shadow-sm border overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <Clock className="w-5 h-5 text-purple-600" />
                <span>专注力分析</span>
              </h3>
              <button
                onClick={() => toggleChartType('pomodoroTrend')}
                className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
                title="切换图表类型"
              >
                {chartTypes.pomodoroTrend === 'line' && <LineChart className="w-5 h-5" />}
                {chartTypes.pomodoroTrend === 'area' && <BarChart className="w-5 h-5" />}
                {chartTypes.pomodoroTrend === 'bar' && <PieChartIcon className="w-5 h-5" />}
              </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="min-h-[300px]">
                {renderChart(
                  dashboardData.pomodoroStats.sessionTrend,
                  chartTypes.pomodoroTrend,
                  '会话趋势',
                  '#8B5CF6'
                )}
              </div>
              <div className="min-h-[300px]">
                <BarChartComponent 
                  data={dashboardData.pomodoroStats.hourlyDistribution} 
                  title="时段分布" 
                  height={300}
                />
              </div>
            </div>

            {/* 专注预测 */}
            <div className="mt-6 p-4 bg-purple-50 rounded-lg">
              <h4 className="font-medium text-purple-900 mb-2 flex items-center space-x-2">
                <Clock className="w-4 h-4" />
                <span>专注时段推荐</span>
              </h4>
              <div className="text-sm text-purple-800">
                <span className="font-medium">最佳专注时段:</span>
                <span className="ml-2 font-bold">{dashboardData.predictions.recommendedFocusTime}</span>
              </div>
            </div>
          </div>
        )}

        {/* AI使用分析 */}
        {visibleCards.aiAnalytics && (
          <div className="bg-white p-6 rounded-lg shadow-sm border overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <Brain className="w-5 h-5 text-green-600" />
                <span>AI智能分析</span>
              </h3>
              <Lightbulb className="w-5 h-5 text-gray-400" />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="min-h-[300px]">
                <TrendLineChart 
                  data={dashboardData.aiStats.interactionTrend}
                  title="交互趋势"
                  color="#10B981"
                  showPrediction={true}
                />
              </div>
              <div className="min-h-[300px]">
                <PieChartComponent 
                  data={dashboardData.aiStats.featureUsage} 
                  title="功能使用分布" 
                  height={300}
                />
              </div>
            </div>

            {/* AI学习状态 */}
            <div className="mt-6 p-4 bg-green-50 rounded-lg">
              <h4 className="font-medium text-green-900 mb-2 flex items-center space-x-2">
                <Lightbulb className="w-4 h-4" />
                <span>AI学习状态</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-green-800">
                <div>
                  <span className="font-medium">学习进度:</span>
                  <span className="ml-2">{dashboardData.aiStats.learningProgress}%</span>
                </div>
                <div>
                  <span className="font-medium">平均置信度:</span>
                  <span className="ml-2">{(dashboardData.aiStats.averageConfidence * 100).toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 生产力趋势 */}
      {visibleCards.productivityTrends && (
        <div className="bg-white p-6 rounded-lg shadow-sm border mb-8 overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              <span>生产力趋势与预测</span>
            </h3>
            <button
              onClick={() => toggleChartType('productivityTrend')}
              className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
              title="切换图表类型"
            >
              {chartTypes.productivityTrend === 'line' && <LineChart className="w-5 h-5" />}
              {chartTypes.productivityTrend === 'area' && <BarChart className="w-5 h-5" />}
              {chartTypes.productivityTrend === 'bar' && <PieChartIcon className="w-5 h-5" />}
            </button>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 min-h-[300px]">
              {renderChart(
                [
                  ...dashboardData.productivity.daily,
                  ...dashboardData.predictions.productivityForecast.map(p => ({
                    ...p,
                    isPrediction: true
                  }))
                ],
                chartTypes.productivityTrend,
                '生产力趋势与预测',
                '#3B82F6'
              )}
            </div>
            <div>
              <PieChartComponent 
                data={dashboardData.productivity.peakHours} 
                title="高效时段分布" 
                height={300}
              />
            </div>
          </div>

          {/* 生产力预测 */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2 flex items-center space-x-2">
              <TrendingUp className="w-4 h-4" />
              <span>生产力预测</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-blue-800">
              <div>
                <span className="font-medium">明日生产力:</span>
                <span className="ml-2 font-bold">{dashboardData.predictions.tomorrowProductivity}%</span>
              </div>
              <div>
                <span className="font-medium">当前趋势:</span>
                <span className="ml-2">
                  {dashboardData.productivity.trend === 'up' ? '📈 上升' : 
                   dashboardData.productivity.trend === 'down' ? '📉 下降' : '📊 稳定'}
                </span>
              </div>
              <div>
                <span className="font-medium">预测置信度:</span>
                <span className="ml-2">{(dashboardData.predictions.confidence * 100).toFixed(0)}%</span>
              </div>
            </div>
          </div>

          {/* 相关性分析：任务完成率 vs 情绪强度 */}
          {(() => {
            const taskMap = new Map<string, number>();
            dashboardData.taskStats.completionTrend.forEach((t) => taskMap.set(t.date, t.value));
            const aligned = dashboardData.emotionStats.moodTrendData.map((e) => ({
              x: taskMap.get(e.date) || 0,
              y: e.value,
              label: e.date
            }));
            const x = aligned.map(d => d.x);
            const y = aligned.map(d => d.y);
            const r = computePearson(x, y);
            return (
              <div className="mt-6">
                <div className="mb-3 text-sm text-gray-700">
                  <span className="font-medium">相关系数（Pearson）:</span>
                  <span className="ml-2">{r}</span>
                </div>
                <ScatterChartComponent
                  data={aligned}
                  title="完成率-情绪强度相关性"
                  xAxisLabel="完成数/完成率"
                  yAxisLabel="平均情绪"
                  height={300}
                />
              </div>
            );
          })()}
        </div>
      )}

      {/* 习惯洞察 */}
      {visibleCards.habitInsights && (
        <div className="bg-white p-6 rounded-lg shadow-sm border mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Users className="w-5 h-5 text-purple-600" />
              <span>习惯洞察</span>
            </h3>
            <Radar className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <RadarChartComponent 
                data={dashboardData.habits.habitRadar} 
                title="习惯雷达图" 
                height={300}
              />
            </div>
            <div>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600 mb-2">{dashboardData.habits.streak}</div>
                  <div className="text-sm text-gray-600">连续天数</div>
                  <div className="text-xs text-purple-600 mt-1">🔥 保持热情!</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600 mb-2">{dashboardData.habits.consistency.toFixed(0)}%</div>
                  <div className="text-sm text-gray-600">一致性</div>
                  <div className="text-xs text-blue-600 mt-1">📈 稳步提升</div>
                </div>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">行为模式识别</h4>
                {dashboardData.habits.patterns.map((pattern, index) => (
                  <div key={index} className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span className="text-sm text-gray-700">{pattern}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI预测总结 */}
      {visibleCards.predictions && (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Brain className="w-5 h-5 text-green-600" />
              <span>AI智能预测总结</span>
            </h3>
            <Lightbulb className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="p-4 bg-green-50 rounded-lg text-center">
              <div className="text-2xl font-bold text-green-600 mb-2">{dashboardData.predictions.tomorrowProductivity}%</div>
              <div className="text-sm text-green-800 font-medium">明日生产力</div>
              <div className="text-xs text-green-600 mt-1">📈 基于历史数据</div>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg text-center">
              <div className="text-lg font-bold text-blue-600 mb-2">{dashboardData.predictions.recommendedFocusTime}</div>
              <div className="text-sm text-blue-800 font-medium">推荐专注时段</div>
              <div className="text-xs text-blue-600 mt-1">⏰ 效率最高</div>
            </div>
            <div className="p-4 bg-yellow-50 rounded-lg text-center">
              <div className="text-sm font-bold text-yellow-700 mb-2">{dashboardData.predictions.emotionForecast}</div>
              <div className="text-sm text-yellow-800 font-medium">情绪预报</div>
              <div className="text-xs text-yellow-600 mt-1">😊 情绪趋势</div>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg text-center">
              <div className="text-2xl font-bold text-purple-600 mb-2">{(dashboardData.predictions.taskCompletionProbability * 100).toFixed(0)}%</div>
              <div className="text-sm text-purple-800 font-medium">任务完成概率</div>
              <div className="text-xs text-purple-600 mt-1">🎯 完成预期</div>
            </div>
          </div>

          {/* 切换卡片可见性的辅助函数 */}
          <div className="hidden">
            {Object.entries(visibleCards).map(([key, visible]) => (
              <button
                key={key}
                onClick={() => setVisibleCards(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }))}
              >
                {visible ? '隐藏' : '显示'} {key}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DataAnalyticsDashboard;