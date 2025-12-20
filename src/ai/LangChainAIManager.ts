import { ChatOpenAI } from '@langchain/openai';
import { ChatPromptTemplate, MessagesPlaceholder, SystemMessagePromptTemplate, HumanMessagePromptTemplate } from '@langchain/core/prompts';
import { ConversationChain } from '@langchain/classic/chains';
import { MemoryVectorStore } from '@langchain/classic/vectorstores/memory';
import { OpenAIEmbeddings } from '@langchain/openai';
import { BufferMemory, ConversationSummaryMemory } from '@langchain/classic/memory';
import { EventEmitter } from '../utils/EventEmitter.js';

/**
 * 基于LangChain的AI管理器
 * 利用LangChain的强大功能来替代现有的自实现AI模块
 */
export class LangChainAIManager extends EventEmitter {
  private static instance: LangChainAIManager;
  private initialized: boolean = false;
  private chatModels: Map<string, ChatOpenAI> = new Map();
  private chains: Map<string, ConversationChain> = new Map();
  private memoryStores: Map<string, any> = new Map();
  private vectorStore: MemoryVectorStore;

  private constructor() {
    super();
    // 初始化向量存储
    this.vectorStore = new MemoryVectorStore(new OpenAIEmbeddings());
  }

  /**
   * 获取单例实例
   */
  public static getInstance(): LangChainAIManager {
    if (!LangChainAIManager.instance) {
      LangChainAIManager.instance = new LangChainAIManager();
    }
    return LangChainAIManager.instance;
  }

  /**
   * 初始化AI管理器
   */
  public async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      // 初始化默认的聊天模型
      await this.initializeChatModels();
      
      // 初始化记忆存储
      await this.initializeMemoryStores();
      
      this.initialized = true;
      console.log('✅ LangChain AI管理器初始化完成');
      this.emit('initialized');
    } catch (error) {
      console.error('❌ LangChain AI管理器初始化失败:', error);
      throw error;
    }
  }

  /**
   * 初始化聊天模型
   */
  private async initializeChatModels(): Promise<void> {
    // 创建默认的OpenAI模型
    const defaultModel = new ChatOpenAI({
      modelName: 'gpt-4o-mini',
      temperature: 0.7,
      maxTokens: 1000,
    });
    
    // 创建用于生成响应的模型
    const responseModel = new ChatOpenAI({
      modelName: 'gpt-4o-mini',
      temperature: 0.7,
      maxTokens: 500,
    });
    
    // 创建用于分析的模型
    const analysisModel = new ChatOpenAI({
      modelName: 'gpt-4o-mini',
      temperature: 0.3,
      maxTokens: 300,
    });
    
    // 存储模型
    this.chatModels.set('default', defaultModel);
    this.chatModels.set('response', responseModel);
    this.chatModels.set('analysis', analysisModel);
  }

  /**
   * 初始化记忆存储
   */
  private async initializeMemoryStores(): Promise<void> {
    // 创建默认的记忆存储
    const defaultMemory = new BufferMemory({
      returnMessages: true,
      memoryKey: 'chat_history',
    });
    
    // 创建摘要记忆存储
    const summaryMemory = new ConversationSummaryMemory({
      llm: this.chatModels.get('default')!,
      returnMessages: true,
    });
    
    this.memoryStores.set('default', defaultMemory);
    this.memoryStores.set('summary', summaryMemory);
  }

  /**
   * 创建会话链
   */
  public createConversationChain(
    assistantId: string,
    type: string,
    personality: string = 'friendly'
  ): ConversationChain {
    const model = this.chatModels.get('default')!;
    const memory = this.memoryStores.get('default')!;
    
    // 创建系统提示模板
    const systemPrompt = SystemMessagePromptTemplate.fromTemplate(
      `你是一个{type}类型的AI助手，具有{personality}的性格。
      请根据用户的输入和上下文，提供个性化、有帮助的回应。
      回应要自然流畅，符合用户的偏好和当前的情绪状态。`
    );
    
    // 创建人类提示模板
    const humanPrompt = HumanMessagePromptTemplate.fromTemplate('{input}');
    
    // 创建完整的提示模板
    const prompt = ChatPromptTemplate.fromMessages([
      systemPrompt,
      new MessagesPlaceholder('chat_history'),
      humanPrompt,
    ]);
    
    // 创建会话链
    const chain = new ConversationChain({
      llm: model,
      prompt: prompt,
      memory: memory,
    });
    
    // 存储会话链
    this.chains.set(assistantId, chain);
    
    return chain;
  }

  /**
   * 处理用户输入
   */
  public async processUserInput(
    assistantId: string,
    userInput: string,
    context: any = {}
  ): Promise<any> {
    try {
      // 获取或创建会话链
      let chain = this.chains.get(assistantId);
      if (!chain) {
        chain = this.createConversationChain(assistantId, context.type || 'general');
      }
      
      // 调用链生成响应
      const result = await chain.invoke({
        input: userInput,
        type: context.type || 'general',
        personality: context.personality || 'friendly',
      });
      
      // 更新上下文
      this.updateContext(assistantId, userInput, result.response, context);
      
      return {
        response: result.response,
        intent: await this.analyzeIntent(userInput),
        confidence: 0.95, // LangChain通常提供高置信度
        suggestions: await this.generateSuggestions(context)
      };
    } catch (error) {
      console.error('处理用户输入失败:', error);
      throw error;
    }
  }

  /**
   * 分析用户意图
   */
  private async analyzeIntent(userInput: string): Promise<any> {
    const model = this.chatModels.get('analysis')!;
    
    const intentPrompt = ChatPromptTemplate.fromTemplate(
      `请分析用户输入的意图，并返回JSON格式的结果：
      用户输入: {input}
      
      要求：
      1. 确定主要意图类型
      2. 提供置信度（0-1）
      3. 提取关键实体
      4. 识别情感倾向
      
      JSON格式：
      {{"type": "意图类型", "confidence": 0.9, "entities": ["实体1", "实体2"], "sentiment": "positive/negative/neutral"}}`
    );
    
    const response = await model.invoke(await intentPrompt.format({ input: userInput }));
    
    try {
      return JSON.parse(response.content);
    } catch (e) {
      console.error('解析意图结果失败:', e);
      return {
        type: 'unknown',
        confidence: 0.5,
        entities: [],
        sentiment: 'neutral'
      };
    }
  }

  /**
   * 生成智能建议
   */
  private async generateSuggestions(context: any): Promise<any[]> {
    const model = this.chatModels.get('response')!;
    
    const suggestionsPrompt = ChatPromptTemplate.fromTemplate(
      `根据当前上下文生成3-5个智能建议：
      上下文: {context}
      
      要求：
      1. 建议要具体、有帮助
      2. 基于用户的当前状态
      3. 与上下文相关
      4. 返回JSON格式的数组
      
      JSON格式示例：
      [{{"type": "建议类型", "content": "建议内容", "relevance": 0.9, "urgency": 0.5}}]`
    );
    
    const response = await model.invoke(
      await suggestionsPrompt.format({ context: JSON.stringify(context) })
    );
    
    try {
      return JSON.parse(response.content);
    } catch (e) {
      console.error('解析建议结果失败:', e);
      return [];
    }
  }

  /**
   * 更新上下文
   */
  private async updateContext(
    assistantId: string,
    userInput: string,
    response: string,
    context: any
  ): Promise<void> {
    // 将交互内容添加到向量存储中，以便后续检索
    await this.vectorStore.addDocuments([
      {
        pageContent: `${userInput} ||| ${response}`,
        metadata: {
          assistantId,
          timestamp: Date.now(),
          context: JSON.stringify(context)
        }
      }
    ]);
  }

  /**
   * 搜索相关上下文
   */
  public async searchContext(query: string, k: number = 5): Promise<any[]> {
    const results = await this.vectorStore.similaritySearch(query, k);
    return results.map(result => ({
      content: result.pageContent,
      metadata: result.metadata
    }));
  }



  /**
   * 获取AI管理器状态
   */
  public getStatus(): any {
    return {
      initialized: this.initialized,
      chatModels: this.chatModels.size,
      chains: this.chains.size,
      memoryStores: this.memoryStores.size
    };
  }

  /**
   * 关闭AI管理器
   */
  public async close(): Promise<void> {
    // 清理资源
    this.chains.clear();
    this.chatModels.clear();
    this.memoryStores.clear();
    
    this.initialized = false;
    console.log('✅ LangChain AI管理器已关闭');
  }
}

// 导出单例实例
export const langChainAIManager = LangChainAIManager.getInstance();
