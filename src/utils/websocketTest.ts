// WebSocket连接测试工具
// 用于测试WebSocket连接和AceBase客户端连接

console.log('🚀 正在执行WebSocket测试脚本...');

import { AceBaseClient } from 'acebase-client';

console.log('📦 已导入AceBaseClient模块');


// 测试结果类型
interface TestResult {
  name: string;
  success: boolean;
  message: string;
  duration?: number;
  error?: any;
}

// 测试配置
interface TestConfig {
  host: string;
  port: number;
  dbname: string;
  protocol: string;
  timeout: number;
}

// 默认测试配置 - 使用HTTP协议和HTTP长轮询
const DEFAULT_TEST_CONFIG: TestConfig = {
  host: 'localhost',
  port: 3031,
  dbname: 'sop_db',
  protocol: 'http', // 使用HTTP协议
  timeout: 30000
};

/**
 * WebSocket连接测试类
 */
export class WebSocketTest {
  private config: TestConfig;
  private results: TestResult[] = [];

  constructor(config: Partial<TestConfig> = {}) {
    this.config = { ...DEFAULT_TEST_CONFIG, ...config };
  }

  /**
   * 运行所有测试
   */
  async runAllTests(): Promise<TestResult[]> {
    console.log('🚀 开始运行HTTP长轮询连接测试...');
    console.log('📋 测试配置:', this.config);
    
    // 清空之前的测试结果
    this.results = [];
    
    // 只运行AceBase客户端连接测试，跳过基本WebSocket连接测试
    await this.testAceBaseClientConnection();
    
    // 输出测试总结
    this.printTestSummary();
    
    return this.results;
  }

  /**
   * 基本WebSocket连接测试
   */
  private async testBasicWebSocketConnection(): Promise<void> {
    const testName = '基本WebSocket连接测试';
    console.log(`\n🔍 开始测试: ${testName}`);
    
    return new Promise<void>((resolve) => {
      const startTime = Date.now();
      let timeoutId: NodeJS.Timeout;
      
      try {
        // 创建WebSocket连接
        const wsUrl = `${this.config.protocol}://${this.config.host}:${this.config.port}`;
        console.log(`   - WebSocket URL: ${wsUrl}`);
        
        const ws = new WebSocket(wsUrl);
        
        // 连接成功事件
        ws.onopen = () => {
          clearTimeout(timeoutId);
          const duration = Date.now() - startTime;
          const result: TestResult = {
            name: testName,
            success: true,
            message: `连接成功，耗时 ${duration}ms`,
            duration
          };
          
          console.log(`✅ ${result.message}`);
          this.results.push(result);
          
          // 关闭连接
          ws.close();
          resolve();
        };
        
        // 连接错误事件
        ws.onerror = (error) => {
          clearTimeout(timeoutId);
          const duration = Date.now() - startTime;
          const result: TestResult = {
            name: testName,
            success: false,
            message: `连接失败，耗时 ${duration}ms`,
            duration,
            error: error
          };
          
          console.error(`❌ ${result.message}`);
          console.error('   - 错误详情:', error);
          this.results.push(result);
          
          resolve();
        };
        
        // 连接关闭事件
        ws.onclose = (event) => {
          clearTimeout(timeoutId);
          console.log(`🔌 WebSocket连接已关闭，代码: ${event.code}，原因: ${event.reason}`);
        };
        
        // 设置超时
        timeoutId = setTimeout(() => {
          const duration = Date.now() - startTime;
          const result: TestResult = {
            name: testName,
            success: false,
            message: `连接超时，耗时 ${duration}ms`,
            duration
          };
          
          console.error(`⏰ ${result.message}`);
          this.results.push(result);
          
          // 关闭连接
          ws.close();
          resolve();
        }, this.config.timeout);
        
      } catch (error) {
        const duration = Date.now() - startTime;
        const result: TestResult = {
          name: testName,
          success: false,
          message: `测试失败，耗时 ${duration}ms`,
          duration,
          error: error
        };
        
        console.error(`💥 ${result.message}`);
        console.error('   - 错误详情:', error);
        this.results.push(result);
        
        resolve();
      }
    });
  }

  /**
   * AceBase客户端连接测试
   */
  private async testAceBaseClientConnection(): Promise<void> {
    const testName = 'AceBase客户端连接测试';
    console.log(`\n🔍 开始测试: ${testName}`);
    
    return new Promise<void>((resolve) => {
      const startTime = Date.now();
      let timeoutId: NodeJS.Timeout;
      
      try {
        // 创建AceBase客户端实例，使用HTTP长轮询
        // 创建AceBase客户端实例，简化配置，使用基本配置
        const client = new AceBaseClient({
          host: this.config.host,
          port: this.config.port,
          dbname: this.config.dbname,
          protocol: this.config.protocol,
          autoConnect: true,
          logLevel: 'debug',
          offlineMode: true,
          timeout: this.config.timeout,
          // 简化配置，只保留必要的参数
          sync: null,
          retry: null
        });
        
        // 尝试手动设置传输方式
        if ((client as any).io) {
          console.log('🔧 手动设置传输方式为polling');
          (client as any).io.transports = ['polling'];
        }
        
        console.log('🔧 客户端初始化完成，等待连接...');
        
        console.log('⚙️ 客户端配置:');
        console.log('   - 传输方式:', ['polling']); // 只使用HTTP长轮询
        console.log('   - 协议:', this.config.protocol);
        console.log('   - 超时时间:', this.config.timeout);
        
        // 连接成功事件
        client.on('connect', () => {
          clearTimeout(timeoutId);
          const duration = Date.now() - startTime;
          const result: TestResult = {
            name: testName,
            success: true,
            message: `连接成功，耗时 ${duration}ms`,
            duration
          };
          
          console.log(`✅ ${result.message}`);
          this.results.push(result);
          
          // 断开连接
          client.disconnect();
          resolve();
        });
        
        // 连接错误事件
        client.on('connect_error', (error) => {
          clearTimeout(timeoutId);
          const duration = Date.now() - startTime;
          const result: TestResult = {
            name: testName,
            success: false,
            message: `连接失败，耗时 ${duration}ms`,
            duration,
            error: error
          };
          
          console.error(`❌ ${result.message}`);
          console.error('   - 错误详情:', error);
          this.results.push(result);
          
          // 断开连接
          client.disconnect();
          resolve();
        });
        
        // 断开连接事件
        client.on('disconnect', (reason) => {
          console.log(`🔌 AceBase客户端连接已断开，原因: ${reason}`);
        });
        
        // 设置超时
        timeoutId = setTimeout(() => {
          const duration = Date.now() - startTime;
          const result: TestResult = {
            name: testName,
            success: false,
            message: `连接超时，耗时 ${duration}ms`,
            duration
          };
          
          console.error(`⏰ ${result.message}`);
          this.results.push(result);
          
          // 断开连接
          client.disconnect();
          resolve();
        }, this.config.timeout);
        
      } catch (error) {
        const duration = Date.now() - startTime;
        const result: TestResult = {
          name: testName,
          success: false,
          message: `测试失败，耗时 ${duration}ms`,
          duration,
          error: error
        };
        
        console.error(`💥 ${result.message}`);
        console.error('   - 错误详情:', error);
        this.results.push(result);
        
        resolve();
      }
    });
  }

  /**
   * 打印测试总结
   */
  private printTestSummary(): void {
    console.log('\n📋 测试总结:');
    console.log(`   - 测试总数: ${this.results.length}`);
    console.log(`   - 成功数: ${this.results.filter(r => r.success).length}`);
    console.log(`   - 失败数: ${this.results.filter(r => !r.success).length}`);
    
    this.results.forEach((result, index) => {
      const status = result.success ? '✅' : '❌';
      console.log(`\n   ${index + 1}. ${status} ${result.name}`);
      console.log(`      - 结果: ${result.success ? '成功' : '失败'}`);
      console.log(`      - 消息: ${result.message}`);
      if (result.duration) {
        console.log(`      - 耗时: ${result.duration}ms`);
      }
      if (result.error) {
        console.log(`      - 错误: ${result.error.message || '未知错误'}`);
      }
    });
    
    // 生成CSV格式的测试报告
    console.log('\n📄 CSV格式测试报告:');
    console.log('测试名称,结果,消息,耗时,错误');
    this.results.forEach(result => {
      const errorMsg = result.error?.message || '';
      console.log(`${result.name},${result.success},${result.message},${result.duration || ''},${errorMsg}`);
    });
  }

  /**
   * 运行单个测试
   */
  async runSingleTest(testName: string): Promise<TestResult | undefined> {
    if (testName === 'basic') {
      await this.testBasicWebSocketConnection();
      return this.results[this.results.length - 1];
    } else if (testName === 'acebase') {
      await this.testAceBaseClientConnection();
      return this.results[this.results.length - 1];
    }
    return undefined;
  }
}

// 直接执行测试
const test = new WebSocketTest();
test.runAllTests().then(results => {
  // 退出进程，成功返回0，失败返回1
  const allSuccess = results.every(r => r.success);
  process.exit(allSuccess ? 0 : 1);
});
