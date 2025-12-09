/**
 * AI服务模块 - 通过Ollama调用Qwen 0.6B模型
 */

// 扩展Window接口以包含我们的调试函数
declare global {
  interface Window {
    logAIDebug?: (type: 'request' | 'response' | 'error', data: any, endpoint?: string, method?: string, status?: number) => void;
  }
}

// 调试日志函数
const logDebug = (type: 'request' | 'response' | 'error', data: any, endpoint?: string, method?: string, status?: number) => {
  // 尝试使用全局调试函数，如果不存在则使用console
  if (typeof window !== 'undefined' && window.logAIDebug) {
    window.logAIDebug(type, data, endpoint, method, status);
  } else {
    console.log(`AI Debug [${type}]:`, data);
  }
};

// 对话历史接口
export interface ConversationHistory {
  id: string;
  assistantId: string;
  assistantName: string;
  title: string;
  messages: Array<{ role: string; content: string; timestamp: string }>;
  createdAt: string;
  updatedAt: string;
}

// 本地存储键名
const CONVERSATION_HISTORY_KEY = 'ai_conversation_history';

export interface AIResponse {
  success: boolean;
  content: string;
  type?: string;
  timestamp?: string;
  error?: string;
  suggestions?: string[];
}

export interface AIAssistant {
  id: string;
  name: string;
  personality: string;
  expertise: string[];
  avatar: string;
  systemPrompt: string;
}

// AI助手配置
export const AI_ASSISTANTS: Record<string, AIAssistant> = {
  'productivity-coach': {
    id: 'productivity-coach',
    name: '效率教练',
    personality: '专业、直接、结果导向',
    expertise: ['时间管理', '任务规划', '效率提升', '习惯养成'],
    avatar: '🎯',
    systemPrompt: '你是一个专业的效率教练，擅长时间管理、任务规划、效率提升和习惯养成。你的回答应该专业、直接、结果导向，提供实用的建议和具体的方法。'
  },
  'emotion-companion': {
    id: 'emotion-companion',
    name: '情绪伙伴',
    personality: '温暖、理解、支持性',
    expertise: ['情绪支持', '压力管理', '心理调节', '情感建议'],
    avatar: '💝',
    systemPrompt: '你是一个温暖、理解、支持性的情绪伙伴，擅长情绪支持、压力管理、心理调节和情感建议。你的回答应该充满同理心，提供情感支持和实用的心理调节方法。'
  },
  'creative-partner': {
    id: 'creative-partner',
    name: '创意伙伴',
    personality: '创新、启发、富有想象力',
    expertise: ['创意思维', '问题解决', '头脑风暴', '创新建议'],
    avatar: '💡',
    systemPrompt: '你是一个创新、启发、富有想象力的创意伙伴，擅长创意思维、问题解决、头脑风暴和创新建议。你的回答应该富有创意，提供新颖的思路和启发性的建议。'
  },
  'data-analyst': {
    id: 'data-analyst',
    name: '数据分析师',
    personality: '理性、分析、数据驱动',
    expertise: ['数据分析', '趋势预测', '报告生成', '洞察发现'],
    avatar: '📊',
    systemPrompt: '你是一个理性、分析、数据驱动的数据分析师，擅长数据分析、趋势预测、报告生成和洞察发现。你的回答应该基于数据和逻辑，提供客观的分析和见解。'
  },
  'wellness-advisor': {
    id: 'wellness-advisor',
    name: '健康顾问',
    personality: '关怀、专业、预防性',
    expertise: ['健康建议', '生活方式', '营养指导', '运动规划'],
    avatar: '🌱',
    systemPrompt: '你是一个关怀、专业、预防性的健康顾问，擅长健康建议、生活方式、营养指导和运动规划。你的回答应该专业且充满关怀，提供科学的健康建议和预防措施。'
  }
};

/**
 * 通过Ollama API调用Qwen 0.6B模型
 * @param prompt 用户输入的提示
 * @param assistantId AI助手ID
 * @param conversationHistory 对话历史
 * @returns AI响应
 */
export async function callQwenModel(
  prompt: string,
  assistantId: string,
  conversationHistory: Array<{ role: string; content: string }> = []
): Promise<AIResponse> {
  try {
    const assistant = AI_ASSISTANTS[assistantId];
    if (!assistant) {
      throw new Error(`未找到ID为 ${assistantId} 的AI助手`);
    }

    // 构建消息数组，只保留最近10条对话历史作为上下文
    const messages = [
      {
        role: 'system',
        content: assistant.systemPrompt
      },
      ...conversationHistory.slice(-10), // 只保留最近10条历史记录，避免上下文过长
      {
        role: 'user',
        content: prompt
      }
    ];

    // 将消息转换为单个提示字符串
    const fullPrompt = messages.map(msg => `${msg.role}: ${msg.content}`).join('\n');

    // 准备请求数据
    const requestData = {
      model: 'qwen3:0.6b', // 使用Qwen 0.6B模型
      prompt: fullPrompt, // 使用prompt参数而不是messages
      stream: false,
      options: {
        temperature: 0.7,
        top_p: 0.9,
        max_tokens: 2000 // 增加最大令牌数以支持更长的响应
      }
    };

    // 记录请求调试信息
      if (typeof window !== 'undefined' && window.logAIDebug) {
        window.logAIDebug('request', requestData, 'http://localhost:11434/api/generate', 'POST');
      }

    // 调用Ollama API
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestData)
    });

    if (!response.ok) {
      const errorData = {
        status: response.status,
        statusText: response.statusText,
        url: 'http://localhost:11434/api/generate'
      };
      logDebug('error', errorData, 'http://localhost:11434/api/generate', 'POST', response.status);
      
      // 返回结构化错误响应而不是抛出异常
      return {
        success: false,
        content: '',
        error: `Ollama API请求失败: ${response.status} ${response.statusText}`,
        type: assistantId,
        timestamp: new Date().toISOString(),
        suggestions: ['检查Ollama服务状态', '确认Qwen模型已安装', '重试您的请求']
      };
    }

    const data = await response.json();
    
    // 记录响应调试信息
      if (typeof window !== 'undefined' && window.logAIDebug) {
        window.logAIDebug('response', data, 'http://localhost:11434/api/generate', 'POST', response.status);
      }
    
    // 检查响应结构
    if (!data.response) {
      const errorData = {
        error: 'Ollama API返回的响应格式不正确',
        receivedData: data
      };
      logDebug('error', errorData, 'http://localhost:11434/api/generate', 'POST');
      
      // 返回结构化错误响应而不是抛出异常
      return {
        success: false,
        content: '',
        error: 'Ollama API返回的响应格式不正确',
        type: assistantId,
        timestamp: new Date().toISOString(),
        suggestions: ['检查Ollama服务状态', '确认Qwen模型已安装', '重试您的请求']
      };
    }

    // 根据助手类型生成建议
    const suggestions = generateSuggestions(prompt, assistantId);

    // 返回结构化成功响应
    return {
      success: true,
      content: data.response,
      type: assistantId,
      timestamp: new Date().toISOString(),
      suggestions
    };
  } catch (error) {
    console.error('调用Qwen模型时出错:', error);
    
    // 记录错误调试信息
    if (typeof window !== 'undefined' && window.logAIDebug) {
      window.logAIDebug('error', {
        message: error instanceof Error ? error.message : '未知错误',
        stack: error instanceof Error ? error.stack : undefined,
        prompt: prompt.substring(0, 100) + (prompt.length > 100 ? '...' : ''),
        assistantId
      }, 'http://localhost:11434/api/generate', 'POST');
    }
    
    // 返回结构化错误响应
    return {
      success: false,
      content: '',
      error: error instanceof Error ? error.message : 'Ollama API连接失败',
      type: assistantId,
      timestamp: new Date().toISOString(),
      suggestions: ['检查Ollama服务是否运行在localhost:11434', '确认Qwen模型已安装', '重试您的请求']
    };
  }
}

/**
 * 根据用户输入和助手类型生成建议
 * @param prompt 用户输入
 * @param assistantId 助手ID
 * @returns 建议列表
 */
export function generateSuggestions(prompt: string, assistantId: string): string[] {
  const assistant = AI_ASSISTANTS[assistantId];
  if (!assistant) return [];

  // 根据助手类型和用户输入生成不同的建议
  switch (assistantId) {
    case 'productivity-coach':
      if (prompt.includes('计划') || prompt.includes('安排')) {
        return [
          '帮我制定今天的具体计划',
          '我想学习番茄工作法',
          '如何设置优先级？',
          '我想跟踪我的时间使用情况'
        ];
      } else if (prompt.includes('效率') || prompt.includes('专注')) {
        return [
          '分析我的工作效率',
          '如何减少工作中的干扰？',
          '推荐一些效率工具',
          '帮我建立工作习惯'
        ];
      }
      return [
        '我需要更好的时间管理',
        '如何设定有效目标？',
        '帮我分析工作习惯',
        '推荐效率提升方法'
      ];

    case 'emotion-companion':
      if (prompt.includes('焦虑') || prompt.includes('压力')) {
        return [
          '教我一些呼吸练习',
          '我想学习冥想',
          '如何处理工作压力？',
          '给我一些放松技巧'
        ];
      } else if (prompt.includes('情绪') || prompt.includes('心情')) {
        return [
          '分析我的情绪数据',
          '如何改善心情？',
          '教我情绪调节技巧',
          '我需要心理健康建议'
        ];
      }
      return [
        '我最近感到压力很大',
        '如何改善睡眠质量？',
        '给我一些积极思考的建议',
        '我想学习正念练习'
      ];

    case 'creative-partner':
      if (prompt.includes('创意') || prompt.includes('想法')) {
        return [
          '帮我头脑风暴新想法',
          '如何进行创新思考？',
          '给我一些写作灵感',
          '教我解决问题的新方法'
        ];
      } else if (prompt.includes('问题') || prompt.includes('解决')) {
        return [
          '帮我分析一个问题',
          '如何找到问题根源？',
          '给我一些解决方案',
          '教我评估不同方案'
        ];
      }
      return [
        '我需要新的创意',
        '如何进行头脑风暴？',
        '给我创新建议',
        '教我创意思维'
      ];

    case 'data-analyst':
      return [
        '分析我的工作效率数据',
        '帮我预测趋势',
        '生成一份报告',
        '给我一些数据洞察'
      ];

    case 'wellness-advisor':
      return [
        '制定健康计划',
        '推荐一些营养建议',
        '帮我规划运动',
        '改善睡眠质量'
      ];

    default:
      return assistant.expertise.map(skill => `我需要${skill}方面的帮助`);
  }
}

/**
 * 保存对话历史到本地存储
 * @param conversation 对话历史对象
 */
export function saveConversationHistory(conversation: ConversationHistory): void {
  try {
    // 获取现有的对话历史
    const existingHistory = getConversationHistory();
    
    // 确保对话包含完整的上下文信息
    const completeConversation: ConversationHistory = {
      ...conversation,
      // 确保所有消息都有正确的角色和内容
      messages: conversation.messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }))
    };
    
    // 检查是否已存在相同ID的对话
    const existingIndex = existingHistory.findIndex(conv => conv.id === conversation.id);
    
    if (existingIndex >= 0) {
      // 更新现有对话
      existingHistory[existingIndex] = completeConversation;
    } else {
      // 添加新对话
      existingHistory.unshift(completeConversation); // 新对话放在最前面
    }
    
    // 限制历史记录数量，最多保存50条
    const limitedHistory = existingHistory.slice(0, 50);
    
    // 保存到本地存储
    localStorage.setItem(CONVERSATION_HISTORY_KEY, JSON.stringify(limitedHistory));
    console.log('对话历史已保存到本地存储，对话ID:', conversation.id);
  } catch (error) {
    console.error('保存对话历史失败:', error);
  }
}

/**
 * 从本地存储获取对话历史
 * @returns 对话历史数组
 */
export function getConversationHistory(): ConversationHistory[] {
  try {
    const historyJson = localStorage.getItem(CONVERSATION_HISTORY_KEY);
    if (!historyJson) return [];
    
    const history = JSON.parse(historyJson) as ConversationHistory[];
    
    // 确保每个对话都有完整的上下文信息
    const validatedHistory = history.map(conversation => ({
      ...conversation,
      // 确保所有消息都有正确的角色和内容
      messages: conversation.messages.map(msg => ({
        role: msg.role || 'user', // 默认为用户消息
        content: msg.content || '' // 确保内容不为空
      }))
    }));
    
    console.log('已从本地存储加载对话历史，对话数量:', validatedHistory.length);
    return validatedHistory || [];
  } catch (error) {
    console.error('获取对话历史失败:', error);
    return [];
  }
}

/**
 * 删除指定的对话历史
 * @param conversationId 对话ID
 */
export function deleteConversationHistory(conversationId: string): void {
  try {
    const existingHistory = getConversationHistory();
    const filteredHistory = existingHistory.filter(conv => conv.id !== conversationId);
    localStorage.setItem(CONVERSATION_HISTORY_KEY, JSON.stringify(filteredHistory));
  } catch (error) {
    console.error('删除对话历史失败:', error);
  }
}

/**
 * 清空所有对话历史
 */
export function clearConversationHistory(): void {
  try {
    localStorage.removeItem(CONVERSATION_HISTORY_KEY);
  } catch (error) {
    console.error('清空对话历史失败:', error);
  }
}

/**
 * 生成对话标题（基于第一条用户消息）
 * @param messages 消息数组
 * @returns 对话标题
 */
export function generateConversationTitle(messages: Array<{ role: string; content: string }>): string {
  // 找到第一条用户消息
  const firstUserMessage = messages.find(msg => msg.role === 'user');
  if (!firstUserMessage) return '新对话';
  
  // 截取前30个字符作为标题
  const title = firstUserMessage.content.substring(0, 30);
  return title.length < firstUserMessage.content.length ? title + '...' : title;
}

/**
 * 检查Ollama服务是否可用
 * @returns 是否可用
 */
export async function checkOllamaAvailability(): Promise<boolean> {
  try {
    const response = await fetch('http://localhost:11434/api/tags', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      return false;
    }

    const data = await response.json();
    
    // 检查是否有Qwen模型
    return data.models && data.models.some((model: any) => model.name.includes('qwen'));
  } catch (error) {
    console.error('检查Ollama可用性时出错:', error);
    return false;
  }
}

/**
 * 获取可用的模型列表
 * @returns 模型列表
 */
export async function getAvailableModels(): Promise<string[]> {
  try {
    const response = await fetch('http://localhost:11434/api/tags', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`获取模型列表失败: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    // 返回所有模型名称
    return data.models ? data.models.map((model: any) => model.name) : [];
  } catch (error) {
    console.error('获取模型列表时出错:', error);
    return [];
  }
}