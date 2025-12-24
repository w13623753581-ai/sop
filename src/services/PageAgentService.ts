// 动态导入PageAgent，避免在初始化时依赖外部库
// 这样即使PageAgent不可用，系统也能正常运行

// 扩展Window接口以包含PageAgent实例
declare global {
  interface Window {
    pageAgent?: any;
    logAIDebug?: (type: string, data: any, source: string, action: string, status?: number) => void;
  }
}

interface PageAgentConfig {
  baseURL: string;
  apiKey: string;
  language: 'zh-CN' | 'en-US';
}

class PageAgentService {
  private static instance: PageAgentService;
  private pageAgent: any | null = null;
  private isInitialized: boolean = false;
  private isSupported: boolean = true;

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
      // 动态导入PageAgent，避免直接依赖
      let PageAgent: any;
      try {
        const module = await import('page-agent');
        PageAgent = module.PageAgent;
      } catch (error) {
        console.warn('PageAgent库未找到，将使用模拟实现');
        this.isSupported = false;
        this.isInitialized = true;
        return true;
      }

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
      this.isInitialized = true; // 标记为已初始化，即使失败，避免重复初始化
      this.isSupported = false;
      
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
    // 如果PageAgent不支持，返回友好提示
    if (!this.isSupported) {
      const message = 'PageAgent功能暂时不可用，请稍后再试';
      console.warn(message);
      return { success: false, error: message };
    }

    try {
      if (!this.isInitialized || !this.pageAgent) {
        await this.initialize();
      }

      if (!this.pageAgent) {
        const errorMessage = 'PageAgent未初始化成功';
        console.error(errorMessage);
        return { success: false, error: errorMessage };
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
   * 检查PageAgent是否支持
   */
  public isSupported(): boolean {
    return this.isSupported;
  }

  /**
   * 获取PageAgent实例
   */
  public getPageAgent(): any | null {
    return this.pageAgent;
  }

  /**
   * 获取PageAgent状态信息
   */
  public getStatus(): {
    initialized: boolean;
    supported: boolean;
    ready: boolean;
  } {
    return {
      initialized: this.isInitialized,
      supported: this.isSupported,
      ready: this.isReady()
    };
  }
}

// 导出服务实例
export const pageAgentService = PageAgentService.getInstance();
