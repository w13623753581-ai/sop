/**
 * 统一配置管理器
 * 集中管理前后端配置，支持从环境变量、配置文件等多种来源加载配置
 */
import { z } from 'zod';

// 定义配置模式
const ConfigSchema = z.object({
  // 通用配置
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3030),
  
  // 日志配置
  LOG_ENABLED: z.coerce.boolean().default(true),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  LOG_FORMAT: z.enum(['json', 'text']).default('json'),
  
  // JWT配置
  JWT_SECRET: z.string().default('your-secret-key-here'),
  JWT_EXPIRES_IN: z.string().default('30d'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('90d'),
  
  // 数据库配置
  DB_PATH: z.string().default('./data/sop.db'),
  DB_SYNC: z.coerce.boolean().default(true),
  
  // AceBase配置
  ACEBASE_ENABLED: z.coerce.boolean().default(true),
  ACEBASE_PORT: z.coerce.number().default(0), // 将在代码中自动设置为PORT+1
  ACEBASE_STORAGE_PATH: z.string().default('./data/sop_acebase'),
  ACEBASE_LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('error'),
  ACEBASE_AUTH_ENABLED: z.coerce.boolean().default(false),
  
  // CORS配置
  CORS_ORIGIN: z.string().default('*'),
  
  // 数据同步配置
  SYNC_ENABLED: z.coerce.boolean().default(true),
  SYNC_INTERVAL: z.coerce.number().default(60 * 1000),
  SYNC_BATCH_SIZE: z.coerce.number().default(100),
  
  // API配置
  API_PREFIX: z.string().default('/api'),
  
  // AceBase客户端配置
  ACEBASE_CLIENT_URL: z.string().default(''), // 将在代码中自动设置
  ACEBASE_CLIENT_RETRY_DELAY: z.coerce.number().default(1000),
  ACEBASE_CLIENT_MAX_RETRIES: z.coerce.number().default(5),
  ACEBASE_CLIENT_OFFLINE_MODE: z.coerce.boolean().default(true),
  
  // AI配置
  AI_ENABLED: z.coerce.boolean().default(true),
  AI_DEFAULT_MODEL: z.string().default('openai/GLM-4.1V-9B-Thinking'),
  AI_API_BASE_URL: z.string().default('http://localhost:11434'),
  AI_API_KEY: z.string().default(''),
  AI_MODEL_MAX_TOKENS: z.coerce.number().default(4096),
  AI_MODEL_TEMPERATURE: z.coerce.number().default(0.7),
  AI_MODEL_TOP_P: z.coerce.number().default(0.9),
  AI_SILICONFLOW_API_URL: z.string().default('https://api.siliconflow.cn/v1'),
  AI_SILICONFLOW_API_KEY: z.string().default(''),
  // Vite环境变量，用于从.env文件读取
  VITE_AI_SILICONFLOW_API_KEY: z.string().default(''),
  // AI日志配置
  AI_LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  AI_LOG_DETAILED: z.coerce.boolean().default(true),
  AI_LOG_REQUEST: z.coerce.boolean().default(true),
  AI_LOG_RESPONSE: z.coerce.boolean().default(true),
});

// 根据环境选择配置源
let envConfig;
const isBrowser = typeof window !== 'undefined';
console.log('🌐 [UnifiedConfigManager] 环境检测:', isBrowser ? '浏览器环境' : 'Node.js环境');

try {
  // 检查是否在浏览器环境中
  if (isBrowser) {
    // 浏览器环境：使用 import.meta.env
    console.log('📱 [UnifiedConfigManager] 浏览器环境 - 检查 import.meta.env:', import.meta.env || '无环境变量');
    envConfig = ConfigSchema.parse(import.meta.env);
  } else {
    // Node.js环境：使用 process.env
    console.log('💻 [UnifiedConfigManager] Node.js环境 - 检查 process.env:', process.env || '无环境变量');
    envConfig = ConfigSchema.parse(process.env);
  }
  console.log('✅ [UnifiedConfigManager] 配置加载成功:', envConfig);
} catch (error) {
  console.error('❌ [UnifiedConfigManager] 配置加载失败，使用默认配置:', error);
  // 使用默认配置
  envConfig = ConfigSchema.parse({});
  console.log('📋 [UnifiedConfigManager] 默认配置:', envConfig);
}

// 计算动态配置
const port = envConfig.PORT;
const acebasePort = envConfig.ACEBASE_PORT || port + 1;
const acebaseClientUrl = envConfig.ACEBASE_CLIENT_URL || `ws://localhost:${acebasePort}`;

console.log('🔢 [UnifiedConfigManager] 端口计算:', { port, acebasePort, acebaseClientUrl });

// 合并最终配置
const finalConfig = {
  ...envConfig,
  ACEBASE_PORT: acebasePort,
  ACEBASE_CLIENT_URL: acebaseClientUrl,
  isBrowser // 添加环境标识
};

console.log('📋 [UnifiedConfigManager] 最终配置:', finalConfig);

// 导出配置
export const CONFIG = finalConfig;

// 服务器端口
export const PORT = finalConfig.PORT;

// 数据库配置
export const DATABASE_CONFIG = {
  path: finalConfig.DB_PATH,
  sync: finalConfig.DB_SYNC,
  // AceBase配置
  acebase: {
    enabled: finalConfig.ACEBASE_ENABLED,
    port: finalConfig.ACEBASE_PORT,
    storagePath: finalConfig.ACEBASE_STORAGE_PATH,
    logLevel: finalConfig.ACEBASE_LOG_LEVEL,
    auth: {
      enabled: finalConfig.ACEBASE_AUTH_ENABLED
    }
  }
};

// JWT配置
export const JWT_CONFIG = {
  secret: finalConfig.JWT_SECRET,
  expiresIn: finalConfig.JWT_EXPIRES_IN,
  refreshExpiresIn: finalConfig.JWT_REFRESH_EXPIRES_IN,
};

// CORS配置
export const CORS_CONFIG = {
  origin: finalConfig.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// 数据同步配置
export const SYNC_CONFIG = {
  enabled: finalConfig.SYNC_ENABLED,
  interval: finalConfig.SYNC_INTERVAL,
  batchSize: finalConfig.SYNC_BATCH_SIZE,
};

// API路径前缀
export const API_PREFIX = finalConfig.API_PREFIX;

// AceBase客户端配置
export const ACEBASE_CLIENT_CONFIG = {
  url: finalConfig.ACEBASE_CLIENT_URL,
  retryDelay: finalConfig.ACEBASE_CLIENT_RETRY_DELAY,
  maxRetries: finalConfig.ACEBASE_CLIENT_MAX_RETRIES,
  offlineMode: finalConfig.ACEBASE_CLIENT_OFFLINE_MODE
};

// AI配置
export const AI_CONFIG = {
  enabled: finalConfig.AI_ENABLED,
  defaultModel: finalConfig.AI_DEFAULT_MODEL,
  apiBaseUrl: finalConfig.AI_API_BASE_URL,
  apiKey: finalConfig.AI_API_KEY,
  modelMaxTokens: finalConfig.AI_MODEL_MAX_TOKENS,
  modelTemperature: finalConfig.AI_MODEL_TEMPERATURE,
  modelTopP: finalConfig.AI_MODEL_TOP_P,
  siliconflowApiUrl: finalConfig.AI_SILICONFLOW_API_URL,
  siliconflowApiKey: finalConfig.VITE_AI_SILICONFLOW_API_KEY || finalConfig.AI_SILICONFLOW_API_KEY,
  // AI日志配置
  logLevel: finalConfig.AI_LOG_LEVEL,
  logDetailed: finalConfig.AI_LOG_DETAILED,
  logRequest: finalConfig.AI_LOG_REQUEST,
  logResponse: finalConfig.AI_LOG_RESPONSE
};

// 日志配置
export const LOG_CONFIG = {
  enabled: finalConfig.LOG_ENABLED,
  level: finalConfig.LOG_LEVEL,
  format: finalConfig.LOG_FORMAT
};

/**
 * 配置管理器类
 * 提供配置的获取、更新、监听等功能
 */
export class UnifiedConfigManager {
  private static instance: UnifiedConfigManager;
  private config: typeof finalConfig;
  private listeners: Map<string, Array<(newConfig: any, oldConfig: any) => void>>;

  private constructor() {
    this.config = { ...finalConfig };
    this.listeners = new Map();
  }

  static getInstance(): UnifiedConfigManager {
    if (!UnifiedConfigManager.instance) {
      UnifiedConfigManager.instance = new UnifiedConfigManager();
    }
    return UnifiedConfigManager.instance;
  }

  /**
   * 获取配置
   * @param key 配置键（可选）
   * @returns 配置值
   */
  get<T = any>(key?: string): T {
    if (!key) {
      return this.config as T;
    }
    return (this.config as any)[key] as T;
  }

  /**
   * 更新配置
   * @param key 配置键或完整配置对象
   * @param value 配置值
   */
  set(key: string | Partial<typeof finalConfig>, value?: any): void {
    const oldConfig = { ...this.config };
    
    if (typeof key === 'object' && value === undefined) {
      // 更新多个配置项
      this.config = { ...this.config, ...key };
    } else {
      // 更新单个配置项
      (this.config as any)[key as string] = value;
    }
    
    // 触发配置变更事件
    this.emitChange(this.config, oldConfig);
  }

  /**
   * 监听配置变更
   * @param listener 监听器函数
   * @returns 取消监听函数
   */
  onChange(listener: (newConfig: typeof finalConfig, oldConfig: typeof finalConfig) => void): () => void {
    const listeners = this.listeners.get('*') || [];
    listeners.push(listener);
    this.listeners.set('*', listeners);
    
    return () => {
      const currentListeners = this.listeners.get('*') || [];
      this.listeners.set('*', currentListeners.filter(l => l !== listener));
    };
  }

  /**
   * 触发配置变更事件
   * @param newConfig 新配置
   * @param oldConfig 旧配置
   */
  private emitChange(newConfig: typeof finalConfig, oldConfig: typeof finalConfig): void {
    const listeners = this.listeners.get('*') || [];
    listeners.forEach(listener => {
      try {
        listener(newConfig, oldConfig);
      } catch (error) {
        console.error('[UnifiedConfigManager] 配置变更监听器执行失败:', error);
      }
    });
  }

  /**
   * 重置配置为默认值
   */
  reset(): void {
    const oldConfig = { ...this.config };
    this.config = { ...finalConfig };
    this.emitChange(this.config, oldConfig);
  }
}

// 创建全局实例
export const unifiedConfigManager = UnifiedConfigManager.getInstance();