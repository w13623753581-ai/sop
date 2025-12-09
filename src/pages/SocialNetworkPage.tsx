import React, { useState, useEffect } from 'react';
import PageAIAssistant from '../components/PageAIAssistant';
import SocialNetworkUI from '../components/SocialNetworkUI';
import { getData, saveData } from '../services/storageService';
import { Contact, SocialGroup, Interaction } from '../types/socialNetwork';
import '../styles/SocialNetworkPage.css';

const SocialNetworkPage: React.FC = () => {
  const [pageData, setPageData] = useState<any>({});

  // 准备页面数据供AI使用
  useEffect(() => {
    const loadSocialData = async () => {
      try {
        const connections = await getData('socialContacts', []) as Contact[] || [];
        const interactions = connections.flatMap(conn => conn.interactions) as Interaction[] || [];
        const messages = await getData('socialMessages', []) as any[] || [];
        
        // 计算社交网络统计数据
        const socialStats = {
          totalConnections: connections.length,
          recentConnections: connections.slice(-5).reverse(),
          totalInteractions: interactions.length,
          recentInteractions: interactions.slice(-10).reverse(),
          unreadMessages: messages.filter((msg: any) => !msg.read).length,
          totalMessages: messages.length,
          interactionFrequency: connections.length > 0 
            ? Math.round(interactions.length / connections.length) 
            : 0,
          connectionStrength: connections.length > 0
            ? connections.reduce((acc: number, conn: Contact) => acc + (conn.closeness || 0), 0) / connections.length
            : 0
        };
        
        setPageData(socialStats);
      } catch (error) {
        console.error('加载社交网络数据失败:', error);
        setPageData({ 
          totalConnections: 0, 
          recentConnections: [], 
          totalInteractions: 0, 
          recentInteractions: [], 
          unreadMessages: 0, 
          totalMessages: 0,
          interactionFrequency: 0,
          connectionStrength: 0
        });
      }
    };
    
    loadSocialData();
  }, []);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>社交网络</h1>
        <p>管理您的社交关系，拓展人脉资源</p>
      </div>
      <div className="page-divider"></div>
      <div className="page-content">
        <SocialNetworkUI />
      </div>
      <PageAIAssistant 
        pageType="social" 
        pageData={pageData}
        userContext={{
          socialGoal: '拓展职业人脉',
          goals: ['维护重要关系', '提高社交质量'],
          recentActivities: ['查看联系人', '发送消息']
        }}
      />
    </div>
  );
};

export default SocialNetworkPage;