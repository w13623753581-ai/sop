import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import './App.css';

// Import core system services
import { ErrorHandler } from './core/ErrorHandler';
import { EventBus } from './core/EventBus';
import { ConfigManager } from './core/ConfigManager';
import { ServiceRegistry } from './core/ServiceRegistry';
import { ModuleLifecycleManager } from './core/ModuleLifecycleManager';
import { dataStoreCenter } from './features/social/utils/DataStoreCenter.js';
import { getSOPIntelligenceSystem } from './core/SOPIntelligenceSystem';

// Import context providers
import { TaskProvider } from './core/tasks/TaskContext';
import { PomodoroProvider } from './core/tasks/PomodoroContext';
import { EmotionProvider } from './core/tasks/EmotionContext';

// Import page components
import Home from './pages/Home';
import DashboardPage from './pages/DashboardPage';
import TasksPage from './pages/TasksPage';
import EmotionsPage from './pages/EmotionsPage';
import PomodoroPage from './pages/PomodoroPage';
import AIAssistantPage from './pages/AIAssistantPage';
import SystemDemoPage from './pages/SystemDemoPage';
import FutureLetterPage from './pages/FutureLetterPage';
import LifeMapPage from './pages/LifeMapPage';
import SocialNetworkPage from './pages/SocialNetworkPage';

// Import calendar components
import { CalendarProvider } from './features/calendar/CalendarContext';
import CalendarPage from './pages/CalendarPage';

// Import layout components
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import LoadingScreen from './components/layout/LoadingScreen';
import AIDebugWindow from './components/AIDebugWindow';
import { hotkeyService } from './core/HotkeyService';

// 主应用组件
const AppContent: React.FC = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [systemStatus, setSystemStatus] = useState({
    intelligenceSystem: false,
    microservices: false,
    aiIntegration: false,
    smartReminders: false,
    nlp: false,
    mlPredictions: false
  });

  // 初始化系统
  useEffect(() => {
    const initializeSystem = async () => {
      try {
        console.log('🚀 正在初始化 SOP 智能交互系统...');
        
        // 初始化核心服务
        const errorHandler = new ErrorHandler();
        const eventBus = new EventBus();
        const configManager = new ConfigManager();
        const serviceRegistry = new ServiceRegistry();
        const moduleLifecycleManager = new ModuleLifecycleManager(serviceRegistry, eventBus);
        const dataStore = dataStoreCenter;
        
        // 注册核心服务
        serviceRegistry.register('errorHandler', errorHandler, { singleton: true });
        serviceRegistry.register('eventBus', eventBus, { singleton: true });
        serviceRegistry.register('configManager', configManager, { singleton: true });
        serviceRegistry.register('moduleLifecycleManager', moduleLifecycleManager, { singleton: true });
        serviceRegistry.register('dataStore', dataStore, { singleton: true });
        
        // 初始化智能系统
        const intelligenceSystem = getSOPIntelligenceSystem();
        await intelligenceSystem.initializeSubsystems();
        
        // 注册智能系统
        serviceRegistry.register('intelligenceSystem', intelligenceSystem, { singleton: true });
        
        // 设置全局错误处理
        window.addEventListener('error', (event) => {
          errorHandler.handle(event.error, { source: 'window' });
        });
        
        window.addEventListener('unhandledrejection', (event) => {
          errorHandler.handle(event.reason, { source: 'promise' });
        });
        
        // 监听智能系统事件
        intelligenceSystem.on('initialized', () => {
          console.log('✅ 智能系统就绪: AI功能和智能提醒已激活');
          setSystemStatus(prev => ({ ...prev, intelligenceSystem: true }));
        });
        
        intelligenceSystem.on('microservicesReady', () => {
          console.log('🔧 微服务系统就绪');
          setSystemStatus(prev => ({ ...prev, microservices: true }));
        });
        
        intelligenceSystem.on('aiIntegrationReady', () => {
          console.log('🤖 AI集成系统就绪');
          setSystemStatus(prev => ({ ...prev, aiIntegration: true }));
        });
        
        intelligenceSystem.on('smartRemindersReady', () => {
          console.log('⏰ 智能提醒系统就绪');
          setSystemStatus(prev => ({ ...prev, smartReminders: true }));
        });
        
        intelligenceSystem.on('nlpReady', () => {
          console.log('🗣️ NLP系统就绪');
          setSystemStatus(prev => ({ ...prev, nlp: true }));
        });
        
        intelligenceSystem.on('mlPredictionsReady', () => {
          console.log('🧠 ML预测系统就绪');
          setSystemStatus(prev => ({ ...prev, mlPredictions: true }));
        });
        
        intelligenceSystem.on('healthCheckCompleted', (status) => {
          if (status.overall !== 'healthy') {
            console.warn(`⚠️ 系统健康警告: ${status.overall}`);
          }
        });
        
        // 使服务全局可用于调试
        (window as any).sopSystem = {
          serviceRegistry,
          intelligenceSystem,
          eventBus,
          configManager,
          dataStore
        };

        // 初始化热键服务
        hotkeyService.initialize();
        
        setIsInitialized(true);
        console.log('🎉 系统初始化完成: 欢迎使用 SOP 交互式界面 - 智能系统已激活');
        
      } catch (error) {
        console.error('❌ 系统初始化失败:', error);
        setIsInitialized(false);
      }
    };

    initializeSystem();
    
    // 清理函数
    return () => {
      if ((window as any).sopSystem?.intelligenceSystem) {
        (window as any).sopSystem.intelligenceSystem.destroy();
      }
      hotkeyService.cleanup();
    };
  }, []);

  if (!isInitialized) {
    return <LoadingScreen systemStatus={systemStatus} />;
  }

  return (
    <div className="app-container">
      <Toaster position="top-right" />
      
      <div className="app-layout">
        <Sidebar isCollapsed={isSidebarCollapsed} onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} />
        
        <div className={`main-content ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
          <Header />
          
          <div className="content-area">
            <Routes>
              <Route path="/" element={<Navigate to="/home" replace />} />
              <Route path="/home" element={<Home />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/emotions" element={<EmotionsPage />} />
              <Route path="/pomodoro" element={<PomodoroPage />} />
              <Route path="/ai-assistant" element={<AIAssistantPage />} />
              <Route path="/system-demo" element={<SystemDemoPage />} />
              <Route path="/future-letter" element={<FutureLetterPage />} />
              <Route path="/life-map" element={<LifeMapPage />} />
              <Route path="/social" element={<SocialNetworkPage />} />
            </Routes>
          </div>
        </div>
      </div>
      
      {/* AI调试窗口 */}
      <AIDebugWindow />
    </div>
  );
};

// 包装应用组件，提供所有上下文
const App: React.FC = () => {
  return (
    <Router>
      <TaskProvider>
        <CalendarProvider>
          <PomodoroProvider>
            <EmotionProvider>
              <AppContent />
            </EmotionProvider>
          </PomodoroProvider>
        </CalendarProvider>
      </TaskProvider>
    </Router>
  );
};

export default App;