// 服务器入口文件

import express from 'express';
import cors from 'cors';
import { PORT, CORS_CONFIG, API_PREFIX, DATABASE_CONFIG } from './config';
import authRoutes from './routes/auth';
import dataRoutes from './routes/data';
import logsRoutes from './routes/logs';
import { apiLogger } from './middleware/apiLogger';
import { notFoundMiddleware, errorMiddleware } from './middleware/error.middleware';
import { successResponse } from './utils/response.utils';
import { AceBaseServer } from 'acebase-server';

// 输出AceBase服务器版本信息
console.log('📋 版本信息: acebase-server', (AceBaseServer as any).version || '未知');
console.log('🔧 AceBase配置:', DATABASE_CONFIG.acebase);

// 创建数据目录
import fs from 'fs';
import path from 'path';

const dataDir = './data';
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// 创建Express应用
const app = express();

// 配置中间件
app.use(cors(CORS_CONFIG));
// 增加请求体大小限制，解决PayloadTooLargeError
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(apiLogger);

// 配置路由
app.use(`${API_PREFIX}/auth`, authRoutes);
app.use(`${API_PREFIX}/data`, dataRoutes);
app.use(`${API_PREFIX}/logs`, logsRoutes);

// 健康检查路由
app.get('/health', (req, res) => {
  res.json(successResponse({
    status: 'ok',
    timestamp: Date.now(),
    version: '1.0.0'
  }, '服务正常'));
});

// 详细健康检查路由
app.get('/health/detailed', (req, res) => {
  res.json(successResponse({
    status: 'ok',
    timestamp: Date.now(),
    version: '1.0.0',
    database: {
      status: DATABASE_CONFIG.sync ? 'connected' : 'disabled',
      path: DATABASE_CONFIG.path
    },
    acebase: {
      status: acebaseServer ? 'running' : 'disabled',
      port: DATABASE_CONFIG.acebase.port
    }
  }, '详细健康检查'));
});

// 错误处理中间件
app.use(notFoundMiddleware);
app.use(errorMiddleware);

// 启动AceBase服务器（用于云同步）
let acebaseServer: AceBaseServer | null = null;
if (DATABASE_CONFIG.sync) {
  try {
    console.log('🚀 正在启动AceBase服务器...');
    
    // 创建AceBase存储目录
    const acebaseDir = path.dirname(DATABASE_CONFIG.acebase.storagePath);
    if (!fs.existsSync(acebaseDir)) {
      fs.mkdirSync(acebaseDir, { recursive: true });
    }
    
    // 初始化AceBaseServer，使用配置中的参数
    console.log('📋 AceBaseServer初始化配置:');
    console.log('   - 数据库名: sop_db');
    console.log('   - 主机: 0.0.0.0');
    console.log('   - 端口:', DATABASE_CONFIG.acebase.port);
    console.log('   - 存储路径:', DATABASE_CONFIG.acebase.storagePath.replace('.db', ''));
    console.log('   - 日志级别:', 'debug');
    console.log('   - 启用Socket.IO:', true);
    console.log('   - CORS配置:', {
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    });
    
    acebaseServer = new AceBaseServer('sop_db', {
      host: '0.0.0.0',
      port: DATABASE_CONFIG.acebase.port,
      path: DATABASE_CONFIG.acebase.storagePath.replace('.db', ''), // 移除.db后缀
      logLevel: 'debug', // 启用详细日志
      // 添加CORS配置，允许所有来源
      cors: {
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization']
      },
      // 明确启用Socket.IO
      enableSocketIO: true,
      // 启用WebSocket压缩
      enableWebSocketCompression: true,
      // 启用详细的连接日志
      enableConnectionLogging: true
    });
    
    // 服务器就绪事件
    acebaseServer.on('ready', () => {
      console.log(`✅ AceBase服务器已启动，监听端口 ${DATABASE_CONFIG.acebase.port}`);
      console.log(`🔗 AceBase WebSocket地址: ws://localhost:${DATABASE_CONFIG.acebase.port}`);
      console.log(`🌐 AceBase HTTP地址: http://localhost:${DATABASE_CONFIG.acebase.port}`);
      
      // 服务器就绪后添加WebSocket连接监听器
      if (acebaseServer.socketServer) {
        console.log('🔧 已获取SocketServer实例，添加连接监听器');
        
        // 监听WebSocket连接
        acebaseServer.socketServer.on('connection', (socket) => {
          console.log('📡 WebSocket连接已建立:', socket.id);
          console.log('📋 客户端IP地址:', socket.handshake.address);
          console.log('📋 客户端User-Agent:', socket.handshake.headers['user-agent']);
          
          // 监听消息
          socket.on('message', (data) => {
            console.log('📨 WebSocket收到消息:', socket.id, data);
          });
          
          // 监听断开连接
          socket.on('disconnect', (reason) => {
            console.log('📡 WebSocket连接已断开:', socket.id, '原因:', reason);
          });
          
          // 监听错误
          socket.on('error', (error) => {
            console.error('❌ WebSocket连接错误:', socket.id, error);
            if (error instanceof Error) {
              console.error('📋 错误详情:', error.stack);
            }
          });
          
          // 监听ping事件
          socket.on('ping', () => {
            console.log('📡 WebSocket收到ping:', socket.id);
          });
          
          // 监听pong事件
          socket.on('pong', () => {
            console.log('📡 WebSocket收到pong:', socket.id);
          });
        });
      } else {
        console.warn('⚠️  无法获取SocketServer实例');
      }
    });
    
    // 服务器错误事件
    acebaseServer.on('error', (error) => {
      console.error('❌ AceBase服务器启动失败:', error);
      if (error instanceof Error) {
        console.error('💬 错误消息:', error.message);
        console.error('📚 错误堆栈:', error.stack);
      }
    });
    
    // 监听HTTP请求事件
    acebaseServer.on('request', (req, res) => {
      console.log(`📥 HTTP请求: ${req.method} ${req.url} from ${req.socket.remoteAddress}`);
    });
    
    // 监听HTTP响应事件
    acebaseServer.on('response', (req, res) => {
      console.log(`📤 HTTP响应: ${req.method} ${req.url} ${res.statusCode} ${res.statusMessage}`);
    });
    
    // 监听WebSocket相关事件
    acebaseServer.on('socket.io:connection', (socket) => {
      console.log('📡 Socket.IO连接已建立:', socket.id);
    });
    
    acebaseServer.on('socket.io:disconnect', (socket) => {
      console.log('📡 Socket.IO连接已断开:', socket.id);
    });
    
    acebaseServer.on('socket.io:error', (socket, error) => {
      console.error('❌ Socket.IO连接错误:', socket.id, error);
    });
    
    console.log('🔧 AceBaseServer配置已完成，等待就绪...');
  } catch (error) {
    console.error('❌ AceBase服务器初始化失败:', error);
  }
}

// 导出应用（用于测试和启动脚本）
export default app;
