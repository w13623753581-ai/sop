// HTTP客户端测试脚本

import { httpClientManager } from '../services/httpClient';

console.log('🚀 [httpClientTest.ts] 启动HTTP客户端测试...');

// 监听连接状态变化
httpClientManager.onConnectionChange((connected) => {
  console.log(`🔌 连接状态变化: ${connected ? '已连接' : '未连接'}`);
});

// 测试HTTP客户端功能
const testHttpClient = async () => {
  console.log('📋 开始执行HTTP客户端测试...');
  
  // 获取客户端实例
  const client = httpClientManager.getClient();
  
  try {
    // 测试健康检查API
    console.log('🔄 测试健康检查API...');
    const healthResponse = await client.get('/api/health');
    console.log('✅ 健康检查API测试成功:', healthResponse);
    
    // 测试增量同步API
    console.log('🔄 测试增量同步API...');
    const syncResponse = await client.get('/api/data/incremental-sync', { since: 0 });
    console.log('✅ 增量同步API测试成功:', { 
      keys: Object.keys(syncResponse).length, 
      firstKey: Object.keys(syncResponse)[0] 
    });
    
    console.log('🎉 所有HTTP客户端测试通过!');
  } catch (error: any) {
    console.error('❌ HTTP客户端测试失败:', error.message);
    console.error('🔍 错误详情:', error);
  }
};

// 延迟执行测试，给客户端一些时间初始化
setTimeout(() => {
  testHttpClient();
}, 2000);

// 定时打印连接状态
setInterval(() => {
  const isConnected = httpClientManager.isConnectionActive();
  console.log(`⏱️ 当前连接状态: ${isConnected ? '已连接' : '未连接'}`);
}, 5000);

console.log('📋 HTTP客户端测试脚本已启动，等待测试结果...');