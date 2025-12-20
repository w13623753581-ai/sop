// AceBase WebSocket连接测试脚本
// 专门测试AceBase服务器的WebSocket连接

console.log('🚀 AceBase WebSocket连接测试脚本启动...');

import { WebSocket } from 'ws';
import * as http from 'http';

const TEST_CONFIG = {
  host: 'localhost',
  port: 3031,
  dbname: 'sop_db',
  timeout: 10000
};

console.log('📋 测试配置:');
console.log(`   - 主机: ${TEST_CONFIG.host}`);
console.log(`   - 端口: ${TEST_CONFIG.port}`);
console.log(`   - 数据库名: ${TEST_CONFIG.dbname}`);
console.log(`   - 超时: ${TEST_CONFIG.timeout}ms`);

// 测试不同的WebSocket路径
const wsPaths = [
  '/',
  '/socket.io/',
  '/ws/',
  '/acebase/',
  `/${TEST_CONFIG.dbname}/`
];

/**
 * 测试WebSocket连接
 */
async function testWebSocketConnection(path: string): Promise<boolean> {
  return new Promise((resolve) => {
    const wsUrl = `ws://${TEST_CONFIG.host}:${TEST_CONFIG.port}${path}`;
    console.log(`\n🔍 开始测试路径: ${wsUrl}`);
    
    const startTime = Date.now();
    let testSuccess = false;
    
    try {
      const ws = new WebSocket(wsUrl);
      
      // 连接打开事件
      ws.onopen = () => {
        const duration = Date.now() - startTime;
        testSuccess = true;
        console.log(`✅ WebSocket连接成功! 路径: ${path}, 耗时: ${duration}ms`);
        
        // 发送简单的测试消息
        ws.send('ping');
        
        // 2秒后关闭连接
        setTimeout(() => {
          ws.close();
        }, 2000);
      };
      
      // 收到消息事件
      ws.onmessage = (event) => {
        console.log(`📨 收到消息: ${event.data}`);
      };
      
      // 连接错误事件
      ws.onerror = (error) => {
        const duration = Date.now() - startTime;
        console.error(`❌ WebSocket连接错误, 路径: ${path}, 耗时: ${duration}ms`);
        console.error(`   - 错误:`, error.message);
      };
      
      // 连接关闭事件
      ws.onclose = (event) => {
        const duration = Date.now() - startTime;
        console.log(`📡 WebSocket连接已关闭, 路径: ${path}, 耗时: ${duration}ms`);
        console.log(`   - 关闭代码: ${event.code}`);
        console.log(`   - 关闭原因: ${event.reason}`);
        console.log(`   - 清洁关闭: ${event.wasClean}`);
        
        resolve(testSuccess);
      };
      
      // 设置超时
      setTimeout(() => {
        console.error(`⏱️ WebSocket连接超时, 路径: ${path}`);
        ws.close();
        resolve(false);
      }, TEST_CONFIG.timeout);
      
    } catch (error) {
      console.error(`💥 WebSocket连接异常, 路径: ${path}`);
      console.error(`   - 异常:`, error);
      resolve(false);
    }
  });
}

/**
 * 测试HTTP请求
 */
async function testHttpRequest(path: string): Promise<boolean> {
  return new Promise((resolve) => {
    const url = `http://${TEST_CONFIG.host}:${TEST_CONFIG.port}${path}`;
    console.log(`\n🔍 开始测试HTTP请求: ${url}`);
    
    const startTime = Date.now();
    
    const req = http.get(url, (res) => {
      const duration = Date.now() - startTime;
      console.log(`✅ HTTP请求成功, 路径: ${path}, 状态码: ${res.statusCode}, 耗时: ${duration}ms`);
      console.log(`   - 响应头:`, res.headers);
      
      res.on('data', (chunk) => {
        console.log(`   - 响应数据: ${chunk.toString().substring(0, 100)}...`);
      });
      
      res.on('end', () => {
        resolve(true);
      });
    });
    
    req.on('error', (error: any) => {
      const duration = Date.now() - startTime;
      console.error(`❌ HTTP请求失败, 路径: ${path}, 耗时: ${duration}ms`);
      console.error(`   - 错误:`, error.message);
      resolve(false);
    });
    
    req.setTimeout(TEST_CONFIG.timeout, () => {
      console.error(`⏱️ HTTP请求超时, 路径: ${path}`);
      req.abort();
      resolve(false);
    });
  });
}

/**
 * 运行所有测试
 */
async function runAllTests() {
  console.log('\n🚀 开始运行所有测试...');
  
  let totalTests = 0;
  let successfulTests = 0;
  
  // 测试HTTP请求
  for (const path of wsPaths) {
    totalTests++;
    const success = await testHttpRequest(path);
    if (success) {
      successfulTests++;
    }
  }
  
  // 测试WebSocket连接
  for (const path of wsPaths) {
    totalTests++;
    const success = await testWebSocketConnection(path);
    if (success) {
      successfulTests++;
    }
  }
  
  // 打印测试结果
  console.log('\n📊 测试结果总结:');
  console.log('====================================================');
  console.log(`📋 测试统计: ${successfulTests}/${totalTests} 测试通过`);
  
  if (successfulTests > 0) {
    console.log('🎉 部分测试通过! 请检查成功的测试结果，确认正确的WebSocket路径。');
  } else {
    console.log('❌ 所有测试失败，需要进一步调试。');
    console.log('📝 建议:');
    console.log('   1. 检查AceBase服务器配置，确保WebSocket服务器已正确启用');
    console.log('   2. 检查AceBase服务器日志，确认WebSocket服务器是否成功启动');
    console.log('   3. 确认AceBase服务器的WebSocket端点路径');
    console.log('   4. 检查服务器和客户端版本兼容性');
    console.log('   5. 考虑使用AceBase提供的HTTP API作为替代方案');
  }
  
  process.exit(successfulTests > 0 ? 0 : 1);
}

// 运行测试
runAllTests().catch((error) => {
  console.error('💥 测试过程中发生错误:', error);
  process.exit(1);
});
