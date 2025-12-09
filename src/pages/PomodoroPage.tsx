import React, { useState, useEffect } from 'react';
import PomodoroTimerUI from '../components/PomodoroTimerUI';
import PageAIAssistant from '../components/PageAIAssistant';
import { getData } from '../features/social/utils/DataStoreAccess.js';

const PomodoroPage: React.FC = () => {
  const [pageData, setPageData] = useState<any>({});

  // 准备页面数据供AI使用
  useEffect(() => {
    const loadPomodoroData = async () => {
      try {
        const pomodoroSessions = await getData('PomodoroTimer', 'sessions', []) || [];
        const dailyStats = await getData('PomodoroTimer', 'dailyStats', {}) || {};
        const tasks = await getData('PomodoroTimer', 'tasks', []) || [];
        
        // 计算番茄钟统计数据
        const pomodoroStats = {
          totalSessions: pomodoroSessions.length,
          totalFocusTime: pomodoroSessions.reduce((total: number, session: any) => total + (session.duration || 0), 0),
          todayFocusTime: dailyStats[new Date().toISOString().split('T')[0]]?.totalFocusTime || 0,
          averageSessionLength: pomodoroSessions.length > 0 
            ? pomodoroSessions.reduce((total: number, session: any) => total + (session.duration || 0), 0) / pomodoroSessions.length 
            : 0,
          completedTasks: tasks.filter((task: any) => task && task.completed).length,
          pendingTasks: tasks.filter((task: any) => task && !task.completed).length,
          recentSessions: pomodoroSessions.slice(-5).reverse() // 最近5次会话
        };
        
        setPageData(pomodoroStats);
      } catch (error) {
        console.error('加载番茄钟数据失败:', error);
        setPageData({ 
          totalSessions: 0, 
          totalFocusTime: 0, 
          todayFocusTime: 0, 
          averageSessionLength: 0,
          completedTasks: 0,
          pendingTasks: 0,
          recentSessions: []
        });
      }
    };
    
    loadPomodoroData();
  }, []);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>番茄钟</h1>
        <p>使用番茄工作法提高专注力和效率</p>
      </div>
      <div className="page-divider"></div>
      <div className="page-content">
        <PomodoroTimerUI />
      </div>
      <PageAIAssistant 
        pageType="pomodoro" 
        pageData={pageData}
        userContext={{
          currentFocus: '工作',
          goals: ['提高专注力', '保持工作节奏'],
          recentActivities: ['开始番茄钟', '完成专注时段']
        }}
      />
    </div>
  );
};

export default PomodoroPage;