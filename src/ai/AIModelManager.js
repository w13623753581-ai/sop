import { EventEmitter } from '../utils/EventEmitter.js';
import { AI_CONFIG } from '../core/UnifiedConfigManager.js';

export class AIModelManager extends EventEmitter {
  constructor() {
    super();
    this.models = new Map();
    this.modelConfigs = new Map();
    this.activeModel = null;
    this.modelCache = new Map();
    this.modelLoadQueue = [];
    this.isProcessingQueue = false;
    this.initialized = false;
    
    // 模型配置 - 优化版
    this.config = {
      defaultModel: AI_CONFIG.defaultModel,
      fallbackModel: AI_CONFIG.defaultModel,
      maxCacheSize: 500, // 增加缓存大小
      modelTimeout: 30000,
      retryAttempts: 3,
      retryDelay: 1000,
      enableCaching: true,
      enableFallback: true,
      enableLoadBalancing: true,
      performanceTracking: true,
      // 新增：资源优化配置
      enableModelAutoScaling: true,
      enableModelLazyLoading: true,
      enableModelPooling: true,
      modelIdleTimeout: 300000, // 5分钟空闲超时
      maxConcurrentModels: 3, // 最大并发模型数
      // 新增：缓存优化配置
      cacheTTL: 3600000, // 缓存1小时
      cacheEvictionPolicy: 'LRU', // 最近最少使用策略
      // 新增：模型选择优化
      modelSelectionStrategy: 'auto', // 自动选择最佳模型
      performanceTarget: 1000 // 目标响应时间（毫秒）
    };
    
    // 支持的模型类型 - 按性能和能力分类
    this.supportedModels = new Set([
      'ollama/llama2', 'ollama/mistral', 'ollama/codellama',
      'ollama/gemma', 'ollama/phi3', 'ollama/qwen2', 'ollama/qwen3:0.6b',
      'openai/GLM-4.1V-9B-Thinking'
    ]);
    
    // 模型性能配置 - 新增
    this.modelPerformance = new Map();
    
    // 性能指标
    this.performanceMetrics = {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      averageResponseTime: 0,
      modelUsageStats: new Map(),
      cacheHitRate: 0,
      loadBalancingStats: new Map(),
      // 新增：资源使用指标
      activeModelCount: 0,
      memoryUsage: 0,
      cpuUsage: 0,
      // 新增：缓存指标
      cacheSize: 0,
      cacheHitCount: 0,
      cacheMissCount: 0
    };
    
    // 模型池管理
    this.modelPool = new Map();
    this.idleTimers = new Map();
    this.modelMemoryUsage = new Map();
    
    // 缓存管理增强
    this.cacheMetadata = new Map();
  }

  /**
   * 生成唯一请求ID
   */
  generateRequestId() {
    return `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 日志记录方法
   * @param message 日志消息
   * @param data 附加数据
   * @param level 日志级别
   */
  log(message, data = null, level = 'info') {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      module: 'AIModelManager',
      message,
      data: data || {},
      pid: typeof process !== 'undefined' ? process.pid : 'browser',
      rid: this.generateRequestId()
    };

    // 根据日志级别输出
    if (level === 'error') {
      console.error(JSON.stringify(logEntry));
    } else if (level === 'warn') {
      console.warn(JSON.stringify(logEntry));
    } else if (level === 'debug') {
      console.debug(JSON.stringify(logEntry));
    } else {
      console.log(JSON.stringify(logEntry));
    }

    // 支持外部日志调试
    if (typeof window !== 'undefined' && window.logAIDebug) {
      window.logAIDebug(level, logEntry);
    }
  }

  /**
   * 错误日志记录方法
   * @param message 错误消息
   * @param error 错误对象
   * @param data 附加数据
   */
  error(message, error = null, data = null) {
    const errorData = {
      error: {
        message: error?.message,
        stack: error?.stack,
        name: error?.name
      },
      ...(data || {})
    };
    this.log(message, errorData, 'error');
  }

  async initialize() {
    try {
      this.log('初始化AI模型管理器...');
      
      // 初始化默认模型配置
      await this.initializeModelConfigs();
      
      // 加载默认模型
      await this.loadModel(this.config.defaultModel);
      
      // 启动模型加载队列处理器
      this.startModelLoadQueue();
      
      // 启动性能监控
      if (this.config.performanceTracking) {
        this.startPerformanceMonitoring();
      }
      
      this.initialized = true;
      this.emit('initialized');
      this.log('AI模型管理器初始化完成');
      
      return true;
    } catch (error) {
      this.error('初始化AI模型管理器失败:', error);
      throw error;
    }
  }

  async initializeModelConfigs() {
    const configs = {
      'ollama/llama2': {
        type: 'ollama',
        name: 'llama2',
        endpoint: `${AI_CONFIG.apiBaseUrl}/api/generate`,
        parameters: {
          temperature: AI_CONFIG.modelTemperature,
          top_p: AI_CONFIG.modelTopP,
          max_tokens: AI_CONFIG.modelMaxTokens,
          stream: false
        },
        capabilities: ['chat', 'completion', 'analysis', 'reasoning'],
        contextWindow: 4096,
        maxConcurrent: 5,
        timeout: 30000
      },
      'ollama/mistral': {
        type: 'ollama',
        name: 'mistral',
        endpoint: `${AI_CONFIG.apiBaseUrl}/api/generate`,
        parameters: {
          temperature: AI_CONFIG.modelTemperature,
          top_p: AI_CONFIG.modelTopP,
          max_tokens: AI_CONFIG.modelMaxTokens,
          stream: false
        },
        capabilities: ['chat', 'completion', 'code', 'analysis'],
        contextWindow: 8192,
        maxConcurrent: 3,
        timeout: 30000
      },
      'ollama/codellama': {
        type: 'ollama',
        name: 'codellama',
        endpoint: `${AI_CONFIG.apiBaseUrl}/api/generate`,
        parameters: {
          temperature: AI_CONFIG.modelTemperature,
          top_p: AI_CONFIG.modelTopP,
          max_tokens: AI_CONFIG.modelMaxTokens,
          stream: false
        },
        capabilities: ['code', 'completion', 'debugging', 'explanation'],
        contextWindow: 16384,
        maxConcurrent: 2,
        timeout: 45000
      },
      'ollama/qwen3:0.6b': {
        type: 'ollama',
        name: 'qwen3:0.6b',
        endpoint: `${AI_CONFIG.apiBaseUrl}/api/generate`,
        parameters: {
          temperature: AI_CONFIG.modelTemperature,
          top_p: AI_CONFIG.modelTopP,
          max_tokens: AI_CONFIG.modelMaxTokens,
          stream: false
        },
        capabilities: ['chat', 'completion', 'analysis', 'reasoning', 'data-analysis'],
        contextWindow: 4096,
        maxConcurrent: 5,
        timeout: 30000
      },
      'openai/GLM-4.1V-9B-Thinking': {
        type: 'openai',
        name: 'THUDM/GLM-4.1V-9B-Thinking',
        endpoint: AI_CONFIG.siliconflowApiUrl,
        apiKey: AI_CONFIG.siliconflowApiKey,
        baseURL: AI_CONFIG.siliconflowApiUrl,
        parameters: {
          temperature: AI_CONFIG.modelTemperature,
          top_p: AI_CONFIG.modelTopP,
          max_tokens: AI_CONFIG.modelMaxTokens,
          presence_penalty: 0.1,
          frequency_penalty: 0.1
        },
        capabilities: ['chat', 'completion', 'analysis', 'reasoning', 'translation', 'code', 'vision'],
        contextWindow: 32768,
        maxConcurrent: 10,
        timeout: 60000
      }
    };

    for (const [modelName, config] of Object.entries(configs)) {
      this.modelConfigs.set(modelName, config);
    }
  }

  /**
   * 加载模型 - 优化版，支持模型池管理和懒加载
   */
  async loadModel(modelName, priority = 'normal') {
    if (!this.supportedModels.has(modelName)) {
      throw new Error(`不支持的模型: ${modelName}`);
    }

    const config = this.modelConfigs.get(modelName);
    if (!config) {
      throw new Error(`模型配置不存在: ${modelName}`);
    }

    // 如果模型已在加载队列中，直接返回
    const existingJob = this.modelLoadQueue.find(job => job.modelName === modelName);
    if (existingJob) {
      return existingJob.promise;
    }

    // 如果模型已加载，更新访问时间并返回
    if (this.models.has(modelName) && this.models.get(modelName).status === 'loaded') {
      const model = this.models.get(modelName);
      model.lastAccessed = Date.now();
      
      // 重置空闲计时器
      this.resetIdleTimer(modelName);
      
      return model;
    }

    // 如果启用了模型池，尝试从池中获取
    if (this.config.enableModelPooling && this.modelPool.has(modelName)) {
      const pooledModel = this.modelPool.get(modelName);
      this.modelPool.delete(modelName);
      this.models.set(modelName, pooledModel);
      
      // 重置空闲计时器
      this.resetIdleTimer(modelName);
      
      return pooledModel;
    }

    // 检查并发模型限制
    if (this.config.enableModelAutoScaling) {
      const activeModels = Array.from(this.models.values())
        .filter(model => model.status === 'loaded').length;
      
      if (activeModels >= this.config.maxConcurrentModels) {
        // 超过并发限制，尝试释放空闲模型或返回备用模型
        await this.releaseIdleModels();
        
        // 如果仍超过限制，返回性能更好的小模型
        return this.getAlternativeModel(modelName);
      }
    }

    // 创建加载任务
    const loadJob = {
      modelName,
      priority,
      promise: this.performModelLoad(modelName),
      timestamp: Date.now()
    };

    this.modelLoadQueue.push(loadJob);
    this.modelLoadQueue.sort((a, b) => {
      const priorityOrder = { high: 3, normal: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });

    return loadJob.promise;
  }
  
  /**
   * 获取替代模型 - 当目标模型资源不足时
   */
  async getAlternativeModel(preferredModel) {
    // 根据性能和资源消耗返回合适的替代模型
    const alternativeModels = [
      'ollama/qwen3:0.6b', // 轻量级模型
      'ollama/phi3', // 快速模型
      'gemini/gemini-flash' // 云端快速模型
    ];
    
    // 选择第一个可用的替代模型
    for (const modelName of alternativeModels) {
      if (this.supportedModels.has(modelName) && this.modelConfigs.has(modelName)) {
        return this.loadModel(modelName, 'high');
      }
    }
    
    // 如果没有可用替代模型，返回默认模型
    return this.loadModel(this.config.defaultModel, 'high');
  }
  
  /**
   * 释放空闲模型 - 支持自动资源管理
   */
  async releaseIdleModels() {
    const now = Date.now();
    const idleModels = Array.from(this.models.entries())
      .filter(([_, model]) => {
        return model.status === 'loaded' && 
               model.lastAccessed && 
               (now - model.lastAccessed > this.config.modelIdleTimeout);
      });
    
    // 释放空闲模型到模型池
    for (const [modelName, model] of idleModels) {
      if (this.config.enableModelPooling) {
        // 将模型添加到模型池
        this.modelPool.set(modelName, model);
      } else {
        // 直接卸载模型
        await this.unloadModel(modelName);
      }
    }
  }
  
  /**
   * 重置模型空闲计时器
   */
  resetIdleTimer(modelName) {
    // 清除现有计时器
    if (this.idleTimers.has(modelName)) {
      clearTimeout(this.idleTimers.get(modelName));
      this.idleTimers.delete(modelName);
    }
    
    // 设置新的空闲计时器
    const timer = setTimeout(async () => {
      if (this.models.has(modelName)) {
        const model = this.models.get(modelName);
        if (Date.now() - model.lastAccessed > this.config.modelIdleTimeout) {
          if (this.config.enableModelPooling) {
            // 将模型添加到模型池
            this.modelPool.set(modelName, model);
            this.models.delete(modelName);
          } else {
            // 直接卸载模型
            await this.unloadModel(modelName);
          }
        }
      }
    }, this.config.modelIdleTimeout);
    
    this.idleTimers.set(modelName, timer);
  }

  async performModelLoad(modelName) {
    try {
      this.log(`开始加载模型: ${modelName}`);
      
      const startTime = Date.now();
      const config = this.modelConfigs.get(modelName);
      
      // 创建模型实例
      const modelInstance = {
        name: modelName,
        config: config,
        status: 'loading',
        loadedAt: null,
        lastUsed: null,
        usageCount: 0,
        errorCount: 0,
        consecutiveErrors: 0,
        client: null
      };

      this.models.set(modelName, modelInstance);

      // 根据模型类型创建客户端
      let client;
      switch (config.type) {
        case 'ollama':
          client = await this.createOllamaClient(config);
          break;
        case 'openai':
          client = await this.createOpenAIClient(config);
          break;
        default:
          throw new Error(`不支持的模型类型: ${config.type}`);
      }

      modelInstance.client = client;
      modelInstance.status = 'loaded';
      modelInstance.loadedAt = Date.now();
      
      const loadTime = Date.now() - startTime;
      this.log(`模型加载成功: ${modelName} (${loadTime}ms)`);
      
      // 更新性能指标
      this.updateModelUsageStats(modelName, 'load', loadTime);
      
      this.emit('modelLoaded', { modelName, loadTime });
      
      return modelInstance;
    } catch (error) {
      this.error(`模型加载失败: ${modelName}`, error);
      
      // 更新模型状态
      if (this.models.has(modelName)) {
        this.models.get(modelName).status = 'failed';
        this.models.get(modelName).errorCount++;
      }
      
      this.emit('modelLoadFailed', { modelName, error });
      throw error;
    }
  }

  async createOllamaClient(config) {
    // 创建Ollama客户端
    return {
      type: 'ollama',
      endpoint: config.endpoint,
      model: config.name,
      generate: async (prompt, options = {}) => {
        // 准备请求数据
        const requestData = {
          model: config.name,
          prompt: prompt,
          stream: options.stream || config.parameters.stream,
          options: {
            temperature: options.temperature || config.parameters.temperature,
            top_p: options.top_p || config.parameters.top_p,
            num_predict: options.max_tokens || config.parameters.max_tokens
          }
        };
        
        // 记录请求日志
        if (typeof window !== 'undefined' && window.logAIDebug) {
          window.logAIDebug('request', requestData, config.endpoint, 'POST');
        }
        
        try {
          const response = await fetch(config.endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestData)
          });
          
          // 解析响应数据
          const responseData = await response.json();
          
          // 记录响应日志
          if (typeof window !== 'undefined' && window.logAIDebug) {
            window.logAIDebug('response', responseData, config.endpoint, 'POST', response.status);
          }

          if (!response.ok) {
            throw new Error(`Ollama API错误: ${response.status}`);
          }

          return responseData.response;
        } catch (error) {
          // 记录错误日志
          if (typeof window !== 'undefined' && window.logAIDebug) {
            window.logAIDebug('error', { error: error.message }, config.endpoint, 'POST');
          }
          throw error;
        }
      },
      chat: async (messages, options = {}) => {
        // 将消息转换为Ollama格式
        const prompt = messages.map(msg => `${msg.role}: ${msg.content}`).join('\n');
        return this.generate(prompt, options);
      }
    };
  }

  async createOpenAIClient(config) {
    if (!config.apiKey) {
      throw new Error('OpenAI API密钥未配置');
    }

    // 设置超时时间为30秒
    const timeout = 30000;
    // 完整的聊天完成端点
    const chatEndpoint = `${config.endpoint}/chat/completions`;

    return {
      type: 'openai',
      endpoint: config.endpoint,
      apiKey: config.apiKey,
      generate: async (prompt, options = {}) => {
        const startTime = Date.now();
        const requestId = this.generateRequestId();
        
        // 准备请求数据
        const requestData = {
          model: config.name,
          messages: [{ role: 'user', content: prompt }],
          temperature: options.temperature || config.parameters.temperature,
          top_p: options.top_p || config.parameters.top_p,
          max_tokens: options.max_tokens || config.parameters.max_tokens,
          presence_penalty: options.presence_penalty || config.parameters.presence_penalty,
          frequency_penalty: options.frequency_penalty || config.parameters.frequency_penalty
        };
        
        // 记录详细请求日志
        this.log(`开始AI生成调用`, {
          requestId,
          modelName: config.name,
          endpoint: chatEndpoint,
          prompt: prompt.substring(0, 100) + (prompt.length > 100 ? '...' : ''),
          promptLength: prompt.length,
          requestData: requestData,
          startTime: new Date(startTime).toISOString()
        });
        
        try {
          const response = await fetch(chatEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${config.apiKey}`,
              'X-Request-ID': requestId
            },
            body: JSON.stringify(requestData)
          });

          const fetchTime = Date.now() - startTime;
          
          // 解析响应数据
          const responseData = await response.json();
          
          // 记录详细响应日志
          this.log(`AI API响应接收`, {
            requestId,
            status: response.status,
            statusText: response.statusText,
            responseTime: fetchTime,
            responseData: {
              choices: responseData.choices?.map(choice => ({
                index: choice.index,
                message: {
                  role: choice.message?.role,
                  content: choice.message?.content.substring(0, 100) + (choice.message?.content.length > 100 ? '...' : '')
                },
                finish_reason: choice.finish_reason
              })) || [],
              usage: responseData.usage,
              model: responseData.model,
              id: responseData.id
            },
            isOk: response.ok
          });

          if (!response.ok) {
            const errorMessage = `OpenAI API错误: ${response.status} - ${responseData.error?.message || '未知错误'}`;
            this.error(errorMessage, new Error(errorMessage), {
              requestId,
              responseData: responseData,
              status: response.status
            });
            throw new Error(errorMessage);
          }

          const totalTime = Date.now() - startTime;
          
          // 记录完成日志
          this.log(`AI生成完成`, {
            requestId,
            modelName: config.name,
            totalTime: totalTime,
            tokenUsage: responseData.usage,
            responseLength: responseData.choices[0]?.message?.content?.length || 0
          });
          
          return responseData.choices[0].message.content;
        } catch (error) {
          const totalTime = Date.now() - startTime;
          
          // 记录详细错误日志
          this.error('AI生成调用失败', error, {
            requestId,
            modelName: config.name,
            endpoint: chatEndpoint,
            responseTime: totalTime,
            requestData: requestData,
            prompt: prompt.substring(0, 100) + (prompt.length > 100 ? '...' : '')
          });
          
          if (error.name === 'AbortError') {
            throw new Error(`AI调用超时 (${timeout}ms)`);
          } else {
            throw error;
          }
        }
      },
      chat: async (messages, options = {}) => {
        const startTime = Date.now();
        const requestId = this.generateRequestId();
        
        // 准备请求数据
        const requestData = {
          model: config.name,
          messages: messages,
          temperature: options.temperature || config.parameters.temperature,
          top_p: options.top_p || config.parameters.top_p,
          max_tokens: options.max_tokens || config.parameters.max_tokens,
          presence_penalty: options.presence_penalty || config.parameters.presence_penalty,
          frequency_penalty: options.frequency_penalty || config.parameters.frequency_penalty
        };
        
        // 记录详细请求日志
        this.log(`开始AI聊天调用`, {
          requestId,
          modelName: config.name,
          endpoint: chatEndpoint,
          messagesCount: messages.length,
          lastMessage: messages[messages.length - 1]?.content?.substring(0, 100) + (messages[messages.length - 1]?.content?.length > 100 ? '...' : ''),
          requestData: requestData,
          startTime: new Date(startTime).toISOString()
        });
        
        try {
          const response = await fetch(chatEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${config.apiKey}`,
              'X-Request-ID': requestId
            },
            body: JSON.stringify(requestData)
          });

          const fetchTime = Date.now() - startTime;
          
          // 解析响应数据
          const responseData = await response.json();
          
          // 记录详细响应日志
          this.log(`AI聊天API响应接收`, {
            requestId,
            status: response.status,
            statusText: response.statusText,
            responseTime: fetchTime,
            responseData: {
              choices: responseData.choices?.map(choice => ({
                index: choice.index,
                message: {
                  role: choice.message?.role,
                  content: choice.message?.content.substring(0, 100) + (choice.message?.content.length > 100 ? '...' : '')
                },
                finish_reason: choice.finish_reason
              })) || [],
              usage: responseData.usage,
              model: responseData.model,
              id: responseData.id
            },
            isOk: response.ok
          });

          if (!response.ok) {
            const errorMessage = `OpenAI API错误: ${response.status} - ${responseData.error?.message || '未知错误'}`;
            this.error(errorMessage, new Error(errorMessage), {
              requestId,
              responseData: responseData,
              status: response.status
            });
            throw new Error(errorMessage);
          }

          const totalTime = Date.now() - startTime;
          
          // 记录完成日志
          this.log(`AI聊天完成`, {
            requestId,
            modelName: config.name,
            totalTime: totalTime,
            tokenUsage: responseData.usage,
            responseLength: responseData.choices[0]?.message?.content?.length || 0
          });
          
          return responseData.choices[0].message.content;
        } catch (error) {
          const totalTime = Date.now() - startTime;
          
          // 记录详细错误日志
          this.error('AI聊天调用失败', error, {
            requestId,
            modelName: config.name,
            endpoint: chatEndpoint,
            responseTime: totalTime,
            requestData: requestData,
            messagesCount: messages.length,
            lastMessage: messages[messages.length - 1]?.content?.substring(0, 100) + (messages[messages.length - 1]?.content?.length > 100 ? '...' : '')
          });
          
          if (error.name === 'AbortError') {
            throw new Error(`AI聊天超时 (${timeout}ms)`);
          } else {
            throw error;
          }
        }
      }
    };
  }

  async generate(modelName, prompt, options = {}) {
    if (!this.initialized) {
      throw new Error('AI模型管理器未初始化');
    }

    const startTime = Date.now();
    
    try {
      // 验证和处理输入参数
      const validatedOptions = this.validateGenerateOptions(options);
      const validatedPrompt = this.validatePrompt(prompt);
      
      // 确保模型已加载
      let model = this.models.get(modelName);
      if (!model || model.status !== 'loaded') {
        await this.loadModel(modelName);
        model = this.models.get(modelName);
      }

      // 检查缓存
      const cacheKey = this.generateCacheKey(modelName, validatedPrompt, validatedOptions);
      if (this.config.enableCaching && this.modelCache.has(cacheKey)) {
        const cached = this.modelCache.get(cacheKey);
        this.updatePerformanceMetrics('cache_hit');
        return cached;
      }

      // 执行生成
      const response = await this.executeWithRetry(async () => {
        return await model.client.generate(validatedPrompt, validatedOptions);
      }, this.config.retryAttempts);

      // 更新缓存
      if (this.config.enableCaching) {
        this.updateCache(cacheKey, response);
      }

      // 更新性能指标
      const responseTime = Date.now() - startTime;
      this.updateModelUsageStats(modelName, 'generate', responseTime);
      this.updatePerformanceMetrics('success', responseTime);

      // 更新模型状态
      model.lastUsed = Date.now();
      model.usageCount++;
      model.consecutiveErrors = 0;

      this.emit('generationCompleted', { 
        modelName, 
        prompt: validatedPrompt.substring(0, 100), 
        responseTime,
        responseLength: response.length 
      });

      return response;
    } catch (error) {
      this.updatePerformanceMetrics('failure');
      
      // 更新模型错误统计
      if (this.models.has(modelName)) {
        const model = this.models.get(modelName);
        model.errorCount++;
        model.consecutiveErrors++;
        
        // 如果连续错误过多，切换到备用模型
        if (model.consecutiveErrors >= 3 && this.config.enableFallback) {
          this.log(`模型 ${modelName} 连续错误过多，切换到备用模型`);
          return this.generate(this.config.fallbackModel, prompt, options);
        }
      }

      this.emit('generationFailed', { modelName, error });
      throw error;
    }
  }

  // 添加 generateResponse 方法，兼容 AIIntegrationManager 的调用
  async generateResponse(prompt, options = {}) {
    if (!this.initialized) {
      await this.initialize();
    }

    // 默认使用配置的默认模型
    const modelName = options.model || this.config.defaultModel;
    
    // 调用 generate 方法
    return await this.generate(modelName, prompt, options);
  }

  async chat(modelName, messages, options = {}) {
    if (!this.initialized) {
      throw new Error('AI模型管理器未初始化');
    }

    const startTime = Date.now();
    
    try {
      // 验证和处理输入参数
      const validatedOptions = this.validateGenerateOptions(options);
      const validatedMessages = this.validateChatMessages(messages);
      
      // 确保模型已加载
      let model = this.models.get(modelName);
      if (!model || model.status !== 'loaded') {
        await this.loadModel(modelName);
        model = this.models.get(modelName);
      }

      // 检查缓存
      const cacheKey = this.generateCacheKey(modelName, JSON.stringify(validatedMessages), validatedOptions);
      if (this.config.enableCaching && this.modelCache.has(cacheKey)) {
        const cached = this.modelCache.get(cacheKey);
        this.updatePerformanceMetrics('cache_hit');
        return cached;
      }

      // 执行聊天
      const response = await this.executeWithRetry(async () => {
        return await model.client.chat(validatedMessages, validatedOptions);
      }, this.config.retryAttempts);

      // 更新缓存
      if (this.config.enableCaching) {
        this.updateCache(cacheKey, response);
      }

      // 更新性能指标
      const responseTime = Date.now() - startTime;
      this.updateModelUsageStats(modelName, 'chat', responseTime);
      this.updatePerformanceMetrics('success', responseTime);

      // 更新模型状态
      model.lastUsed = Date.now();
      model.usageCount++;
      model.consecutiveErrors = 0;

      this.emit('chatCompleted', { 
        modelName, 
        messageCount: validatedMessages.length, 
        responseTime,
        responseLength: response.length 
      });

      return response;
    } catch (error) {
      this.updatePerformanceMetrics('failure');
      
      // 更新模型错误统计
      if (this.models.has(modelName)) {
        const model = this.models.get(modelName);
        model.errorCount++;
        model.consecutiveErrors++;
        
        // 如果连续错误过多，切换到备用模型
        if (model.consecutiveErrors >= 3 && this.config.enableFallback) {
          this.log(`模型 ${modelName} 连续错误过多，切换到备用模型`);
          return this.chat(this.config.fallbackModel, messages, options);
        }
      }

      this.emit('chatFailed', { modelName, error });
      throw error;
    }
  }

  /**
   * 验证生成选项
   * @param options 生成选项
   * @returns 验证和处理后的生成选项
   */
  validateGenerateOptions(options = {}) {
    // 默认值
    const defaultOptions = {
      temperature: 0.7,
      max_tokens: 2048,
      top_p: 0.9,
      stream: false
    };
    
    // 合并选项
    const mergedOptions = { ...defaultOptions, ...options };
    
    // 验证数值范围
    mergedOptions.temperature = Math.max(0, Math.min(1, mergedOptions.temperature));
    mergedOptions.top_p = Math.max(0, Math.min(1, mergedOptions.top_p));
    mergedOptions.max_tokens = Math.max(1, Math.min(8192, mergedOptions.max_tokens));
    
    return mergedOptions;
  }

  /**
   * 验证提示词
   * @param prompt 提示词
   * @returns 验证和处理后的提示词
   */
  validatePrompt(prompt) {
    if (typeof prompt !== 'string') {
      throw new Error('提示词必须是字符串');
    }
    
    // 去除首尾空格
    const trimmedPrompt = prompt.trim();
    
    if (trimmedPrompt.length === 0) {
      throw new Error('提示词不能为空');
    }
    
    // 限制提示词长度
    if (trimmedPrompt.length > 10000) {
      this.log('提示词过长，已截断至10000字符');
      return trimmedPrompt.substring(0, 10000);
    }
    
    return trimmedPrompt;
  }

  /**
   * 验证聊天消息
   * @param messages 聊天消息数组
   * @returns 验证和处理后的聊天消息数组
   */
  validateChatMessages(messages) {
    if (!Array.isArray(messages)) {
      throw new Error('聊天消息必须是数组');
    }
    
    if (messages.length === 0) {
      throw new Error('聊天消息不能为空');
    }
    
    // 验证每条消息
    const validatedMessages = messages.map((message, index) => {
      // 验证消息结构
      if (typeof message !== 'object' || message === null) {
        throw new Error(`第 ${index} 条消息必须是对象`);
      }
      
      // 验证角色
      if (!message.role) {
        throw new Error(`第 ${index} 条消息缺少角色`);
      }
      
      const validRoles = ['system', 'user', 'assistant'];
      if (!validRoles.includes(message.role)) {
        throw new Error(`第 ${index} 条消息的角色无效，必须是 ${validRoles.join(', ')} 之一`);
      }
      
      // 验证内容
      if (!message.content) {
        throw new Error(`第 ${index} 条消息缺少内容`);
      }
      
      if (typeof message.content !== 'string') {
        throw new Error(`第 ${index} 条消息的内容必须是字符串`);
      }
      
      return {
        role: message.role,
        content: message.content.trim()
      };
    });
    
    return validatedMessages;
  }

  async executeWithRetry(fn, maxAttempts) {
    let lastError;
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;
        
        if (attempt < maxAttempts) {
          const delay = this.config.retryDelay * Math.pow(2, attempt - 1);
          this.log(`第 ${attempt} 次尝试失败，${delay}ms后重试...`);
          await this.sleep(delay);
        }
      }
    }
    
    throw lastError;
  }

  /**
   * 生成缓存键 - 优化版，支持更细粒度的缓存控制
   */
  generateCacheKey(modelName, input, options) {
    const inputStr = typeof input === 'string' ? input : JSON.stringify(input);
    const optionsStr = JSON.stringify(options);
    return `${modelName}:${this.hash(inputStr)}:${this.hash(optionsStr)}`;
  }

  /**
   * 更新缓存 - 优化版，支持TTL和LRU策略
   */
  updateCache(key, value) {
    // 检查缓存大小
    if (this.modelCache.size >= this.config.maxCacheSize) {
      // 根据配置的缓存淘汰策略执行缓存清理
      this.evictCache();
    }
    
    // 存储缓存值和元数据
    this.modelCache.set(key, value);
    this.cacheMetadata.set(key, {
      createdAt: Date.now(),
      accessedAt: Date.now(),
      ttl: this.config.cacheTTL
    });
    
    // 更新缓存大小指标
    this.performanceMetrics.cacheSize = this.modelCache.size;
  }

  /**
   * 缓存淘汰 - 支持多种淘汰策略
   */
  evictCache() {
    if (this.config.cacheEvictionPolicy === 'LRU') {
      // 最近最少使用策略
      let oldestKey = null;
      let oldestTime = Infinity;
      
      for (const [key, metadata] of this.cacheMetadata.entries()) {
        if (metadata.accessedAt < oldestTime) {
          oldestTime = metadata.accessedAt;
          oldestKey = key;
        }
      }
      
      if (oldestKey) {
        this.modelCache.delete(oldestKey);
        this.cacheMetadata.delete(oldestKey);
      }
    } else if (this.config.cacheEvictionPolicy === 'FIFO') {
      // 先进先出策略
      const firstKey = this.modelCache.keys().next().value;
      this.modelCache.delete(firstKey);
      this.cacheMetadata.delete(firstKey);
    } else if (this.config.cacheEvictionPolicy === 'LFU') {
      // 最少使用次数策略 - 简化实现
      // 这里可以扩展为更复杂的LFU实现
      const firstKey = this.modelCache.keys().next().value;
      this.modelCache.delete(firstKey);
      this.cacheMetadata.delete(firstKey);
    }
  }

  /**
   * 清理过期缓存
   */
  cleanupExpiredCaches() {
    const now = Date.now();
    
    for (const [key, metadata] of this.cacheMetadata.entries()) {
      if (now - metadata.createdAt > metadata.ttl) {
        this.modelCache.delete(key);
        this.cacheMetadata.delete(key);
      }
    }
    
    // 更新缓存大小指标
    this.performanceMetrics.cacheSize = this.modelCache.size;
  }

  updateModelUsageStats(modelName, operation, responseTime) {
    if (!this.performanceMetrics.modelUsageStats.has(modelName)) {
      this.performanceMetrics.modelUsageStats.set(modelName, {
        totalRequests: 0,
        successfulRequests: 0,
        failedRequests: 0,
        averageResponseTime: 0,
        operations: new Map()
      });
    }

    const stats = this.performanceMetrics.modelUsageStats.get(modelName);
    stats.totalRequests++;
    stats.successfulRequests++;
    stats.averageResponseTime = (stats.averageResponseTime + responseTime) / 2;

    if (!stats.operations.has(operation)) {
      stats.operations.set(operation, { count: 0, totalTime: 0 });
    }
    
    const opStats = stats.operations.get(operation);
    opStats.count++;
    opStats.totalTime += responseTime;
  }

  updatePerformanceMetrics(type, value) {
    switch (type) {
      case 'success':
        this.performanceMetrics.successfulRequests++;
        this.performanceMetrics.averageResponseTime = 
          (this.performanceMetrics.averageResponseTime + value) / 2;
        break;
      case 'failure':
        this.performanceMetrics.failedRequests++;
        break;
      case 'cache_hit':
        const total = this.performanceMetrics.successfulRequests + this.performanceMetrics.failedRequests;
        this.performanceMetrics.cacheHitRate = 
          (this.performanceMetrics.cacheHitRate * (total - 1) + 1) / total;
        break;
    }
    
    this.performanceMetrics.totalRequests = 
      this.performanceMetrics.successfulRequests + this.performanceMetrics.failedRequests;
  }

  startModelLoadQueue() {
    this.isProcessingQueue = true;
    this.processModelLoadQueue();
  }

  async processModelLoadQueue() {
    while (this.isProcessingQueue) {
      if (this.modelLoadQueue.length > 0) {
        const job = this.modelLoadQueue.shift();
        try {
          await job.promise;
        } catch (error) {
          this.error('模型加载任务失败:', error);
        }
      }
      
      await this.sleep(100);
    }
  }

  startPerformanceMonitoring() {
    setInterval(() => {
      this.emit('performanceUpdate', this.getPerformanceMetrics());
    }, 60000); // 每分钟更新一次
  }

  getPerformanceMetrics() {
    return {
      ...this.performanceMetrics,
      successRate: this.performanceMetrics.totalRequests > 0 ? 
        this.performanceMetrics.successfulRequests / this.performanceMetrics.totalRequests : 0,
      modelUsageStats: Object.fromEntries(
        Array.from(this.performanceMetrics.modelUsageStats.entries()).map(([model, stats]) => [
          model,
          {
            ...stats,
            operations: Object.fromEntries(stats.operations)
          }
        ])
      )
    };
  }

  getLoadedModels() {
    return Array.from(this.models.entries())
      .filter(([_, model]) => model.status === 'loaded')
      .map(([name, model]) => ({
        name,
        usageCount: model.usageCount,
        lastUsed: model.lastUsed,
        errorCount: model.errorCount,
        config: model.config
      }));
  }

  async unloadModel(modelName) {
    if (this.models.has(modelName)) {
      const model = this.models.get(modelName);
      model.status = 'unloaded';
      model.client = null;
      this.models.delete(modelName);
      
      this.emit('modelUnloaded', { modelName });
      this.log(`模型已卸载: ${modelName}`);
    }
  }

  async switchModel(newModelName) {
    try {
      await this.loadModel(newModelName);
      this.activeModel = newModelName;
      this.emit('modelSwitched', { from: this.activeModel, to: newModelName });
      this.log(`切换到模型: ${newModelName}`);
    } catch (error) {
      this.error(`切换模型失败: ${newModelName}`, error);
      throw error;
    }
  }

  hash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // 转换为32位整数
    }
    return hash.toString(36);
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  log(...args) {
    console.log(`[AIModelManager]`, ...args);
  }

  error(...args) {
    console.error(`[AIModelManager]`, ...args);
  }

  destroy() {
    this.isProcessingQueue = false;
    
    // 卸载所有模型
    for (const modelName of this.models.keys()) {
      this.unloadModel(modelName);
    }
    
    this.models.clear();
    this.modelCache.clear();
    this.modelLoadQueue = [];
    this.removeAllListeners();
    
    this.log('AI模型管理器已销毁');
  }
}