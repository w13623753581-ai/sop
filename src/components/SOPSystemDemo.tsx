import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Settings, 
  Zap, 
  Brain, 
  Bot, 
  Clock, 
  Target, 
  Heart, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  XCircle,
  Info,
  RefreshCw,
  Download,
  Filter,
  BarChart3,
  PieChart,
  Activity,
  Users,
  Calendar,
  Bell,
  Mail,
  MessageSquare,
  Sparkles,
  Lightbulb,
  Award,
  Star,
  Eye,
  EyeOff
} from 'lucide-react';
import './SOPSystemDemo.css';

interface SystemDemoProps {}

interface DemoResult {
  id: string;
  name: string;
  status: 'running' | 'completed' | 'failed' | 'pending';
  duration: number;
  result: any;
  error?: string;
  timestamp: string;
}

interface SystemStatus {
  microservices: boolean;
  aiIntegration: boolean;
  smartReminders: boolean;
  nlp: boolean;
  mlPredictions: boolean;
  adaptiveUI: boolean;
  overall: 'healthy' | 'degraded' | 'unhealthy';
}

export const SOPSystemDemo: React.FC<SystemDemoProps> = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [demoResults, setDemoResults] = useState<DemoResult[]>([]);
  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    microservices: false,
    aiIntegration: false,
    smartReminders: false,
    nlp: false,
    mlPredictions: false,
    adaptiveUI: false,
    overall: 'unhealthy'
  });
  const [logs, setLogs] = useState<string[]>([]);
  const [showLogs, setShowLogs] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState<NodeJS.Timeout | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [demoStage, setDemoStage] = useState(0);

  // 添加日志
  const addLog = (message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = `[${timestamp}] ${message}`;
    setLogs(prev => [...prev, logEntry].slice(-100)); // 保持最近100条日志
  };

  // 检查系统状态
  const checkSystemStatus = async () => {
    try {
      addLog('正在检查系统状态...', 'info');
      
      // 模拟系统状态检查
      const status = {
        microservices: true,
        aiIntegration: true,
        smartReminders: true,
        nlp: true,
        mlPredictions: true,
        adaptiveUI: true,
        overall: 'healthy' as const
      };
      
      setSystemStatus(status);
      addLog('系统状态检查完成', 'success');
      
      return status;
    } catch (error) {
      addLog(`系统状态检查失败: ${error}`, 'error');
      return systemStatus;
    }
  };

  // 运行微服务演示
  const runMicroservicesDemo = async (): Promise<DemoResult> => {
    const startTime = Date.now();
    
    try {
      addLog('开始微服务演示...', 'info');
      
      // 模拟微服务操作
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const result = {
        services: [
          { name: 'ServiceRegistry', status: 'running', instances: 3 },
          { name: 'AIIntegration', status: 'running', instances: 2 },
          { name: 'SmartReminders', status: 'running', instances: 1 },
          { name: 'NLPService', status: 'running', instances: 2 },
          { name: 'MLPredictions', status: 'running', instances: 1 }
        ],
        loadBalancing: 'active',
        circuitBreakers: 'enabled',
        healthChecks: 'passing'
      };
      
      addLog('微服务演示完成', 'success');
      
      return {
        id: 'microservices',
        name: '微服务架构',
        status: 'completed',
        duration: Date.now() - startTime,
        result
      };
    } catch (error) {
      addLog(`微服务演示失败: ${error}`, 'error');
      return {
        id: 'microservices',
        name: '微服务架构',
        status: 'failed',
        duration: Date.now() - startTime,
        result: null,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  };

  // 运行AI集成演示
  const runAIIntegrationDemo = async (): Promise<DemoResult> => {
    const startTime = Date.now();
    
    try {
      addLog('开始AI集成演示...', 'info');
      
      // 模拟AI集成操作
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const result = {
        activeAssistants: 5,
        models: ['llama2', 'gpt-4', 'claude-3'],
        contextCache: { size: 1000, hitRate: 0.85 },
        personalization: { users: 150, accuracy: 0.92 },
        responseTime: '250ms',
        availability: '99.9%'
      };
      
      addLog('AI集成演示完成', 'success');
      
      return {
        id: 'ai-integration',
        name: 'AI集成系统',
        status: 'completed',
        duration: Date.now() - startTime,
        result
      };
    } catch (error) {
      addLog(`AI集成演示失败: ${error}`, 'error');
      return {
        id: 'ai-integration',
        name: 'AI集成系统',
        status: 'failed',
        duration: Date.now() - startTime,
        result: null,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  };

  // 运行智能提醒演示
  const runSmartRemindersDemo = async (): Promise<DemoResult> => {
    const startTime = Date.now();
    
    try {
      addLog('开始智能提醒演示...', 'info');
      
      // 模拟智能提醒操作
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const result = {
        activeReminders: 25,
        reminderTypes: {
          timeManagement: 8,
          healthWellness: 6,
          socialEmotional: 4,
          environmental: 3,
          fortunePrediction: 2,
          intelligent: 2
        },
        contextAnalysis: { accuracy: 0.88, processingTime: '50ms' },
        priorityCalculation: { effectiveness: 0.91 },
        userSatisfaction: 4.7
      };
      
      addLog('智能提醒演示完成', 'success');
      
      return {
        id: 'smart-reminders',
        name: '智能提醒系统',
        status: 'completed',
        duration: Date.now() - startTime,
        result
      };
    } catch (error) {
      addLog(`智能提醒演示失败: ${error}`, 'error');
      return {
        id: 'smart-reminders',
        name: '智能提醒系统',
        status: 'failed',
        duration: Date.now() - startTime,
        result: null,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  };

  // 运行NLP演示
  const runNLPDemo = async (): Promise<DemoResult> => {
    const startTime = Date.now();
    
    try {
      addLog('开始自然语言处理演示...', 'info');
      
      // 模拟NLP操作
      await new Promise(resolve => setTimeout(resolve, 1200));
      
      const result = {
        intentRecognition: { accuracy: 0.94, supportedIntents: 50 },
        entityExtraction: { precision: 0.89, recall: 0.91 },
        sentimentAnalysis: { accuracy: 0.87, languages: ['zh-CN', 'en'] },
        translation: { languages: 12, quality: 0.85 },
        processingSpeed: '100ms',
        cacheHitRate: 0.78
      };
      
      addLog('自然语言处理演示完成', 'success');
      
      return {
        id: 'nlp',
        name: '自然语言处理',
        status: 'completed',
        duration: Date.now() - startTime,
        result
      };
    } catch (error) {
      addLog(`自然语言处理演示失败: ${error}`, 'error');
      return {
        id: 'nlp',
        name: '自然语言处理',
        status: 'failed',
        duration: Date.now() - startTime,
        result: null,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  };

  // 运行ML预测演示
  const runMLPredictionsDemo = async (): Promise<DemoResult> => {
    const startTime = Date.now();
    
    try {
      addLog('开始机器学习预测演示...', 'info');
      
      // 模拟ML预测操作
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const result = {
        predictionAccuracy: 0.89,
        models: {
          behavior: { accuracy: 0.91, features: 25 },
          preference: { accuracy: 0.87, features: 18 },
          anomaly: { accuracy: 0.85, features: 15 }
        },
        trainingData: { samples: 10000, recency: '2h' },
        predictionSpeed: '75ms',
        confidence: 0.84
      };
      
      addLog('机器学习预测演示完成', 'success');
      
      return {
        id: 'ml-predictions',
        name: '机器学习预测',
        status: 'completed',
        duration: Date.now() - startTime,
        result
      };
    } catch (error) {
      addLog(`机器学习预测演示失败: ${error}`, 'error');
      return {
        id: 'ml-predictions',
        name: '机器学习预测',
        status: 'failed',
        duration: Date.now() - startTime,
        result: null,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  };

  // 运行自适应UI演示
  const runAdaptiveUIDemo = async (): Promise<DemoResult> => {
    const startTime = Date.now();
    
    try {
      addLog('开始自适应UI演示...', 'info');
      
      // 模拟自适应UI操作
      await new Promise(resolve => setTimeout(resolve, 900));
      
      const result = {
        optimizationScore: 0.93,
        adaptations: {
          layout: 15,
          theme: 8,
          typography: 12,
          spacing: 20,
          navigation: 6
        },
        userSatisfaction: 4.8,
        performance: { loadTime: '1.2s', responsiveness: '50ms' },
        accessibility: { score: 0.95, features: 25 }
      };
      
      addLog('自适应UI演示完成', 'success');
      
      return {
        id: 'adaptive-ui',
        name: '自适应UI系统',
        status: 'completed',
        duration: Date.now() - startTime,
        result
      };
    } catch (error) {
      addLog(`自适应UI演示失败: ${error}`, 'error');
      return {
        id: 'adaptive-ui',
        name: '自适应UI系统',
        status: 'failed',
        duration: Date.now() - startTime,
        result: null,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  };

  // 运行所有演示
  const runAllDemos = async () => {
    if (isRunning) return;
    
    setIsRunning(true);
    setDemoResults([]);
    addLog('开始系统功能演示...', 'info');
    
    try {
      const demos = [
        runMicroservicesDemo,
        runAIIntegrationDemo,
        runSmartRemindersDemo,
        runNLPDemo,
        runMLPredictionsDemo,
        runAdaptiveUIDemo
      ];
      
      for (const demo of demos) {
        const result = await demo();
        setDemoResults(prev => [...prev, result]);
        
        if (autoRefresh) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
      
      addLog('所有演示完成', 'success');
    } catch (error) {
      addLog(`演示过程中出现错误: ${error}`, 'error');
    } finally {
      setIsRunning(false);
    }
  };

  const runQuickShowcase = async () => {
    if (demoMode) return;
    setDemoMode(true);
    setDemoStage(0);
    addLog('开始快速演示', 'info');
    try {
      setDemoStage(1);
      window.dispatchEvent(new CustomEvent('hotkey:commandPalette.toggle'));
      await new Promise(r => setTimeout(r, 800));
      setDemoStage(2);
      window.dispatchEvent(new Event('openPomodoroSettings'));
      await new Promise(r => setTimeout(r, 800));
      setDemoStage(3);
      window.location.assign('/dashboard');
      await new Promise(r => setTimeout(r, 800));
      setDemoStage(4);
      addLog('演示完成', 'success');
    } finally {
      setDemoMode(false);
      setTimeout(() => setDemoStage(0), 500);
    }
  };

  // 清除结果
  const clearResults = () => {
    setDemoResults([]);
    setLogs([]);
    addLog('结果已清除', 'info');
  };

  // 导出结果
  const exportResults = () => {
    const data = {
      timestamp: new Date().toISOString(),
      systemStatus,
      demoResults,
      logs,
      summary: {
        totalDemos: demoResults.length,
        successfulDemos: demoResults.filter(r => r.status === 'completed').length,
        failedDemos: demoResults.filter(r => r.status === 'failed').length,
        totalDuration: demoResults.reduce((acc, r) => acc + r.duration, 0)
      }
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sop-system-demo-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    addLog('结果已导出', 'success');
  };

  // 自动刷新
  useEffect(() => {
    if (autoRefresh && !isRunning) {
      const interval = setInterval(() => {
        checkSystemStatus();
      }, 30000); // 30秒检查一次
      
      setRefreshInterval(interval);
      
      return () => {
        if (interval) {
          clearInterval(interval);
        }
      };
    } else {
      if (refreshInterval) {
        clearInterval(refreshInterval);
        setRefreshInterval(null);
      }
    }
  }, [autoRefresh, isRunning]);

  // 初始化
  useEffect(() => {
    checkSystemStatus();
  }, []);

  // 获取状态图标
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full loading-spinner" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <div className="w-4 h-4 bg-gray-300 rounded-full" />;
    }
  };

  // 获取状态颜色
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'loading';
      case 'completed':
        return 'success';
      case 'failed':
        return 'error';
      default:
        return 'info';
    }
  };

  return (
    <div className="sop-system-demo-container">
      <div className="demo-header">
        <div className="flex items-center gap-4 mb-6">
          <div className="demo-icon">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">SOP 产品介绍与功能导览</h1>
            <p className="text-gray-600">核心能力、使用场景与价值说明，帮助你快速上手</p>
          </div>
        </div>
        {/* 新手向导 */}
        <div className="flex flex-col gap-3 mb-6">
          <div className="bg-white rounded-lg p-4 border">
            <h3 className="text-lg font-semibold mb-2">新手向导：三步快速开始</h3>
            <ol className="list-decimal ml-5 text-sm text-gray-700">
              <li>创建或导入任务，在任务页设置优先级与截止日期</li>
              <li>打开番茄钟，选择当前任务并开始专注，支持自动休息与桌面通知</li>
              <li>在数据分析仪表板查看趋势与预测，获取 AI 个性化建议</li>
            </ol>
          </div>
        </div>
      </div>

      {/* 系统状态概览 */}
      <div className="system-overview">
        <div className="overview-card">
          <div className="overview-card-title">系统健康度</div>
          <div className="overview-card-value">
            {systemStatus.overall === 'healthy' ? '优秀' : 
             systemStatus.overall === 'degraded' ? '一般' : '需关注'}
          </div>
          <div className="overview-card-subtitle">
            基于 {Object.values(systemStatus).filter(v => typeof v === 'boolean').length} 个子系统
          </div>
        </div>
        
        <div className="overview-card">
          <div className="overview-card-title">已完成演示</div>
          <div className="overview-card-value">{demoResults.filter(r => r.status === 'completed').length}</div>
          <div className="overview-card-subtitle">成功率 {demoResults.length > 0 ? Math.round((demoResults.filter(r => r.status === 'completed').length / demoResults.length) * 100) : 0}%</div>
        </div>
        
        <div className="overview-card">
          <div className="overview-card-title">总耗时</div>
          <div className="overview-card-value">{Math.round(demoResults.reduce((acc, r) => acc + r.duration, 0) / 1000)}s</div>
          <div className="overview-card-subtitle">平均 {demoResults.length > 0 ? Math.round(demoResults.reduce((acc, r) => acc + r.duration, 0) / demoResults.length) : 0}ms</div>
        </div>
        
        <div className="overview-card">
          <div className="overview-card-title">日志条目</div>
          <div className="overview-card-value">{logs.length}</div>
          <div className="overview-card-subtitle">最近100条</div>
        </div>
      </div>

      {/* 演示模式与快捷键速览 */}
      <div className="bg-white rounded-lg p-6 mb-6 border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">系统演示与快捷键</h3>
          <button
            onClick={runQuickShowcase}
            className={`px-4 py-2 rounded text-white ${demoMode ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'} transition-colors`}
            disabled={demoMode}
          >
            {demoMode ? '演示中...' : '开始演示'}
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={`p-4 rounded border ${demoStage >= 1 ? 'border-blue-500' : 'border-gray-200'}`}>
            <div className="text-sm text-gray-800">Ctrl/Cmd+K 打开命令面板</div>
            <div className="text-xs text-gray-500 mt-1">全局搜索页面、任务与对话</div>
          </div>
          <div className={`p-4 rounded border ${demoStage >= 2 ? 'border-purple-500' : 'border-gray-200'}`}>
            <div className="text-sm text-gray-800">打开番茄钟设置</div>
            <div className="text-xs text-gray-500 mt-1">快速调整会话与休息参数</div>
          </div>
          <div className={`p-4 rounded border ${demoStage >= 3 ? 'border-orange-500' : 'border-gray-200'}`}>
            <div className="text-sm text-gray-800">跳转数据分析仪表板</div>
            <div className="text-xs text-gray-500 mt-1">查看趋势预测与关联性分析</div>
          </div>
          <div className={`p-4 rounded border ${demoStage >= 4 ? 'border-green-500' : 'border-gray-200'}`}>
            <div className="text-sm text-gray-800">聊天输入快捷键</div>
            <div className="text-xs text-gray-500 mt-1">Enter 发送 / Shift+Enter 换行</div>
          </div>
        </div>
      </div>

        {/* 功能卡片 */}
        <div className="demo-grid">
        {/* 微服务架构演示 */}
        <div className="demo-card">
          <div className="demo-card-header">
            <div className="demo-card-icon bg-gradient-to-br from-blue-500 to-blue-600">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="demo-card-title">任务与项目管理</h3>
              <p className="demo-card-description">优先级、截止日期与分类管理，高效推进工作</p>
            </div>
          </div>
          
          <div className="demo-card-content">
            <div className="demo-card-status">
              <div className={`status-indicator ${systemStatus.microservices ? 'active' : 'inactive'}`} />
              <span className="text-sm text-gray-600">
                {systemStatus.microservices ? '服务正常运行' : '服务未启动'}
              </span>
            </div>
            
            <div className="text-sm text-gray-600">支持看板视图、标签、筛选与批量操作</div>
          </div>
          
          <div className="demo-card-metrics">
            <div className="metric-item">
              <div className="metric-value">100+</div>
              <div className="metric-label">每日任务容量</div>
            </div>
            <div className="metric-item">
              <div className="metric-value">4 种</div>
              <div className="metric-label">优先级模型</div>
            </div>
          </div>
        </div>

        {/* AI集成系统演示 */}
        <div className="demo-card">
          <div className="demo-card-header">
            <div className="demo-card-icon bg-gradient-to-br from-purple-500 to-purple-600">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <h3 className="demo-card-title">AI 助手</h3>
              <p className="demo-card-description">上下文感知与个性化建议，解答疑问并给出行动方案</p>
            </div>
          </div>
          
          <div className="demo-card-content">
            <div className="demo-card-status">
              <div className={`status-indicator ${systemStatus.aiIntegration ? 'active' : 'inactive'}`} />
              <span className="text-sm text-gray-600">
                {systemStatus.aiIntegration ? 'AI系统就绪' : 'AI系统未就绪'}
              </span>
            </div>
            
            <div className="text-sm text-gray-600">支持本地模型与联网检索，提供入门提示词模板</div>
          </div>
          
          <div className="demo-card-metrics">
            <div className="metric-item">
              <div className="metric-value">5</div>
              <div className="metric-label">活跃助手</div>
            </div>
            <div className="metric-item">
              <div className="metric-value">92%</div>
              <div className="metric-label">准确率</div>
            </div>
          </div>
        </div>

        {/* 智能提醒演示 */}
        <div className="demo-card">
          <div className="demo-card-header">
            <div className="demo-card-icon bg-gradient-to-br from-green-500 to-green-600">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="demo-card-title">智能提醒</h3>
              <p className="demo-card-description">任务、情绪、专注与人生事件的综合提醒</p>
            </div>
          </div>
          
          <div className="demo-card-content">
            <div className="demo-card-status">
              <div className={`status-indicator ${systemStatus.smartReminders ? 'active' : 'inactive'}`} />
              <span className="text-sm text-gray-600">
                {systemStatus.smartReminders ? '提醒系统活跃' : '提醒系统未启动'}
              </span>
            </div>
            
            <div className="text-sm text-gray-600">支持桌面通知、节日/节气、生日提醒与未来来信</div>
          </div>
          
          <div className="demo-card-metrics">
            <div className="metric-item">
              <div className="metric-value">25</div>
              <div className="metric-label">活跃提醒</div>
            </div>
            <div className="metric-item">
              <div className="metric-value">4.7</div>
              <div className="metric-label">用户满意度</div>
            </div>
          </div>
        </div>

        {/* 自然语言处理演示 */}
        <div className="demo-card">
          <div className="demo-card-header">
            <div className="demo-card-icon bg-gradient-to-br from-cyan-500 to-cyan-600">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="demo-card-title">情绪监测</h3>
              <p className="demo-card-description">记录心情与强度，联动任务与专注，分析趋势</p>
            </div>
          </div>
          
          <div className="demo-card-content">
            <div className="demo-card-status">
              <div className={`status-indicator ${systemStatus.nlp ? 'active' : 'inactive'}`} />
              <span className="text-sm text-gray-600">
                {systemStatus.nlp ? 'NLP引擎就绪' : 'NLP引擎未就绪'}
              </span>
            </div>
            
            <div className="text-sm text-gray-600">支持情绪分布、强度变化与关联性分析</div>
          </div>
          
          <div className="demo-card-metrics">
            <div className="metric-item">
              <div className="metric-value">94%</div>
              <div className="metric-label">意图识别</div>
            </div>
            <div className="metric-item">
              <div className="metric-value">100ms</div>
              <div className="metric-label">处理速度</div>
            </div>
          </div>
        </div>

        {/* 机器学习预测演示 */}
        <div className="demo-card">
          <div className="demo-card-header">
            <div className="demo-card-icon bg-gradient-to-br from-orange-500 to-orange-600">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="demo-card-title">数据分析与预测</h3>
              <p className="demo-card-description">趋势图、虚线预测与相关性散点图，洞察表现</p>
            </div>
          </div>
          
          <div className="demo-card-content">
            <div className="demo-card-status">
              <div className={`status-indicator ${systemStatus.mlPredictions ? 'active' : 'inactive'}`} />
              <span className="text-sm text-gray-600">
                {systemStatus.mlPredictions ? 'ML模型就绪' : 'ML模型未就绪'}
              </span>
            </div>
            
            <div className="text-sm text-gray-600">支持线性/移动平均/指数平滑预测，方法可切换</div>
          </div>
          
          <div className="demo-card-metrics">
            <div className="metric-item">
              <div className="metric-value">89%</div>
              <div className="metric-label">预测准确率</div>
            </div>
            <div className="metric-item">
              <div className="metric-value">75ms</div>
              <div className="metric-label">预测速度</div>
            </div>
          </div>
        </div>

        {/* 自适应UI演示 */}
        <div className="demo-card">
          <div className="demo-card-header">
            <div className="demo-card-icon bg-gradient-to-br from-pink-500 to-pink-600">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="demo-card-title">人生地图与社交</h3>
              <p className="demo-card-description">里程碑、事件与社交网络管理，重要日期提醒</p>
            </div>
          </div>
          
          <div className="demo-card-content">
            <div className="demo-card-status">
              <div className={`status-indicator ${systemStatus.adaptiveUI ? 'active' : 'inactive'}`} />
              <span className="text-sm text-gray-600">
                {systemStatus.adaptiveUI ? 'UI优化活跃' : 'UI优化未启动'}
              </span>
            </div>
            
            <div className="text-sm text-gray-600">支持分组视图、网络关系图与快速检索</div>
          </div>
          
          <div className="demo-card-metrics">
            <div className="metric-item">
              <div className="metric-value">93%</div>
              <div className="metric-label">优化评分</div>
            </div>
            <div className="metric-item">
              <div className="metric-value">4.8</div>
              <div className="metric-label">用户满意度</div>
            </div>
          </div>
        </div>
      </div>

      {/* 入门提示 */}
      <div className="bg-white rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4">快速链接</h3>
        <div className="flex flex-wrap gap-2 text-sm">
          <a className="demo-button secondary" href="#" onClick={(e) => { e.preventDefault(); window.dispatchEvent(new Event('openPomodoroSettings')); }}>番茄钟设置</a>
          <a className="demo-button secondary" href="#" onClick={(e) => { e.preventDefault(); window.dispatchEvent(new Event('openPomodoroTasks')); }}>任务管理</a>
          <a className="demo-button secondary" href="#" onClick={(e) => { e.preventDefault(); window.location.assign('/dashboard'); }}>数据分析仪表板</a>
        </div>
      </div>

      {/* 日志 */}
      {showLogs && (
        <div className="demo-log">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold">系统日志</h3>
            <button
              onClick={() => setLogs([])}
              className="text-xs text-gray-400 hover:text-gray-300"
            >
              清除
            </button>
          </div>
          <div>
            {logs.length === 0 ? (
              <div className="text-gray-500 text-xs">暂无日志</div>
            ) : (
              logs.map((log, index) => (
                <div key={index} className="demo-log-entry">
                  {log}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SOPSystemDemo;