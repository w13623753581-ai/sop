import React from 'react';
import SOPSystemDemo from '../components/SOPSystemDemo';

const SystemDemoPage: React.FC = () => {
  return (
    <div className="page-container">
      <div className="page-header">
        <h1>产品介绍与功能导览</h1>
        <p>快速了解 SOP 产品能力与核心特性，附新手向导</p>
      </div>
      <div className="page-divider"></div>
      <div className="page-content">
        <SOPSystemDemo />
      </div>
    </div>
  );
};

export default SystemDemoPage;