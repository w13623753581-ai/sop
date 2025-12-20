// 详细WebSocket连接测试脚本
// 测试WebSocket连接的各个阶段，增加详细的日志

console.log('🚀 详细WebSocket连接测试脚本启动...');

import http from 'http';
import { WebSocket } from 'ws';

const TEST_CONFIG = {
  host: 'localhost',
  port: 3031,
  wsUrl: 'ws://localhost:3031',
  httpUrl: 'http://localhost:3031',
  testTimeout: 30000 // 30秒超时
};

console.log('📋 测试配置:');
console.log(`   - 主机: ${TEST_CONFIG.host}`);
console.log(`   - 端口: ${TEST_CONFIG.port}`);
console.log(`   - WebSocket URL: ${TEST_CONFIG.wsUrl}`);
console.log(`   - HTTP URL: ${TEST_CONFIG.httpUrl}`);
console.log(`   - 测试超时: ${TEST_CONFIG.testTimeout}ms`);

// 测试结果
const testResults: {
  name: string;
  success: boolean;
  message: string;
  duration?: number;
  error?: any;
}[] = [];

/**
 * 测试HTTP连接
 */
async function testHttpConnection(): Promise<boolean> {
  return new Promise((resolve) => {
    console.log('\n🔍 开始测试: HTTP连接');
    const startTime = Date.now();
    
    const req = http.get(`${TEST_CONFIG.httpUrl}/`, (res) => {
      const duration = Date.now() - startTime;
      console.log(`✅ HTTP连接成功，状态码: ${res.statusCode}`);
      console.log(`   - 响应头:`, res.headers);
      console.log(`   - 耗时: ${duration}ms`);
      
      testResults.push({
        name: 'HTTP连接',
        success: true,
        message: `HTTP连接成功，状态码: ${res.statusCode}`,
        duration
      });
      
      res.on('data', (chunk) => {
        console.log(`   - 响应数据: ${chunk.toString().substring(0, 100)}...`);
      });
      
      res.on('end', () => {
        resolve(true);
      });
    });
    
    req.on('error', (error) => {
      const duration = Date.now() - startTime;
      console.error(`❌ HTTP连接失败: ${error.message}`);
      console.error(`   - 耗时: ${duration}ms`);
      
      testResults.push({
        name: 'HTTP连接',
        success: false,
        message: `HTTP连接失败: ${error.message}`,
        duration,
        error
      });
      
      resolve(false);
    });
    
    req.setTimeout(TEST_CONFIG.testTimeout, () => {
      const duration = Date.now() - startTime;
      console.error(`❌ HTTP连接超时`);
      console.error(`   - 耗时: ${duration}ms`);
      
      testResults.push({
        name: 'HTTP连接',
        success: false,
        message: `HTTP连接超时`,
        duration
      });
      
      req.abort();
      resolve(false);
    });
  });
}

/**
 * 测试WebSocket连接
 */
async function testWebSocketConnection(): Promise<boolean> {
  return new Promise((resolve) => {
    console.log('\n🔍 开始测试: WebSocket连接');
    const startTime = Date.now();
    
    console.log(`   - 创建WebSocket实例: ${TEST_CONFIG.wsUrl}`);
    const ws = new WebSocket(TEST_CONFIG.wsUrl);
    
    // 连接打开事件
    ws.onopen = () => {
      const duration = Date.now() - startTime;
      console.log(`✅ WebSocket连接已打开`);
      console.log(`   - 耗时: ${duration}ms`);
      
      testResults.push({
        name: 'WebSocket连接',
        success: true,
        message: 'WebSocket连接已打开',
        duration
      });
      
      // 发送测试消息
      console.log('   - 发送测试消息: Hello from test client');
      ws.send('Hello from test client');
      
      // 5秒后关闭连接
      setTimeout(() => {
        console.log('   - 关闭WebSocket连接');
        ws.close();
      }, 5000);
    };
    
    // 收到消息事件
    ws.onmessage = (event) => {
      console.log(`📨 收到WebSocket消息: ${event.data}`);
    };
    
    // 连接错误事件
    ws.onerror = (error) => {
      const duration = Date.now() - startTime;
      console.error(`❌ WebSocket连接错误`);
      console.error(`   - 错误:`, error);
      console.error(`   - 耗时: ${duration}ms`);
      
      testResults.push({
        name: 'WebSocket连接',
        success: false,
        message: `WebSocket连接错误: ${error.message || 'Unknown error'}`,
        duration,
        error
      });
      
      ws.close();
    };
    
    // 连接关闭事件
    ws.onclose = (event) => {
      const duration = Date.now() - startTime;
      console.log(`📡 WebSocket连接已关闭`);
      console.log(`   - 关闭代码: ${event.code}`);
      console.log(`   - 关闭原因: ${event.reason}`);
      console.log(`   - 清洁关闭: ${event.wasClean}`);
      console.log(`   - 总耗时: ${duration}ms`);
      
      resolve(event.wasClean);
    };
    
    // 设置超时
    setTimeout(() => {
      const duration = Date.now() - startTime;
      console.error(`❌ WebSocket连接超时`);
      console.error(`   - 耗时: ${duration}ms`);
      
      testResults.push({
        name: 'WebSocket连接',
        success: false,
        message: `WebSocket连接超时`,
        duration
      });
      
      ws.close();
      resolve(false);
    }, TEST_CONFIG.testTimeout);
  });
}

/**
 * 测试HTTP请求到WebSocket路径
 */
async function testWebSocketPath(): Promise<boolean> {
  return new Promise((resolve) => {
    console.log('\n🔍 开始测试: HTTP请求到WebSocket路径');
    const startTime = Date.now();
    
    // 测试不同的WebSocket路径
    const paths = ['/', '/socket.io', '/ws', '/acebase'];
    
    let completedTests = 0;
    let successfulTests = 0;
    
    paths.forEach((path) => {
      const url = `${TEST_CONFIG.httpUrl}${path}`;
      console.log(`   - 测试路径: ${url}`);
      
      const req = http.get(url, (res) => {
        const duration = Date.now() - startTime;
        console.log(`   ✅ ${path}: ${res.statusCode} ${res.statusMessage}`);
        console.log(`      - 响应头:`, res.headers);
        
        if (res.statusCode === 101) {
          successfulTests++;
        }
        
        completedTests++;
        if (completedTests === paths.length) {
          resolve(successfulTests > 0);
        }
      });
      
      req.on('error', (error) => {
        console.error(`   ❌ ${path}: ${error.message}`);
        completedTests++;
        if (completedTests === paths.length) {
          resolve(successfulTests > 0);
        }
      });
      
      req.setTimeout(5000, () => {
        console.error(`   ⏱️ ${path}: 超时`);
        req.abort();
        completedTests++;
        if (completedTests === paths.length) {
          resolve(successfulTests > 0);
        }
      });
    });
  });
}

/**
 * 运行所有测试
 */
async function runAllTests() {
  console.log('\n🚀 开始运行所有测试...');
  
  // 测试1: HTTP连接
  await testHttpConnection();
  
  // 测试2: HTTP请求到WebSocket路径
  await testWebSocketPath();
  
  // 测试3: WebSocket连接
  await testWebSocketConnection();
  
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
    console.log('   1. 检查服务器配置，确保WebSocket服务器已正确启用');
    console.log('   2. 检查环境和网络配置，确保WebSocket连接没有被限制');
    console.log('   3. 检查AceBaseClient的文档，确认正确的连接参数');
    console.log('   4. 考虑使用其他方式实现实时通信');
    process.exit(1);
  }
}

// 运行测试
runAllTests().catch((error) => {
  console.error('💥 测试过程中发生错误:', error);
  process.exit(1);
});
