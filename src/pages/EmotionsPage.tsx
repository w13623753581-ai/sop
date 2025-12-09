import React, { useState, useEffect } from 'react';
import EmotionMonitorUI from '../components/EmotionMonitorUI';
import PageAIAssistant from '../components/PageAIAssistant';
import { getData } from '../features/social/utils/DataStoreAccess.js';

const EmotionsPage: React.FC = () => {
  const [pageData, setPageData] = useState<any>({});

  // 准备页面数据供AI使用
  useEffect(() => {
    const loadEmotionData = async () => {
      try {
        const emotionRecords = await getData('EmotionMonitor', 'records', []) || [];
        
        // 计算情绪统计数据
        const emotionStats = {
          totalRecords: emotionRecords.length,
          recentEmotions: emotionRecords.slice(-10), // 最近10条记录
          emotionDistribution: emotionRecords.reduce((acc: any, record: any) => {
            if (record && record.emotion) {
              acc[record.emotion] = (acc[record.emotion] || 0) + 1;
            }
            return acc;
          }, {}),
          averageIntensity: emotionRecords.length > 0 
            ? emotionRecords.reduce((sum: number, record: any) => sum + (record.intensity || 0), 0) / emotionRecords.length 
            : 0
        };
        
        setPageData(emotionStats);
      } catch (error) {
        console.error('加载情绪数据失败:', error);
        setPageData({ totalRecords: 0, recentEmotions: [], emotionDistribution: {}, averageIntensity: 0 });
      }
    };
    
    loadEmotionData();
  }, []);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>情绪监测</h1>
        <p>记录和分析您的情绪变化，提升情绪健康</p>
      </div>
      <div className="page-divider"></div>
      <div className="page-content">
        <EmotionMonitorUI />
      </div>
      <PageAIAssistant 
        pageType="emotions" 
        pageData={pageData}
        userContext={{
          currentMood: pageData.recentEmotions?.[0]?.emotion || '平静',
          goals: ['提高情绪认知', '改善情绪健康'],
          recentActivities: ['记录情绪', '查看情绪趋势']
        }}
      />
    </div>
  );
};

export default EmotionsPage;