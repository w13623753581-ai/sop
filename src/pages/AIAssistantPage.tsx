import React, { useRef } from 'react';
import AIAssistantUI from '../components/ai/AIAssistantUI';
import ResetButton from '../components/common/ResetButton';

const AIAssistantPage: React.FC = () => {
  // 使用ref来访问AIAssistantUI组件的方法
  const aiAssistantRef = useRef<any>(null);

  const handleReset = () => {
    // 刷新页面以重置所有状态
    window.location.reload();
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="flex justify-between items-center">
          <div>
            <h1>AI助手</h1>
            <p>与智能助手对话，获取建议和帮助</p>
          </div>
          <div>
            <ResetButton
              onReset={handleReset}
              confirmMessage="确定要重置AI助手页面吗？"
              successMessage="AI助手页面重置成功"
              errorMessage="AI助手页面重置失败"
            />
          </div>
        </div>
      </div>
      <div className="page-divider"></div>
      <div className="page-content">
        <AIAssistantUI />
      </div>
    </div>
  );
};

export default AIAssistantPage;