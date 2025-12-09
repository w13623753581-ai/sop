import React from 'react';
import AIAssistantUI from '../components/AIAssistantUI';

const AIAssistantPage: React.FC = () => {
  return (
    <div className="page-container">
      <div className="page-header">
        <h1>AI助手</h1>
        <p>与智能助手对话，获取建议和帮助</p>
      </div>
      <div className="page-divider"></div>
      <div className="page-content">
        <AIAssistantUI />
      </div>
    </div>
  );
};

export default AIAssistantPage;