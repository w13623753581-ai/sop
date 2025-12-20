// AceBase客户端连接测试脚本
// 测试修改后的客户端代码，验证WebSocket和HTTP长轮询连接

console.log('🚀 AceBase客户端连接测试脚本启动...');

import { AceBaseClient } from 'acebase-client';

// 测试配置
const TEST_CONFIG = {
  host: 'localhost',
  port: 3031,
  dbname: 'sop_db',
  protocol: 'http',
  testTimeout: 30000 // 30秒超时
};

console.log('📋 测试配置:');
console.log(`   - 主机: ${TEST_CONFIG.host}`);
console.log(`   - 端口: ${TEST_CONFIG.port}`);
console.log(`   - 数据库名: ${TEST_CONFIG.dbname}`);
console.log(`   - 协议: ${TEST_CONFIG.protocol}`);
console.log(`   - 测试超时: ${TEST_CONFIG.testTimeout}ms`);
console.log(`   - WebSocket URL: ws://${TEST_CONFIG.host}:${TEST_CONFIG.port}`);
console.log(`   - HTTP URL: http://${TEST_CONFIG.host}:${TEST_CONFIG.port}`);

// 测试结果
const testResults: {
  name: string;
  success: boolean;
  message: string;
  duration?: number;
  error?: any;
}[] = [];

/**
 * 测试单个配置
 */
async function testClient(config: any, testName: string): Promise<boolean> {
  return new Promise((resolve) => {
    console.log(`\n🔍 开始测试: ${testName}`);
    console.log(`   - 配置:`, config);
    
    const startTime = Date.now();
    let timeoutId: NodeJS.Timeout;
    let testSuccess = false;
    let testMessage = '';
    let testError: any;
    
    try {
      // 创建客户端实例
      const client = new AceBaseClient({
        ...TEST_CONFIG,
        ...config
      });
      
      // 连接成功事件
      client.on('connect', () => {
        clearTimeout(timeoutId);
        const duration = Date.now() - startTime;
        testSuccess = true;
        testMessage = `连接成功，耗时 ${duration}ms`;
        console.log(`✅ ${testMessage}`);
        client.disconnect();
        
        // 记录测试结果
        testResults.push({
          name: testName,
          success: testSuccess,
          message: testMessage,
          duration
        });
        
        resolve(true);
      });
      
      // 连接错误事件
      client.on('connect_error', (error) => {
        clearTimeout(timeoutId);
        const duration = Date.now() - startTime;
        testSuccess = false;
        testMessage = `连接失败，耗时 ${duration}ms`;
        testError = error;
        console.error(`❌ ${testMessage}`);
        console.error('   - 错误详情:', error);
        client.disconnect();
        
        // 记录测试结果
        testResults.push({
          name: testName,
          success: testSuccess,
          message: testMessage,
          duration,
          error
        });
        
        resolve(false);
      });
      
      // 连接断开事件
      client.on('disconnect', (reason) => {
        console.log(`📡 连接已断开，原因: ${reason}`);
      });
      
      // 设置测试超时
      timeoutId = setTimeout(() => {
        const duration = Date.now() - startTime;
        testSuccess = false;
        testMessage = `测试超时，耗时 ${duration}ms`;
        console.error(`❌ ${testMessage}`);
        client.disconnect();
        
        // 记录测试结果
        testResults.push({
          name: testName,
          success: testSuccess,
          message: testMessage,
          duration
        });
        
        resolve(false);
      }, TEST_CONFIG.testTimeout);
      
    } catch (error) {
      clearTimeout(timeoutId);
      const duration = Date.now() - startTime;
      testSuccess = false;
      testMessage = `测试失败，耗时 ${duration}ms`;
      testError = error;
      console.error(`❌ ${testMessage}`);
      console.error('   - 错误详情:', error);
      
      // 记录测试结果
      testResults.push({
        name: testName,
        success: testSuccess,
        message: testMessage,
        duration,
        error
      });
      
      resolve(false);
    }
  });
}

/**
 * 运行所有测试
 */
async function runAllTests() {
  console.log('\n🚀 开始运行所有测试...');
  
  // 测试1: 只使用WebSocket
  await testClient({
    transports: ['websocket'],
    logLevel: 'debug'
  }, '只使用WebSocket连接');
  
  // 测试2: 只使用HTTP长轮询
  await testClient({
    transports: ['polling'],
    logLevel: 'debug'
  }, '只使用HTTP长轮询连接');
  
  // 测试3: 同时使用WebSocket和HTTP长轮询
  await testClient({
    transports: ['websocket', 'polling'],
    logLevel: 'debug'
  }, '同时使用WebSocket和HTTP长轮询连接');
  
  // 测试4: 增加超时设置
  await testClient({
    transports: ['websocket', 'polling'],
    timeout: 30000,
    logLevel: 'debug'
  }, '增加超时设置');
  
  // 测试5: 简化配置
  await testClient({
    transports: ['websocket', 'polling'],
    sync: null,
    retry: null,
    offlineMode: false,
    logLevel: 'debug'
  }, '简化配置');
  
  // 打印测试结果
  console.log('\n📊 测试结果总结:');
  console.log('====================================================');
  
  let totalTests = 0;
  let successfulTests = 0;
  
  testResults.forEach((result, index) => {
    totalTests++;
    if (result.success) {
      successfulTests++;
    }
    
    const status = result.success ? '✅' : '❌';
    const duration = result.duration ? ` (${result.duration}ms)` : '';
    console.log(`${index + 1}. ${status} ${result.name}: ${result.message}${duration}`);
    
    if (result.error) {
      console.log(`   - 错误详情: ${result.error.message}`);
      if (result.error.stack) {
        console.log(`   - 错误堆栈: ${result.error.stack.split('\n')[1].trim()}`);
      }
    }
  });
  
  console.log('====================================================');
  console.log(`📋 测试统计: ${successfulTests}/${totalTests} 测试通过`);
  
  if (successfulTests === totalTests) {
    console.log('🎉 所有测试通过! WebSocket连接问题已解决。');
    process.exit(0);
  } else {
    console.log('❌ 部分测试失败，需要进一步调试。');
    console.log('📝 建议:');
    console.log('   1. 检查服务器配置');
    console.log('   2. 检查网络环境');
    console.log('   3. 检查防火墙设置');
    console.log('   4. 检查代理配置');
    console.log('   5. 查看服务器日志');
    process.exit(1);
  }
}

// 运行测试
runAllTests().catch((error) => {
  console.error('💥 测试过程中发生错误:', error);
  process.exit(1);
});
