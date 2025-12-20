import { ClientLogger } from '../services/clientLogger';

interface TestResult {
  success: boolean;
  message: string;
  statusCode?: number;
  responseData?: any;
  error?: any;
}

interface ConnectionConfig {
  host: string;
  port: number;
  protocol: 'http' | 'https';
}

export class HttpConnectionTester {
  private logger: ClientLogger;
  private config: ConnectionConfig;

  constructor(config: ConnectionConfig) {
    this.logger = new ClientLogger();
    this.config = config;
  }

  /**
   * 测试基本HTTP连接
   */
  async testBasicConnection(): Promise<TestResult> {
    try {
      const url = `${this.config.protocol}://${this.config.host}:${this.config.port}/api/health`;
      this.logger.log('info', `正在测试基本HTTP连接: ${url}`);
      
      const response = await fetch(url, {
        method: 'GET',
        timeout: 5000,
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (response.ok) {
        this.logger.log('info', `HTTP连接测试成功: ${JSON.stringify(data)}`);
        return {
          success: true,
          message: 'HTTP连接测试成功',
          statusCode: response.status,
          responseData: data
        };
      } else {
        this.logger.log('warn', `HTTP连接测试失败，状态码: ${response.status}, 响应: ${JSON.stringify(data)}`);
        return {
          success: false,
          message: `HTTP连接测试失败，状态码: ${response.status}`,
          statusCode: response.status,
          responseData: data
        };
      }
    } catch (error: any) {
      this.logger.log('error', `HTTP连接测试发生错误: ${error.message}`);
      return {
        success: false,
        message: `HTTP连接测试发生错误: ${error.message}`,
        error: error
      };
    }
  }

  /**
   * 测试API端点
   */
  async testApiEndpoint(endpoint: string): Promise<TestResult> {
    try {
      const url = `${this.config.protocol}://${this.config.host}:${this.config.port}${endpoint}`;
      this.logger.log('info', `正在测试API端点: ${url}`);
      
      const response = await fetch(url, {
        method: 'GET',
        timeout: 5000,
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (response.ok) {
        this.logger.log('info', `API端点测试成功: ${endpoint}, 响应: ${JSON.stringify(data)}`);
        return {
          success: true,
          message: `API端点测试成功: ${endpoint}`,
          statusCode: response.status,
          responseData: data
        };
      } else {
        this.logger.log('warn', `API端点测试失败: ${endpoint}, 状态码: ${response.status}, 响应: ${JSON.stringify(data)}`);
        return {
          success: false,
          message: `API端点测试失败: ${endpoint}, 状态码: ${response.status}`,
          statusCode: response.status,
          responseData: data
        };
      }
    } catch (error: any) {
      this.logger.log('error', `API端点测试发生错误: ${endpoint}, 错误: ${error.message}`);
      return {
        success: false,
        message: `API端点测试发生错误: ${endpoint}, 错误: ${error.message}`,
        error: error
      };
    }
  }

  /**
   * 执行完整的连接测试套件
   */
  async runFullTestSuite(): Promise<TestResult[]> {
    this.logger.log('info', '=== 开始执行完整连接测试套件 ===');
    
    const tests = [
      this.testBasicConnection(),
      this.testApiEndpoint('/api/health'),
      this.testApiEndpoint('/api/data/incremental-sync?since=0')
    ];
    
    const results = await Promise.all(tests);
    
    this.logger.log('info', '=== 连接测试套件执行完成 ===');
    return results;
  }
}