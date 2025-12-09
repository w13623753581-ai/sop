import { EventEmitter } from '../utils/EventEmitter.js';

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
    
    // 模型配置
    this.config = {
      defaultModel: 'ollama/llama2',
      fallbackModel: 'ollama/mistral',
      maxCacheSize: 100,
      modelTimeout: 30000,
      retryAttempts: 3,
      retryDelay: 1000,
      enableCaching: true,
      enableFallback: true,
      enableLoadBalancing: true,
      performanceTracking: true
    };
    
    // 支持的模型类型
    this.supportedModels = new Set([
      'ollama/llama2', 'ollama/mistral', 'ollama/codellama',
      'ollama/gemma', 'ollama/phi3', 'ollama/qwen2', 'ollama/qwen3:0.6b',
      'openai/gpt-3.5-turbo', 'openai/gpt-4', 'openai/gpt-4-turbo',
      'claude/claude-3-haiku', 'claude/claude-3-sonnet', 'claude/claude-3-opus',
      'gemini/gemini-pro', 'gemini/gemini-flash'
    ]);
    
    // 性能指标
    this.performanceMetrics = {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      averageResponseTime: 0,
      modelUsageStats: new Map(),
      cacheHitRate: 0,
      loadBalancingStats: new Map()
    };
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
        endpoint: 'http://localhost:11434/api/generate',
        parameters: {
          temperature: 0.7,
          top_p: 0.9,
          max_tokens: 2048,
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
        endpoint: 'http://localhost:11434/api/generate',
        parameters: {
          temperature: 0.8,
          top_p: 0.95,
          max_tokens: 2048,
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
        endpoint: 'http://localhost:11434/api/generate',
        parameters: {
          temperature: 0.3,
          top_p: 0.9,
          max_tokens: 4096,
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
        endpoint: 'http://localhost:11434/api/generate',
        parameters: {
          temperature: 0.6,
          top_p: 0.85,
          max_tokens: 2048,
          stream: false
        },
        capabilities: ['chat', 'completion', 'analysis', 'reasoning', 'data-analysis'],
        contextWindow: 4096,
        maxConcurrent: 5,
        timeout: 30000
      },
      'openai/gpt-3.5-turbo': {
        type: 'openai',
        name: 'gpt-3.5-turbo',
        endpoint: 'https://api.openai.com/v1/chat/completions',
        apiKey: import.meta.env.VITE_OPENAI_API_KEY,
        parameters: {
          temperature: 0.7,
          top_p: 0.9,
          max_tokens: 2048,
          presence_penalty: 0.1,
          frequency_penalty: 0.1
        },
        capabilities: ['chat', 'completion', 'analysis', 'reasoning', 'translation'],
        contextWindow: 16384,
        maxConcurrent: 10,
        timeout: 30000
      },
      'openai/gpt-4': {
        type: 'openai',
        name: 'gpt-4',
        endpoint: 'https://api.openai.com/v1/chat/completions',
        apiKey: import.meta.env.VITE_OPENAI_API_KEY,
        parameters: {
          temperature: 0.7,
          top_p: 0.9,
          max_tokens: 4096,
          presence_penalty: 0.1,
          frequency_penalty: 0.1
        },
        capabilities: ['chat', 'completion', 'analysis', 'reasoning', 'translation', 'code'],
        contextWindow: 32768,
        maxConcurrent: 5,
        timeout: 60000
      }
    };

    for (const [modelName, config] of Object.entries(configs)) {
      this.modelConfigs.set(modelName, config);
    }
  }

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

    // 如果模型已加载，直接返回
    if (this.models.has(modelName) && this.models.get(modelName).status === 'loaded') {
      return this.models.get(modelName);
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
        const response = await fetch(config.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: config.name,
            prompt: prompt,
            stream: options.stream || config.parameters.stream,
            options: {
              temperature: options.temperature || config.parameters.temperature,
              top_p: options.top_p || config.parameters.top_p,
              num_predict: options.max_tokens || config.parameters.max_tokens
            }
          })
        });

        if (!response.ok) {
          throw new Error(`Ollama API错误: ${response.status}`);
        }

        const data = await response.json();
        return data.response;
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

    return {
      type: 'openai',
      endpoint: config.endpoint,
      apiKey: config.apiKey,
      generate: async (prompt, options = {}) => {
        const response = await fetch(config.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.apiKey}`
          },
          body: JSON.stringify({
            model: config.name,
            messages: [{ role: 'user', content: prompt }],
            temperature: options.temperature || config.parameters.temperature,
            top_p: options.top_p || config.parameters.top_p,
            max_tokens: options.max_tokens || config.parameters.max_tokens,
            presence_penalty: options.presence_penalty || config.parameters.presence_penalty,
            frequency_penalty: options.frequency_penalty || config.parameters.frequency_penalty
          })
        });

        if (!response.ok) {
          throw new Error(`OpenAI API错误: ${response.status}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;
      },
      chat: async (messages, options = {}) => {
        const response = await fetch(config.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.apiKey}`
          },
          body: JSON.stringify({
            model: config.name,
            messages: messages,
            temperature: options.temperature || config.parameters.temperature,
            top_p: options.top_p || config.parameters.top_p,
            max_tokens: options.max_tokens || config.parameters.max_tokens,
            presence_penalty: options.presence_penalty || config.parameters.presence_penalty,
            frequency_penalty: options.frequency_penalty || config.parameters.frequency_penalty
          })
        });

        if (!response.ok) {
          throw new Error(`OpenAI API错误: ${response.status}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;
      }
    };
  }

  async generate(modelName, prompt, options = {}) {
    if (!this.initialized) {
      throw new Error('AI模型管理器未初始化');
    }

    const startTime = Date.now();
    
    try {
      // 确保模型已加载
      let model = this.models.get(modelName);
      if (!model || model.status !== 'loaded') {
        await this.loadModel(modelName);
        model = this.models.get(modelName);
      }

      // 检查缓存
      const cacheKey = this.generateCacheKey(modelName, prompt, options);
      if (this.config.enableCaching && this.modelCache.has(cacheKey)) {
        const cached = this.modelCache.get(cacheKey);
        this.updatePerformanceMetrics('cache_hit');
        return cached;
      }

      // 执行生成
      const response = await this.executeWithRetry(async () => {
        return await model.client.generate(prompt, options);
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
        prompt: prompt.substring(0, 100), 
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

  async chat(modelName, messages, options = {}) {
    if (!this.initialized) {
      throw new Error('AI模型管理器未初始化');
    }

    const startTime = Date.now();
    
    try {
      // 确保模型已加载
      let model = this.models.get(modelName);
      if (!model || model.status !== 'loaded') {
        await this.loadModel(modelName);
        model = this.models.get(modelName);
      }

      // 检查缓存
      const cacheKey = this.generateCacheKey(modelName, JSON.stringify(messages), options);
      if (this.config.enableCaching && this.modelCache.has(cacheKey)) {
        const cached = this.modelCache.get(cacheKey);
        this.updatePerformanceMetrics('cache_hit');
        return cached;
      }

      // 执行聊天
      const response = await this.executeWithRetry(async () => {
        return await model.client.chat(messages, options);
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
        messageCount: messages.length, 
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

  generateCacheKey(modelName, input, options) {
    const inputStr = typeof input === 'string' ? input : JSON.stringify(input);
    const optionsStr = JSON.stringify(options);
    return `${modelName}:${this.hash(inputStr)}:${this.hash(optionsStr)}`;
  }

  updateCache(key, value) {
    if (this.modelCache.size >= this.config.maxCacheSize) {
      // LRU缓存淘汰
      const firstKey = this.modelCache.keys().next().value;
      this.modelCache.delete(firstKey);
    }
    
    this.modelCache.set(key, value);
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