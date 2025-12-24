import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { Toaster } from 'sonner';
import './App.css';
// Import Ant Design configuration
import AntdConfig from './components/antd/AntdConfig';

// Import sync services
import { emotionToDiarySync } from './services/emotionToDiarySync';
import { syncService } from './services/syncService';
import { dataManager } from './core/data/DataManager';
import { hotkeyService } from './core/HotkeyService';
// Import HTTP client instead of WebSocket client
import { httpClientManager } from './services/httpClient';
// Import PageAgent service
import { pageAgentService } from './services/PageAgentService';

// Import context providers
import { PomodoroProvider } from './core/tasks/PomodoroContext';
import { EmotionProvider } from './core/tasks/EmotionContext';
import { AuthProvider } from './auth/AuthContext';
import { CalendarProvider } from './features/calendar/CalendarContext';

// Import layout components
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import LoadingScreen from './components/layout/LoadingScreen';
import AIDebugWindow from './components/ai/AIDebugWindow';
import PageAgentControlPanel from './components/PageAgentControlPanel';

// Import routes and system initializer
import AppRoutes from './routes';
import { initializeSystem, SystemStatus } from './core/SystemInitializer';

// 主应用组件
const AppContent: React.FC = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    coreServices: false,
    dataManager: false,
    intelligenceSystem: false,
    microservices: false,
    aiIntegration: false,
    smartReminders: false,
    nlp: false,
    mlPredictions: false,
    totalServices: 8,
    initializedServices: 0
  });

  // 初始化系统
  useEffect(() => {
    const initSystem = async () => {
      try {
        // 使用统一的系统初始化函数
        const success = await initializeSystem(setSystemStatus);
        
        if (success) {
          // 初始化热键服务
          hotkeyService.initialize();
          
          // 初始化情绪到日记的同步服务
          emotionToDiarySync.initialize();
          
          // 启动自动同步功能
          syncService.startAutoSync(5 * 60 * 1000); // 5分钟自动同步一次
          
          // 立即执行一次同步
          syncService.syncData();
          
          // 初始化PageAgent
          console.log('🔄 正在初始化PageAgent...');
          await pageAgentService.initialize();
          console.log('🤖 PageAgent初始化完成');
          console.log('🪄 现在可以使用自然语言控制Web界面了');
          console.log('💡 尝试在控制台输入: window.pageAgent?.execute("点击登录按钮")');
          
          // 添加数据变更事件监听器，当数据发生变化时触发同步
          dataManager.on('dataChanged', async (event) => {
            console.log('📝 [数据变更] 检测到数据变更，触发同步:', event);
            try {
              // 如果启用了数据变更时同步，则执行同步
              const syncConfig = syncService.getSyncConfig();
              console.log('📝 [数据变更] 同步配置:', syncConfig);
              if (syncConfig.syncOnDataChange) {
                console.log('📝 [数据变更] 开始执行数据同步');
                await syncService.syncData();
                console.log('📝 [数据变更] 数据同步完成');
              } else {
                console.log('📝 [数据变更] 未启用数据变更同步，跳过同步');
              }
            } catch (error) {
              console.error('❌ [数据变更] 数据变更同步失败:', error);
            }
          });
          
          // 显式初始化HTTP客户端连接
          console.log('🔌 正在初始化HTTP客户端连接...');
          console.log('📦 httpClientManager实例:', httpClientManager);
          console.log('🔗 HTTP连接状态:', httpClientManager.isConnectionActive());
          
          // 测试连接状态
          const isConnected = httpClientManager.isConnectionActive();
          console.log('📋 当前连接状态:', isConnected ? '已连接' : '未连接');
          
          // 如果未连接，尝试重新连接
          if (!isConnected) {
            console.log('🔄 尝试重新连接HTTP...');
            httpClientManager.manualTestConnection();
          }
          
          console.log('🎉 系统初始化完成: 欢迎使用 SOP 交互式界面 - 智能系统已激活');
          console.log('🔄 云端数据同步功能已启动');
          console.log('📡 数据变更监听已开启，自动同步数据变更');
          console.log('📊 数据变更日志功能已启用，可跟踪所有数据操作');
          console.log('🔍 冲突检测与解决机制已激活，确保数据一致性');
        }
        
        setIsInitialized(true);
      } catch (error) {
        console.error('❌ 系统初始化失败:', error);
        setIsInitialized(true); // 即使失败也显示应用，防止用户无法访问
      }
    };
    
    initSystem();
    
    // 清理函数
    return () => {
      const sopSystem = (window as any).sopSystem;
      if (sopSystem?.intelligenceSystem) {
        sopSystem.intelligenceSystem.destroy();
      }
      hotkeyService.cleanup();
      // 销毁PageAgent实例
      pageAgentService.destroy();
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
            <AppRoutes />
          </div>
        </div>
      </div>
      
      {/* AI调试窗口 */}
      <AIDebugWindow />
      
      {/* PageAgent控制面板 */}
      <PageAgentControlPanel />
    </div>
  );
};

// Import loading components
import { LoadingProvider } from './components/common/LoadingContext';
import { GlobalLoadingIndicator } from './components/common/GlobalLoadingIndicator';

// 包装应用组件，提供所有上下文
const App: React.FC = () => {
  return (
    <AuthProvider>
      <AntdConfig>
        <LoadingProvider>
          <Router>
            <CalendarProvider>
              <PomodoroProvider>
                <EmotionProvider>
                  <AppContent />
                  <GlobalLoadingIndicator />
                </EmotionProvider>
              </PomodoroProvider>
            </CalendarProvider>
          </Router>
        </LoadingProvider>
      </AntdConfig>
    </AuthProvider>
  );
};

export default App;