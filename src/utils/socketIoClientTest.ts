// Socket.IO客户端测试脚本
// 使用正确的Socket.IO连接方式测试AceBase服务器

console.log('🚀 Socket.IO客户端测试脚本启动...');

// 注意：使用动态导入，避免模块加载问题
const runTest = async () => {
  try {
    // 动态导入socket.io-client
    const { io } = await import('socket.io-client');
    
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
    
    // 测试不同的Socket.IO配置
    const testConfigs = [
      {
        name: '默认配置',
        config: {
          url: `http://${TEST_CONFIG.host}:${TEST_CONFIG.port}`,
          options: {
            transports: ['websocket', 'polling'],
            timeout: TEST_CONFIG.timeout
          }
        }
      },
      {
        name: '使用命名空间',
        config: {
          url: `http://${TEST_CONFIG.host}:${TEST_CONFIG.port}/${TEST_CONFIG.dbname}`,
          options: {
            transports: ['websocket', 'polling'],
            timeout: TEST_CONFIG.timeout
          }
        }
      },
      {
        name: '仅WebSocket',
        config: {
          url: `http://${TEST_CONFIG.host}:${TEST_CONFIG.port}`,
          options: {
            transports: ['websocket'],
            timeout: TEST_CONFIG.timeout
          }
        }
      },
      {
        name: '仅HTTP长轮询',
        config: {
          url: `http://${TEST_CONFIG.host}:${TEST_CONFIG.port}`,
          options: {
            transports: ['polling'],
            timeout: TEST_CONFIG.timeout
          }
        }
      }
    ];
    
    /**
     * 测试Socket.IO连接
     */
    async function testSocketIoConnection(config: any, testName: string): Promise<boolean> {
      return new Promise((resolve) => {
        console.log(`\n🔍 开始测试: ${testName}`);
        console.log(`   - URL: ${config.url}`);
        console.log(`   - 选项:`, config.options);
        
        const startTime = Date.now();
        let testSuccess = false;
        let testMessage = '';
        
        try {
          // 创建Socket.IO客户端实例
          const socket = io(config.url, config.options);
          
          // 连接成功事件
          socket.on('connect', () => {
            const duration = Date.now() - startTime;
            testSuccess = true;
            testMessage = `连接成功，耗时 ${duration}ms`;
            console.log(`✅ ${testMessage}`);
            
            // 发送测试消息
            socket.emit('ping');
            
            // 2秒后关闭连接
            setTimeout(() => {
              console.log('   - 关闭连接');
              socket.disconnect();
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
            const duration = Date.now() - startTime;
            testSuccess = false;
            testMessage = `连接失败，耗时 ${duration}ms`;
            console.error(`❌ ${testMessage}`);
            console.error(`   - 错误:`, error);
            socket.disconnect();
            resolve(false);
          });
          
          // 连接超时事件
          socket.on('connect_timeout', () => {
            const duration = Date.now() - startTime;
            testSuccess = false;
            testMessage = `连接超时，耗时 ${duration}ms`;
            console.error(`⏱️ ${testMessage}`);
            socket.disconnect();
            resolve(false);
          });
          
          // 断开连接事件
          socket.on('disconnect', (reason: any) => {
            console.log(`📡 断开连接:`, reason);
            resolve(testSuccess);
          });
          
          // 设置全局超时
          setTimeout(() => {
            console.error(`⏱️ 测试超时`);
            socket.disconnect();
            resolve(false);
          }, TEST_CONFIG.timeout + 1000);
          
        } catch (error) {
          console.error(`💥 测试异常:`, error);
          resolve(false);
        }
      });
    }
    
    /**
     * 运行所有测试
     */
    async function runAllTests() {
      console.log('\n🚀 开始运行所有测试...');
      
      let totalTests = 0;
      let successfulTests = 0;
      
      for (const test of testConfigs) {
        totalTests++;
        const success = await testSocketIoConnection(test.config, test.name);
        if (success) {
          successfulTests++;
        }
      }
      
      // 打印测试结果
      console.log('\n📊 测试结果总结:');
      console.log('====================================================');
      console.log(`📋 测试统计: ${successfulTests}/${totalTests} 测试通过`);
      
      if (successfulTests > 0) {
        console.log('🎉 部分测试通过! 请检查成功的测试结果，确认正确的Socket.IO连接方式。');
      } else {
        console.log('❌ 所有测试失败，需要进一步调试。');
        console.log('📝 建议:');
        console.log('   1. 检查AceBase服务器配置，确保Socket.IO已正确启用');
        console.log('   2. 检查AceBase服务器日志，确认Socket.IO服务器是否成功启动');
        console.log('   3. 确认AceBase客户端的Socket.IO连接参数');
        console.log('   4. 检查防火墙和代理设置，确保Socket.IO连接没有被限制');
      }
      
      process.exit(successfulTests > 0 ? 0 : 1);
    }
    
    // 运行测试
    runAllTests();
    
  } catch (error) {
    console.error('💥 测试过程中发生错误:', error);
    process.exit(1);
  }
};

// 启动测试
runTest();
