// Socket.IO连接测试
// 测试基本的WebSocket连接功能

console.log('🚀 Socket.IO连接测试启动...');

import http from 'http';
import { Server } from 'socket.io';
import clientIO from 'socket.io-client';

const PORT = 3032;
const URL = `http://localhost:${PORT}`;

console.log(`📋 测试配置:`);
console.log(`   - 端口: ${PORT}`);
console.log(`   - URL: ${URL}`);
console.log(`   - WebSocket URL: ws://localhost:${PORT}`);

// 创建服务器
const server = http.createServer();
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// 服务器事件
io.on('connection', (socket) => {
  console.log('📡 服务器: 客户端已连接', socket.id);
  
  // 发送欢迎消息
  socket.emit('welcome', 'Hello from server!');
  
  // 监听消息
  socket.on('message', (data) => {
    console.log('📨 服务器: 收到消息', data);
    socket.emit('reply', `服务器已收到: ${data}`);
  });
  
  // 断开连接
  socket.on('disconnect', () => {
    console.log('📡 服务器: 客户端已断开', socket.id);
  });
});

// 启动服务器
server.listen(PORT, () => {
  console.log('✅ 服务器已启动，监听端口', PORT);
  
  // 延迟1秒后创建客户端连接
  setTimeout(() => {
    console.log('🔄 创建客户端连接...');
    
    // 创建客户端
    const client = clientIO(URL, {
      transports: ['websocket'],
      timeout: 5000
    });
    
    // 客户端事件
    client.on('connect', () => {
      console.log('✅ 客户端: 连接成功!');
      
      // 发送消息
      client.emit('message', 'Hello from client!');
      
      // 2秒后断开连接
      setTimeout(() => {
        console.log('🔌 客户端: 断开连接...');
        client.disconnect();
      }, 2000);
    });
    
    client.on('welcome', (data) => {
      console.log('📨 客户端: 收到欢迎消息', data);
    });
    
    client.on('reply', (data) => {
      console.log('📨 客户端: 收到回复', data);
    });
    
    client.on('connect_error', (error) => {
      console.error('❌ 客户端: 连接错误', error);
      process.exit(1);
    });
    
    client.on('disconnect', () => {
      console.log('📡 客户端: 已断开连接');
      
      // 关闭服务器
      server.close(() => {
        console.log('🔌 服务器已关闭');
        process.exit(0);
      });
    });
  }, 1000);
});
