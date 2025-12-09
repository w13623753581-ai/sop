import React, { useState, useEffect } from 'react';
import FutureLetterUI from '../components/FutureLetterUI';
import PageAIAssistant from '../components/PageAIAssistant';
import { getData } from '../features/social/utils/DataStoreAccess.js';

const FutureLetterPage: React.FC = () => {
  const [pageData, setPageData] = useState<any>({});

  // 准备页面数据供AI使用
  useEffect(() => {
    const loadFutureLetterData = async () => {
      try {
        const letters = await getData('FutureLetter', 'letters', []) || [];
        const templates = await getData('FutureLetter', 'templates', []) || [];
        
        // 计算未来信件统计数据
        const futureLetterStats = {
          totalLetters: letters.length,
          scheduledLetters: letters.filter((l: any) => l && !l.opened && new Date(l.openDate) > new Date()).length,
          openedLetters: letters.filter((l: any) => l && l.opened).length,
          overdueLetters: letters.filter((l: any) => l && !l.opened && new Date(l.openDate) <= new Date()).length,
          averageTimeSpan: letters.length > 0 
            ? letters.reduce((sum: number, letter: any) => {
                if (!letter || !letter.createdAt || !letter.openDate) return sum;
                const created = new Date(letter.createdAt);
                const open = new Date(letter.openDate);
                return sum + (open.getTime() - created.getTime()) / (1000 * 60 * 60 * 24); // 天数
              }, 0) / letters.length 
            : 0,
          recentLetters: letters.slice(-5).reverse(),
          letterThemes: letters.reduce((acc: any, letter: any) => {
            if (letter) {
              const theme = letter.theme || '未分类';
              acc[theme] = (acc[theme] || 0) + 1;
            }
            return acc;
          }, {}),
          availableTemplates: templates.length
        };
        
        setPageData(futureLetterStats);
      } catch (error) {
        console.error('加载未来信件数据失败:', error);
        setPageData({ 
          totalLetters: 0, 
          scheduledLetters: 0, 
          openedLetters: 0, 
          overdueLetters: 0,
          averageTimeSpan: 0,
          recentLetters: [],
          letterThemes: {},
          availableTemplates: 0
        });
      }
    };
    
    loadFutureLetterData();
  }, []);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>未来信件</h1>
        <p>给未来的自己写信，记录成长与期待</p>
      </div>
      <div className="page-divider"></div>
      <div className="page-content">
        <FutureLetterUI />
      </div>
      <PageAIAssistant 
        pageType="futureLetter" 
        pageData={pageData}
        userContext={{
          writingStyle: '反思型',
          goals: ['记录成长历程', '保持与未来自己的连接'],
          recentActivities: ['写信给未来', '查看过去的信件']
        }}
      />
    </div>
  );
};

export default FutureLetterPage;