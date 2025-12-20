// 直接使用socket.io-client测试WebSocket连接
console.log('🚀 直接使用socket.io-client测试WebSocket连接...');

// 动态导入socket.io-client
const runTest = async () => {
  try {
    const { io } = await import('socket.io-client');
    
    const TEST_CONFIG = {
      url: 'http://localhost:3031',
      options: {
        transports: ['websocket', 'polling'],
        timeout: 10000
      }
    };
    
    console.log('📋 测试配置:');
    console.log(`   - URL: ${TEST_CONFIG.url}`);
    console.log(`   - 选项:`, TEST_CONFIG.options);
    
    console.log('\n🔍 开始测试socket.io-client连接...');
    
    const socket = io(TEST_CONFIG.url, TEST_CONFIG.options);
    
    // 连接成功事件
    socket.on('connect', () => {
      console.log('🎉 socket.io-client连接成功！');
      console.log(`   - Socket ID: ${socket.id}`);
      console.log(`   - 连接状态: 已连接`);
      console.log(`   - 传输方式: ${socket.io.engine.transport.name}`);
      
      // 发送测试消息
      socket.emit('ping');
      
      // 2秒后关闭连接
      setTimeout(() => {
        console.log('   - 关闭连接');
        socket.disconnect();
        console.log('✅ 测试成功！socket.io-client正常工作');
        process.exit(0);
      }, 2000);
    });
    
    // 收到消息事件
    socket.on('message', (data: any) => {
      console.log(`📨 收到消息:`, data);
    });
    
    // 收到ping响应
    socket.on('pong', (data: any) => {
      console.log(`📨 收到pong响应:`, data);
    });
    
    // 连接错误事件
    socket.on('connect_error', (error: any) => {
      console.error('❌ 连接错误:');
      console.error('   - 错误消息:', error.message);
      console.error('   - 错误类型:', error.type);
      console.error('   - 传输方式:', socket.io.engine.transport?.name);
      socket.disconnect();
      process.exit(1);
    });
    
    // 连接超时事件
    socket.on('connect_timeout', () => {
      console.error('⏱️ 连接超时');
      socket.disconnect();
      process.exit(1);
    });
    
    // 断开连接事件
    socket.on('disconnect', (reason: any) => {
      console.log('🔌 断开连接:', reason);
    });
    
    // 设置全局超时
    setTimeout(() => {
      console.error('⏱️ 测试超时');
      socket.disconnect();
      process.exit(1);
    }, 20000);
    
  } catch (error) {
    console.error('💥 测试过程中发生错误:', error);
    process.exit(1);
  }
};

runTest();
