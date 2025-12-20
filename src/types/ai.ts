// AI相关类型定义

// AI聊天类型定义
export interface AIChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant' | 'system';
  timestamp: Date;
  conversationId: string;
  metadata?: {
    model?: string;
    tokens?: number;
    processingTime?: number;
    duration?: number;
    [key: string]: any;
  };
}

export interface AIChatConversation {
  id: string;
  title: string;
  messages: AIChatMessage[];
  createdAt: string;
  updatedAt: string;
  modelId: string | null;
  context: any;
  tags: string[];
  isArchived: boolean;
  settings: {
    maxMessages: number;
    autoSave: boolean;
    enableHistory: boolean;
  };
  metadata?: {
    model?: string;
    totalMessages?: number;
    totalTokens?: number;
    [key: string]: any;
  };
}

export interface AIModelConfig {
  id: string;
  name: string;
  type: string;
  endpoint: string;
  modelName: string;
  description?: string;
  maxTokens?: number;
  temperature?: number;
  systemPrompt?: string;
  isDefault?: boolean;
  capabilities?: string[];
  createdAt: string;
}

export interface AIChatSettings {
  defaultModel: string;
  maxHistoryLength: number;
  enableContext: boolean;
  enableStreaming: boolean;
  enableFunctionCalling: boolean;
  systemPrompt?: string;
  temperature: number;
  maxTokens: number;
}

export interface AIChatAnalytics {
  totalConversations: number;
  totalMessages: number;
  averageMessagesPerConversation: number;
  mostActiveModel: string;
  totalTokensUsed: number;
  averageResponseTime: number;
  userSatisfaction: number;
  topIntents: Array<{
    intent: string;
    count: number;
    confidence: number;
  }>;
  messageTrend: Array<{
    date: string;
    messages: number;
    conversations: number;
  }>;
}

// 原有AI助手相关类型
export interface AIConversation {
  id: string;
  messages: AIMessage[];
  assistantType: 'efficiency-coach' | 'emotion-partner' | 'creative-partner' | 'data-analyst' | 'health-advisor';
  model: 'ollama' | 'openai';
  createdAt: number;
  updatedAt: number;
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}