// 服务器配置文件

// 服务器端口
export const PORT = Number(process.env.PORT) || 3030;

// 数据库配置
export const DATABASE_CONFIG = {
  path: './data/sop.db',
  sync: true, // 启用数据同步
  // AceBase配置
  acebase: {
    enabled: true, // 启用AceBase服务器
    port: PORT + 1, // 使用不同端口避免冲突
    storagePath: './data/sop_acebase',
    logLevel: 'error',
    auth: {
      enabled: false
    }
  }
};

// JWT配置
export const JWT_CONFIG = {
  secret: process.env.JWT_SECRET || 'your-secret-key-here',
  expiresIn: '30d',
  refreshExpiresIn: '90d',
};

// CORS配置
export const CORS_CONFIG = {
  origin: '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// 数据同步配置
export const SYNC_CONFIG = {
  enabled: true,
  interval: 60 * 1000, // 1分钟
  batchSize: 100,
};

// API路径前缀
export const API_PREFIX = '/api';

// AceBase客户端配置
export const ACEBASE_CLIENT_CONFIG = {
  url: `ws://localhost:${PORT + 1}`,
  retryDelay: 1000,
  maxRetries: 5,
  offlineMode: true
};
