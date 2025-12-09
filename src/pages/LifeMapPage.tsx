import React, { useState, useEffect } from 'react';
import LifeMapUI from '../components/LifeMapUI';
import PageAIAssistant from '../components/PageAIAssistant';
import { getData } from '../features/social/utils/DataStoreAccess.js';

const LifeMapPage: React.FC = () => {
  const [pageData, setPageData] = useState<any>({});

  // 准备页面数据供AI使用
  useEffect(() => {
    const loadLifeMapData = async () => {
      try {
        const milestones = await getData('LifeMap', 'milestones', []) || [];
        const goals = await getData('LifeMap', 'goals', []) || [];
        const reflections = await getData('LifeMap', 'reflections', []) || [];
        
        // 计算人生地图统计数据
        const lifeMapStats = {
          totalMilestones: milestones.length,
          completedMilestones: milestones.filter((m: any) => m && m.completed).length,
          upcomingMilestones: milestones.filter((m: any) => m && !m.completed && new Date(m.date) > new Date()).length,
          totalGoals: goals.length,
          activeGoals: goals.filter((g: any) => g && g.status === 'active').length,
          completedGoals: goals.filter((g: any) => g && g.status === 'completed').length,
          recentReflections: reflections.slice(-3).reverse(),
          goalCategories: goals.reduce((acc: any, goal: any) => {
            if (goal && goal.category) {
              acc[goal.category] = (acc[goal.category] || 0) + 1;
            }
            return acc;
          }, {}),
          lifeAreas: milestones.reduce((acc: any, milestone: any) => {
            if (milestone && milestone.area) {
              acc[milestone.area] = (acc[milestone.area] || 0) + 1;
            }
            return acc;
          }, {})
        };
        
        setPageData(lifeMapStats);
      } catch (error) {
        console.error('加载人生地图数据失败:', error);
        setPageData({ 
          totalMilestones: 0, 
          completedMilestones: 0, 
          upcomingMilestones: 0,
          totalGoals: 0,
          activeGoals: 0,
          completedGoals: 0,
          recentReflections: [],
          goalCategories: {},
          lifeAreas: {}
        });
      }
    };
    
    loadLifeMapData();
  }, []);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>人生地图</h1>
        <p>规划您的人生目标，记录重要里程碑</p>
      </div>
      <div className="page-divider"></div>
      <div className="page-content">
        <LifeMapUI />
      </div>
      <PageAIAssistant 
        pageType="lifeMap" 
        pageData={pageData}
        userContext={{
          lifeStage: '职业发展期',
          goals: ['实现职业目标', '平衡工作与生活'],
          recentActivities: ['更新人生目标', '回顾里程碑']
        }}
      />
    </div>
  );
};

export default LifeMapPage;