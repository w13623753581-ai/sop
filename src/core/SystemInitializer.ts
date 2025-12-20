// 系统初始化服务

import { ErrorHandler } from './ErrorHandler';
import { eventBus } from './EventBus';
import { ConfigManager } from './ConfigManager.ts';
import { ServiceRegistry } from './ServiceRegistry';
import { ModuleLifecycleManager } from './ModuleLifecycleManager';
import { dataStoreCenter } from '../features/social/utils/DataStoreCenter.js';
import { getSOPIntelligenceSystem } from './SOPIntelligenceSystem';

// 定义系统状态类型
export interface SystemStatus {
  intelligenceSystem: boolean;
  microservices: boolean;
  aiIntegration: boolean;
  smartReminders: boolean;
  nlp: boolean;
  mlPredictions: boolean;
}

// 初始化系统
export const initializeSystem = async (setSystemStatus: (status: SystemStatus) => void) => {
  try {
    console.log('🚀 正在初始化 SOP 智能交互系统...');
    
    // 初始化核心服务
    const errorHandler = new ErrorHandler();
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
    
    // 设置全局错误处理
    window.addEventListener('error', (event) => {
      errorHandler.handle(event.error, { source: 'window' });
    });
    
    window.addEventListener('unhandledrejection', (event) => {
      errorHandler.handle(event.reason, { source: 'promise' });
    });
    
    // 初始化智能系统
    const intelligenceSystem = getSOPIntelligenceSystem();
    await intelligenceSystem.initializeSubsystems();
    
    // 注册智能系统
    serviceRegistry.register('intelligenceSystem', intelligenceSystem, { singleton: true });
    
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
      console.log('🧠 机器学习预测系统就绪');
      setSystemStatus(prev => ({ ...prev, mlPredictions: true }));
    });
    
    console.log('✅ 系统初始化完成');
    
    return true;
  } catch (error) {
    console.error('❌ 系统初始化失败:', error);
    return false;
  }
};