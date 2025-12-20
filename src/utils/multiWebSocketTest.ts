// 多配置WebSocket连接测试
// 测试不同的WebSocket连接配置，找出最佳连接方式

console.log('🚀 多配置WebSocket连接测试启动...');

const baseUrl = 'localhost';
const basePort = 3031;

// 测试配置列表
const testConfigs = [
  // 基本配置
  { name: '基本配置', path: '', protocol: 'ws' },
  
  // 不同路径测试
  { name: 'Socket.IO路径', path: '/socket.io/', protocol: 'ws' },
  { name: 'WS路径', path: '/ws/', protocol: 'ws' },
  { name: 'WebSocket路径', path: '/websocket/', protocol: 'ws' },
  
  // 不同协议测试
  { name: 'HTTPS协议', path: '', protocol: 'wss' },
  
  // IP地址测试
  { name: 'IP地址', path: '', protocol: 'ws', host: '127.0.0.1' },
];

// 测试超时时间
const TEST_TIMEOUT = 3000;

/**
 * 测试单个WebSocket连接配置
 */
async function testWebSocketConfig(config: { name: string; path: string; protocol: string; host?: string }): Promise<{
  success: boolean;
  config: typeof config;
  error?: string;
  duration?: number;
}> {
  const host = config.host || baseUrl;
  const url = `${config.protocol}://${host}:${basePort}${config.path}`;
  
  console.log(`\n🔍 测试配置: ${config.name}`);
  console.log(`   - URL: ${url}`);
  
  return new Promise((resolve) => {
    const startTime = Date.now();
    let timeoutId: NodeJS.Timeout;
    
    try {
      const ws = new WebSocket(url);
      
      ws.onopen = () => {
        clearTimeout(timeoutId);
        const duration = Date.now() - startTime;
        console.log(`✅ ${config.name} - 连接成功! 耗时: ${duration}ms`);
        ws.close();
        resolve({
          success: true,
          config,
          duration
        });
      };
      
      ws.onerror = (error) => {
        clearTimeout(timeoutId);
        const duration = Date.now() - startTime;
        console.error(`❌ ${config.name} - 连接错误! 耗时: ${duration}ms`);
        console.error(`   错误:`, error);
        ws.close();
        resolve({
          success: false,
          config,
          error: error instanceof Error ? error.message : 'Unknown error',
          duration
        });
      };
      
      ws.onclose = (event) => {
        clearTimeout(timeoutId);
        const duration = Date.now() - startTime;
        if (!event.wasClean) {
          console.error(`🔌 ${config.name} - 连接已关闭 (异常) 耗时: ${duration}ms, 代码: ${event.code}, 原因: ${event.reason}`);
          resolve({
            success: false,
            config,
            error: `Connection closed abnormally: ${event.code} - ${event.reason}`,
            duration
          });
        }
      };
      
      // 设置超时
      timeoutId = setTimeout(() => {
        console.error(`⏱️  ${config.name} - 连接超时! (${TEST_TIMEOUT}ms)`);
        ws.close();
        resolve({
          success: false,
          config,
          error: `Connection timed out after ${TEST_TIMEOUT}ms`,
          duration: TEST_TIMEOUT
        });
      }, TEST_TIMEOUT);
      
    } catch (error) {
      clearTimeout(timeoutId);
      const duration = Date.now() - startTime;
      console.error(`💥 ${config.name} - 初始化错误! 耗时: ${duration}ms`);
      console.error(`   错误:`, error);
      resolve({
        success: false,
        config,
        error: error instanceof Error ? error.message : 'Unknown initialization error',
        duration
      });
    }
  });
}

/**
 * 主函数
 */
async function main() {
  console.log(`📋 测试配置: ${testConfigs.length}个配置`);
  console.log(`⏱️  超时时间: ${TEST_TIMEOUT}ms`);
  console.log(`====================================================`);
  
  const results = [];
  
  for (const config of testConfigs) {
    const result = await testWebSocketConfig(config);
    results.push(result);
  }
  
  // 打印总结
  console.log(`\n📊 测试结果总结:`);
  console.log(`====================================================`);
  
  let successCount = 0;
  results.forEach(result => {
    const status = result.success ? '✅' : '❌';
    const message = result.success 
      ? `${status} ${result.config.name} - 成功 (${result.duration}ms)`
      : `${status} ${result.config.name} - 失败: ${result.error}`;
    console.log(message);
    
    if (result.success) {
      successCount++;
    }
  });
  
  console.log(`====================================================`);
  console.log(`📋 测试完成: ${successCount}/${testConfigs.length}个配置成功`);
  
  // 推荐最佳配置
  const successfulConfigs = results.filter(r => r.success);
  if (successfulConfigs.length > 0) {
    console.log('\n🎉 推荐最佳配置:');
    successfulConfigs.forEach(config => {
      const host = config.config.host || baseUrl;
      const url = `${config.config.protocol}://${host}:${basePort}${config.config.path}`;
      console.log(`   - ${config.config.name}: ${url}`);
    });
  } else {
    console.log('\n⚠️  所有配置测试失败，请检查网络和服务器配置');
  }
  
  console.log('\n👋 测试完成，再见!');
}

// 运行测试
main().catch(error => {
  console.error('💥 测试过程中发生错误:', error);
  process.exit(1);
});
