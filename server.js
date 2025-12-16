// 导入路由
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import authRoutes from './src/server/authRoutes.js';
import dataRoutes from './src/server/routes/data.js';
import logRoutes from './src/server/routes/logs.js';
import apiLogger from './src/server/middleware/apiLogger.js';

// 配置
const PORT = process.env.PORT || 3000;
const API_PREFIX = '/api';

// 创建数据目录
const dataDir = './data';
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// 创建Express应用
const app = express();

// 配置中间件
app.use(cors({
  origin: '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// 增加请求体大小限制（10MB），处理大数据同步
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 添加API日志中间件
app.use(apiLogger);

// 健康检查路由
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// 简单的API路由
app.get(`${API_PREFIX}/test`, (req, res) => {
  res.json({ message: '服务器运行正常' });
});

// 添加认证路由
app.use(`${API_PREFIX}/auth`, authRoutes);

// 添加数据同步路由
app.use(`${API_PREFIX}/data`, dataRoutes);

// 添加日志路由
app.use(`${API_PREFIX}/logs`, logRoutes);

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器已启动，监听端口 ${PORT}`);
  console.log(`API地址: http://localhost:${PORT}${API_PREFIX}`);
  console.log(`健康检查: http://localhost:${PORT}/health`);
  console.log(`认证API: http://localhost:${PORT}${API_PREFIX}/auth`);
});
