import React, { useState, useEffect } from 'react';
import DataAnalyticsDashboard from '../components/DataAnalyticsDashboard';
import PageAIAssistant from '../components/PageAIAssistant';
import { getData } from '../features/social/utils/DataStoreAccess.js';
import { useCalendarContext } from '@/features/calendar/CalendarContext';

const DashboardPage: React.FC = () => {
  const [pageData, setPageData] = useState<any>({});
  const { getCalendarStats, generateAIInsights } = useCalendarContext();

  // 准备页面数据供AI使用
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        // 从各个模块获取数据
        const tasks = await getData('TaskManager', 'tasks', []) || [];
        const emotionRecords = await getData('EmotionMonitor', 'records', []) || [];
        const pomodoroSessions = await getData('PomodoroTimer', 'sessions', []) || [];
        const connections = await getData('SocialNetwork', 'connections', []) || [];
        const milestones = await getData('LifeMap', 'milestones', []) || [];
        
        // 获取日历数据
        const calendarStats = await getCalendarStats();
        const calendarInsights = await generateAIInsights();
        
        // 计算综合统计数据
        const dashboardStats = {
          productivity: {
            totalTasks: tasks.length,
            completedTasks: tasks.filter((t: any) => t && t.status === 'completed').length,
            completionRate: tasks.length > 0 ? Math.round((tasks.filter((t: any) => t && t.status === 'completed').length / tasks.length) * 100) : 0,
            focusTime: pomodoroSessions.reduce((total: number, session: any) => total + (session.duration || 0), 0),
            // 添加日历相关的生产力指标
            calendarEvents: calendarStats.totalEvents,
            calendarTasks: calendarStats.totalTasks,
            calendarCompletionRate: calendarStats.totalTasks > 0 ? 
              Math.round((calendarStats.completedTasks / calendarStats.totalTasks) * 100) : 0
          },
          wellbeing: {
            emotionRecords: emotionRecords.length,
            averageMood: emotionRecords.length > 0 
              ? emotionRecords.reduce((sum: number, record: any) => sum + (record.intensity || 0), 0) / emotionRecords.length 
              : 0,
            moodTrend: emotionRecords.length > 5 
              ? emotionRecords.slice(-5).reduce((sum: number, record: any) => sum + (record.intensity || 0), 0) / 5 
              : 0
          },
          social: {
            connections: connections.length,
            interactionFrequency: connections.length > 0 
              ? Math.round(connections.reduce((sum: number, conn: any) => sum + (conn.interactions || 0), 0) / connections.length) 
              : 0
          },
          growth: {
            milestones: milestones.length,
            completedMilestones: milestones.filter((m: any) => m && m.completed).length
          },
          calendar: {
            stats: calendarStats,
            insights: calendarInsights
          },
          weeklyTrends: {
            taskCompletion: calculateWeeklyTrend(tasks, 'completed'),
            focusTime: calculateWeeklyTrend(pomodoroSessions, 'duration'),
            moodStability: calculateWeeklyTrend(emotionRecords, 'intensity')
          }
        };
        
        setPageData(dashboardStats);
      } catch (error) {
        console.error('加载仪表板数据失败:', error);
        setPageData({ 
          productivity: { totalTasks: 0, completedTasks: 0, completionRate: 0, focusTime: 0, calendarEvents: 0, calendarTasks: 0, calendarCompletionRate: 0 },
          wellbeing: { emotionRecords: 0, averageMood: 0, moodTrend: 0 },
          social: { connections: 0, interactionFrequency: 0 },
          growth: { milestones: 0, completedMilestones: 0 },
          calendar: { stats: {}, insights: {} },
          weeklyTrends: { taskCompletion: [], focusTime: [], moodStability: [] }
        });
      }
    };
    
    // 计算周趋势的辅助函数
    const calculateWeeklyTrend = (data: any[], field: string) => {
      const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
      const today = new Date().getDay();
      const weekData = Array(7).fill(0);
      
      data.forEach(item => {
        if (!item) return;
        const itemDate = new Date(item.date || item.createdAt);
        const dayOfWeek = itemDate.getDay();
        const dayIndex = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // 转换为周一开始的索引
        
        if (dayIndex <= today) {
          weekData[dayIndex] += field === 'duration' ? (item[field] || 0) : 1;
        }
      });
      
      return days.map((day, index) => ({ day, value: weekData[index] }));
    };
    
    loadDashboardData();
  }, []);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>智能数据分析中心</h1>
        <p>基于AI深度学习的多维度行为分析与预测</p>
      </div>
      <div className="page-divider"></div>
      <div className="page-content">
        <DataAnalyticsDashboard />
      </div>
      <PageAIAssistant 
        pageType="dashboard" 
        pageData={pageData}
        userContext={{
          goals: ['优化行为模式', '提升工作效率', '改善情绪管理'],
          recentActivities: ['查看AI分析报告', '调整数据分析策略']
        }}
      />
    </div>
  );
};

export default DashboardPage;