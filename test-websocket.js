// 简单的WebSocket测试脚本
import WebSocket from 'ws';

console.log('🔄 正在测试WebSocket连接到 ws://localhost:3031...');

const ws = new WebSocket('ws://localhost:3031');

ws.on('open', () => {
  console.log('✅ WebSocket连接成功！');
  console.log('📋 发送测试消息...');
  
  // 发送一个简单的Ping消息
  ws.send(JSON.stringify({ type: 'ping', data: 'test' }));
});

ws.on('message', (data) => {
  console.log('📩 收到消息:', data.toString());
  
  // 5秒后关闭连接
  setTimeout(() => {
    console.log('🔌 关闭WebSocket连接');
    ws.close();
  }, 5000);
});

ws.on('error', (error) => {
  console.error('❌ WebSocket连接错误:', error.message);
  console.error('📋 错误详情:', error);
});

ws.on('close', (code, reason) => {
  console.log(`🔚 WebSocket连接已关闭，代码: ${code}，原因: ${reason}`);
});

// 10秒后如果连接仍未成功，超时
setTimeout(() => {
  if (ws.readyState !== WebSocket.OPEN) {
    console.error('⏰ WebSocket连接超时！');
    ws.close();
  }
}, 10000);