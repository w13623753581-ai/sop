// 简单WebSocket连接测试
// 直接使用WebSocket API测试连接，绕过AceBase客户端库

console.log('🚀 简单WebSocket连接测试启动...');

const TEST_URL = 'ws://localhost:3031';
const TEST_TIMEOUT = 5000; // 5秒超时

console.log(`🔍 测试URL: ${TEST_URL}`);
console.log(`⏱️  超时时间: ${TEST_TIMEOUT}ms`);

// 创建WebSocket连接
const ws = new WebSocket(TEST_URL);

// 连接成功事件
ws.onopen = () => {
  console.log('✅ WebSocket连接成功!');
  
  // 发送一个简单的消息
  console.log('📩 发送测试消息...');
  ws.send('Hello from test client');
  
  // 500ms后关闭连接
  setTimeout(() => {
    console.log('🔌 关闭连接...');
    ws.close();
  }, 500);
};

// 收到消息事件
ws.onmessage = (event) => {
  console.log('📨 收到消息:', event.data);
};

// 连接错误事件
ws.onerror = (error) => {
  console.error('❌ WebSocket连接错误:', error);
  console.error('📋 错误类型:', typeof error);
  if (error instanceof Error) {
    console.error('💬 错误消息:', error.message);
    console.error('📚 错误堆栈:', error.stack);
  }
};

// 连接关闭事件
ws.onclose = (event) => {
  console.log('🔌 WebSocket连接已关闭');
  console.log('📋 关闭详情:');
  console.log(`   - 代码: ${event.code}`);
  console.log(`   - 原因: ${event.reason}`);
  console.log(`   - 清洁关闭: ${event.wasClean}`);
  
  // 代码1000表示正常关闭
  if (event.code === 1000) {
    console.log('🎉 测试成功! WebSocket连接正常工作。');
    process.exit(0);
  } else {
    console.error('❌ 测试失败! WebSocket连接异常关闭。');
    process.exit(1);
  }
};

// 设置全局超时
setTimeout(() => {
  console.error(`⏱️  测试超时! (${TEST_TIMEOUT}ms)`);
  ws.close();
  process.exit(1);
}, TEST_TIMEOUT);
