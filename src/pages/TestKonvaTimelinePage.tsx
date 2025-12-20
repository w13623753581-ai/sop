import React from 'react';
import TestKonvaTimeline from '../components/TestKonvaTimeline';

const TestKonvaTimelinePage: React.FC = () => {
  return (
    <div className="page-container">
      <div className="page-header">
        <div className="flex justify-between items-center">
          <div>
            <h1>Konva Timeline 测试页面</h1>
            <p>测试 konva-timeline 组件的基本功能</p>
          </div>
        </div>
      </div>
      <div className="page-divider"></div>
      <div className="page-content">
        <TestKonvaTimeline />
      </div>
    </div>
  );
};

export default TestKonvaTimelinePage;
