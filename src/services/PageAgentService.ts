import { PageAgent } from 'page-agent';

// 扩展Window接口以包含PageAgent实例
declare global {
  interface Window {
    pageAgent?: PageAgent;
  }
}

interface PageAgentConfig {
  baseURL: string;
  apiKey: string;
  language: 'zh-CN' | 'en-US';
}

class PageAgentService {
  private static instance: PageAgentService;
  private pageAgent: PageAgent | null = null;
  private isInitialized: boolean = false;

  private constructor() {}

  // 单例模式获取实例
  public static getInstance(): PageAgentService {
    if (!PageAgentService.instance) {
      PageAgentService.instance = new PageAgentService();
    }
    return PageAgentService.instance;
  }

  /**
   * 初始化PageAgent
   */
  public async initialize(): Promise<boolean> {
    try {
      // 从环境变量获取配置，或使用默认值
      const config: PageAgentConfig = {
        baseURL: import.meta.env.VITE_PAGE_AGENT_BASE_URL || 'https://hwcxiuzfylggtcktqgij.supabase.co/functions/v1/llm-testing-proxy',
        apiKey: import.meta.env.VITE_PAGE_AGENT_API_KEY || 'PAGE-AGENT-FREE-TESTING-RANDOM',
        language: 'en-US',
      };

      // 创建PageAgent实例
      this.pageAgent = new PageAgent({
        baseURL: config.baseURL,
        apiKey: config.apiKey,
        language: config.language,
      });

      // 保存到window对象，便于调试
      window.pageAgent = this.pageAgent;

      this.isInitialized = true;
      
      // 记录初始化日志
      if (window.logAIDebug) {
        window.logAIDebug('request', config, 'PageAgent', 'initialize');
        window.logAIDebug('response', { success: true }, 'PageAgent', 'initialize', 200);
      }

      return true;
    } catch (error) {
      console.error('PageAgent初始化失败:', error);
      
      // 记录错误日志
      if (window.logAIDebug) {
        window.logAIDebug('error', { error: error instanceof Error ? error.message : String(error) }, 'PageAgent', 'initialize');
      }

      return false;
    }
  }

  /**
   * 执行自然语言命令
   * @param command 自然语言命令
   */
  public async execute(command: string): Promise<{ success: boolean; result?: any; error?: string }> {
    try {
      if (!this.isInitialized || !this.pageAgent) {
        await this.initialize();
      }

      if (!this.pageAgent) {
        throw new Error('PageAgent未初始化成功');
      }

      // 记录请求日志
      if (window.logAIDebug) {
        window.logAIDebug('request', { command }, 'PageAgent', 'execute');
      }

      // 执行命令
      const result = await this.pageAgent.execute(command);

      // 记录响应日志
      if (window.logAIDebug) {
        window.logAIDebug('response', { result }, 'PageAgent', 'execute', 200);
      }

      return { success: true, result };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('PageAgent执行命令失败:', errorMessage);
      
      // 记录错误日志
      if (window.logAIDebug) {
        window.logAIDebug('error', { error: errorMessage }, 'PageAgent', 'execute');
      }

      return { success: false, error: errorMessage };
    }
  }

  /**
   * 销毁PageAgent实例
   */
  public destroy(): void {
    try {
      if (this.pageAgent) {
        // 这里可以添加PageAgent的销毁逻辑，如果有的话
        this.pageAgent = null;
        delete window.pageAgent;
        this.isInitialized = false;
      }
    } catch (error) {
      console.error('销毁PageAgent失败:', error);
    }
  }

  /**
   * 检查PageAgent是否已初始化
   */
  public isReady(): boolean {
    return this.isInitialized && this.pageAgent !== null;
  }

  /**
   * 获取PageAgent实例
   */
  public getPageAgent(): PageAgent | null {
    return this.pageAgent;
  }
}

// 导出服务实例
export const pageAgentService = PageAgentService.getInstance();
