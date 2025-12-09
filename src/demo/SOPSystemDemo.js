import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Brain, 
  Clock, 
  Heart, 
  Target, 
  TrendingUp, 
  Users, 
  Settings, 
  Play, 
  Square,
  RefreshCw,
  Download,
  Upload,
  AlertCircle,
  CheckCircle,
  Info,
  BarChart3,
  Activity,
  Cpu,
  Database,
  Network,
  Shield,
  Clock3
} from 'lucide-react';

// 系统演示组件
export function SOPSystemDemo() {
  const [activeTab, setActiveTab] = useState('overview');
  const [testResults, setTestResults] = useState({});
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [systemStatus, setSystemStatus] = useState({
    microservices: 'checking',
    aiIntegration: 'checking',
    smartReminders: 'checking',
    nlp: 'checking',
    mlPredictions: 'checking',
    adaptiveUI: 'checking'
  });

  const demoScenarios = [
    {
      id: 'microservices',
      title: '微服务架构',
      description: '测试服务注册、发现和负载均衡',
      icon: <Network className="w-5 h-5" />,
      color: 'blue'
    },
    {
      id: 'ai-integration',
      title: 'AI集成',
      description: '测试智能助手和AI模型管理',
      icon: <Brain className="w-5 h-5" />,
      color: 'purple'
    },
    {
      id: 'smart-reminders',
      title: '智能提醒',
      description: '测试多维度提醒引擎',
      icon: <Clock3 className="w-5 h-5" />,
      color: 'green'
    },
    {
      id: 'nlp',
      title: '自然语言处理',
      description: '测试意图识别和情感分析',
      icon: <Activity className="w-5 h-5" />,
      color: 'orange'
    },
    {
      id: 'ml-predictions',
      title: '机器学习预测',
      description: '测试行为预测和推荐系统',
      icon: <TrendingUp className="w-5 h-5" />,
      color: 'red'
    },
    {
      id: 'adaptive-ui',
      title: '自适应UI',
      description: '测试界面自适应优化',
      icon: <Target className="w-5 h-5" />,
      color: 'indigo'
    }
  ];

  const runSystemCheck = async () => {
    setIsRunningTests(true);
    
    // 模拟系统检查
    const checks = [
      { id: 'microservices', delay: 1000, status: 'healthy' },
      { id: 'ai-integration', delay: 1500, status: 'healthy' },
      { id: 'smart-reminders', delay: 1200, status: 'healthy' },
      { id: 'nlp', delay: 1800, status: 'healthy' },
      { id: 'ml-predictions', delay: 2000, status: 'healthy' },
      { id: 'adaptive-ui', delay: 800, status: 'healthy' }
    ];

    for (const check of checks) {
      setTimeout(() => {
        setSystemStatus(prev => ({
          ...prev,
          [check.id]: check.status
        }));
      }, check.delay);
    }

    // 等待所有检查完成
    setTimeout(() => {
      setIsRunningTests(false);
    }, 2500);
  };

  const runDemoTest = async (scenarioId) => {
    setTestResults(prev => ({
      ...prev,
      [scenarioId]: { status: 'running', result: null }
    }));

    // 模拟测试执行
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 生成测试结果
    const results = {
      microservices: {
        status: 'success',
        result: {
          servicesRegistered: 12,
          healthCheckPass: 12,
          loadBalancing: 'active',
          circuitBreakers: 'enabled',
          performance: '95ms avg response time'
        }
      },
      'ai-integration': {
        status: 'success',
        result: {
          modelsLoaded: 8,
          assistantsActive: 5,
          responseTime: '1.2s avg',
          accuracy: '87%',
          personalization: 'enabled'
        }
      },
      'smart-reminders': {
        status: 'success',
        result: {
          reminderTypes: 6,
          contextAware: true,
          predictionAccuracy: '92%',
          userEngagement: '78%',
          snoozeRate: '12%'
        }
      },
      nlp: {
        status: 'success',
        result: {
          intentRecognition: '89%',
          entityExtraction: '85%',
          sentimentAnalysis: '82%',
          languageSupport: 'zh-CN, en-US',
          processingSpeed: '150ms avg'
        }
      },
      'ml-predictions': {
        status: 'success',
        result: {
          predictionAccuracy: '84%',
          modelUpdates: 'daily',
          featureCount: 64,
          trainingData: '30 days',
          confidence: 'high'
        }
      },
      'adaptive-ui': {
        status: 'success',
        result: {
          layoutOptimizations: 23,
          userSatisfaction: '91%',
          performance: 'improved 34%',
          accessibility: 'enhanced',
          personalization: 'active'
        }
      }
    };

    setTestResults(prev => ({
      ...prev,
      [scenarioId]: results[scenarioId] || {
        status: 'success',
        result: { message: '测试完成' }
      }
    }));
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'checking':
        return <RefreshCw className="w-4 h-4 text-yellow-500 animate-spin" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Info className="w-4 h-4 text-gray-500" />;
    }
  };

  const getTestStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'running':
        return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  useEffect(() => {
    runSystemCheck();
  }, []);

  return (
    <div className="sop-system-demo">
      <div className="demo-header">
        <div className="demo-title-section">
          <h2 className="demo-title">SOP智能系统演示</h2>
          <p className="demo-subtitle">体验完整的AI驱动智能功能</p>
        </div>
        <div className="demo-actions">
          <button 
            onClick={runSystemCheck}
            disabled={isRunningTests}
            className="demo-button demo-button--primary"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isRunningTests ? 'animate-spin' : ''}`} />
            系统检查
          </button>
        </div>
      </div>

      {/* 系统状态概览 */}
      <div className="demo-section">
        <h3 className="section-title">系统状态</h3>
        <div className="status-grid">
          {demoScenarios.map(scenario => (
            <div key={scenario.id} className={`status-card status-card--${scenario.color}`}>
              <div className="status-card-header">
                <div className="status-card-icon">{scenario.icon}</div>
                <div className="status-card-title">{scenario.title}</div>
                <div className="status-card-status">
                  {getStatusIcon(systemStatus[scenario.id])}
                </div>
              </div>
              <div className="status-card-description">{scenario.description}</div>
              <div className="status-card-actions">
                <button 
                  onClick={() => runDemoTest(scenario.id)}
                  disabled={systemStatus[scenario.id] !== 'healthy' || testResults[scenario.id]?.status === 'running'}
                  className="demo-button demo-button--small"
                >
                  {getTestStatusIcon(testResults[scenario.id]?.status)}
                  运行测试
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 测试结果 */}
      {Object.keys(testResults).length > 0 && (
        <div className="demo-section">
          <h3 className="section-title">测试结果</h3>
          <div className="test-results">
            {Object.entries(testResults).map(([scenarioId, result]) => {
              const scenario = demoScenarios.find(s => s.id === scenarioId);
              return (
                <div key={scenarioId} className="test-result-card">
                  <div className="test-result-header">
                    <div className="test-result-title">
                      {scenario?.icon}
                      <span>{scenario?.title}</span>
                    </div>
                    <div className={`test-result-status test-result-status--${result.status}`}>
                      {getTestStatusIcon(result.status)}
                      {result.status === 'success' ? '成功' : result.status === 'running' ? '运行中' : '失败'}
                    </div>
                  </div>
                  
                  {result.result && (
                    <div className="test-result-content">
                      <h4>测试结果详情：</h4>
                      <div className="test-result-details">
                        {Object.entries(result.result).map(([key, value]) => (
                          <div key={key} className="test-result-item">
                            <span className="test-result-key">{key}:</span>
                            <span className="test-result-value">{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 性能指标 */}
      <div className="demo-section">
        <h3 className="section-title">性能指标</h3>
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-header">
              <Cpu className="w-5 h-5 text-blue-500" />
              <span className="metric-title">CPU使用率</span>
            </div>
            <div className="metric-value">23%</div>
            <div className="metric-trend trend-up">↗ 稳定</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-header">
              <Database className="w-5 h-5 text-green-500" />
              <span className="metric-title">内存使用</span>
            </div>
            <div className="metric-value">156MB</div>
            <div className="metric-trend trend-down">↘ 优化</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-header">
              <BarChart3 className="w-5 h-5 text-purple-500" />
              <span className="metric-title">响应时间</span>
            </div>
            <div className="metric-value">95ms</div>
            <div className="metric-trend trend-up">↗ 良好</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-header">
              <Shield className="w-5 h-5 text-red-500" />
              <span className="metric-title">系统健康</span>
            </div>
            <div className="metric-value">98%</div>
            <div className="metric-trend trend-up">↗ 优秀</div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .sop-system-demo {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
          font-family: 'Inter', sans-serif;
        }

        .demo-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          padding: 20px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 12px;
          color: white;
        }

        .demo-title {
          font-size: 28px;
          font-weight: 700;
          margin: 0;
        }

        .demo-subtitle {
          font-size: 16px;
          opacity: 0.9;
          margin: 5px 0 0 0;
        }

        .demo-actions {
          display: flex;
          gap: 12px;
        }

        .demo-button {
          display: flex;
          align-items: center;
          padding: 10px 20px;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .demo-button--primary {
          background: rgba(255, 255, 255, 0.2);
          color: white;
          backdrop-filter: blur(10px);
        }

        .demo-button--primary:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        .demo-button--small {
          padding: 6px 12px;
          font-size: 12px;
          background: #f8fafc;
          color: #374151;
          border: 1px solid #e5e7eb;
        }

        .demo-button--small:hover {
          background: #e5e7eb;
        }

        .demo-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .demo-section {
          margin-bottom: 30px;
        }

        .section-title {
          font-size: 20px;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 16px;
        }

        .status-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
        }

        .status-card {
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          border-left: 4px solid;
          transition: transform 0.2s ease;
        }

        .status-card:hover {
          transform: translateY(-2px);
        }

        .status-card--blue {
          border-left-color: #3b82f6;
        }

        .status-card--purple {
          border-left-color: #8b5cf6;
        }

        .status-card--green {
          border-left-color: #10b981;
        }

        .status-card--orange {
          border-left-color: #f59e0b;
        }

        .status-card--red {
          border-left-color: #ef4444;
        }

        .status-card--indigo {
          border-left-color: #6366f1;
        }

        .status-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 12px;
        }

        .status-card-icon {
          color: #6b7280;
        }

        .status-card-title {
          font-size: 16px;
          font-weight: 600;
          color: #1f2937;
          flex: 1;
          margin-left: 8px;
        }

        .status-card-status {
          margin-left: auto;
        }

        .status-card-description {
          color: #6b7280;
          font-size: 14px;
          margin-bottom: 16px;
        }

        .status-card-actions {
          display: flex;
          justify-content: flex-end;
        }

        .test-results {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .test-result-card {
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .test-result-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .test-result-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          color: #1f2937;
        }

        .test-result-status {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 500;
        }

        .test-result-status--success {
          background: #dcfce7;
          color: #166534;
        }

        .test-result-status--running {
          background: #dbeafe;
          color: #1e40af;
        }

        .test-result-status--failed {
          background: #fee2e2;
          color: #991b1b;
        }

        .test-result-content {
          margin-top: 16px;
        }

        .test-result-content h4 {
          font-size: 14px;
          font-weight: 600;
          color: #374151;
          margin-bottom: 12px;
        }

        .test-result-details {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 12px;
        }

        .test-result-item {
          display: flex;
          justify-content: space-between;
          padding: 8px 12px;
          background: #f9fafb;
          border-radius: 6px;
          font-size: 13px;
        }

        .test-result-key {
          color: #6b7280;
          font-weight: 500;
        }

        .test-result-value {
          color: #1f2937;
          font-weight: 600;
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
        }

        .metric-card {
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          text-align: center;
        }

        .metric-header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-bottom: 12px;
        }

        .metric-title {
          font-size: 14px;
          color: #6b7280;
          font-weight: 500;
        }

        .metric-value {
          font-size: 24px;
          font-weight: 700;
          color: #1f2937;
          margin-bottom: 4px;
        }

        .metric-trend {
          font-size: 12px;
          font-weight: 500;
        }

        .trend-up {
          color: #10b981;
        }

        .trend-down {
          color: #ef4444;
        }

        .animate-spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .demo-header {
            flex-direction: column;
            gap: 16px;
            text-align: center;
          }

          .status-grid {
            grid-template-columns: 1fr;
          }

          .metrics-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 480px) {
          .metrics-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

export default SOPSystemDemo;