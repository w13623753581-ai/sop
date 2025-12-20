import { EventEmitter } from '../utils/EventEmitter.js';

export class IntentProcessor extends EventEmitter {
  constructor() {
    super();
    this.intentPatterns = new Map();
    this.entityExtractors = new Map();
    this.contextAnalyzers = new Map();
    this.intentCache = new Map();
    this.confidenceThreshold = 0.7;
    this.maxCacheSize = 1000;
    
    this.initializeIntentPatterns();
    this.initializeEntityExtractors();
    this.initializeContextAnalyzers();
  }

  initializeIntentPatterns() {
    // 任务管理相关意图
    this.intentPatterns.set('task_management', {
      patterns: [
        // 创建任务
        {
          regex: /(创建|添加|新建|安排|计划)(一个|个|项)?(任务|工作|事项|活动|计划)/i,
          intent: 'create_task',
          confidence: 0.9,
          entities: ['task_name', 'task_description', 'deadline', 'priority']
        },
        // 查询任务
        {
          regex: /(查看|查询|显示|列出|获取)(我的|全部|所有)?(任务|工作|事项|待办)/i,
          intent: 'list_tasks',
          confidence: 0.9,
          entities: ['task_status', 'time_range', 'category']
        },
        // 更新任务
        {
          regex: /(更新|修改|编辑|更改|完成|标记)(这个|那个|该)?(任务|工作|事项)/i,
          intent: 'update_task',
          confidence: 0.85,
          entities: ['task_id', 'task_status', 'task_name', 'deadline']
        },
        // 删除任务
        {
          regex: /(删除|移除|取消|清除)(这个|那个|该)?(任务|工作|事项)/i,
          intent: 'delete_task',
          confidence: 0.85,
          entities: ['task_id', 'task_name']
        }
      ]
    });

    // 提醒相关意图
    this.intentPatterns.set('reminder', {
      patterns: [
        // 设置提醒
        {
          regex: /(设置|创建|添加)(一个|个)?(提醒|闹钟|通知|提示)/i,
          intent: 'set_reminder',
          confidence: 0.9,
          entities: ['reminder_time', 'reminder_content', 'reminder_type', 'repeat_pattern']
        },
        // 查询提醒
        {
          regex: /(查看|查询|显示|列出)(我的|全部|所有)?(提醒|闹钟|通知)/i,
          intent: 'list_reminders',
          confidence: 0.9,
          entities: ['time_range', 'reminder_status']
        },
        // 取消提醒
        {
          regex: /(取消|删除|移除|关闭)(这个|那个|该)?(提醒|闹钟|通知)/i,
          intent: 'cancel_reminder',
          confidence: 0.85,
          entities: ['reminder_id', 'reminder_content']
        }
      ]
    });

    // 情绪分析相关意图
    this.intentPatterns.set('emotion', {
      patterns: [
        // 记录情绪
        {
          regex: /(记录|记录|更新)(我的|当前)?(情绪|心情|感受|状态)/i,
          intent: 'record_emotion',
          confidence: 0.9,
          entities: ['emotion_type', 'emotion_intensity', 'emotion_cause']
        },
        // 查询情绪历史
        {
          regex: /(查看|查询|显示|分析)(我的|过去)?(情绪|心情|感受)(历史|记录|趋势)?/i,
          intent: 'analyze_emotion',
          confidence: 0.85,
          entities: ['time_range', 'emotion_type']
        },
        // 情绪建议
        {
          regex: /(建议|推荐|帮助|如何)(改善|调节|管理|处理)(情绪|心情|感受)/i,
          intent: 'emotion_advice',
          confidence: 0.8,
          entities: ['emotion_type', 'situation']
        }
      ]
    });

    // AI对话相关意图
    this.intentPatterns.set('ai_chat', {
      patterns: [
        // 一般对话
        {
          regex: /(你好|嗨|hello|hi|早上好|下午好|晚上好)/i,
          intent: 'greeting',
          confidence: 0.95,
          entities: ['time_of_day']
        },
        // 提问
        {
          regex: /(什么|怎么|为什么|如何|哪里|何时|谁)(.*)/i,
          intent: 'question',
          confidence: 0.9,
          entities: ['question_type', 'question_content']
        },
        // 寻求帮助
        {
          regex: /(帮助|帮忙|支持|协助|指导)(我|一下)?/i,
          intent: 'help_request',
          confidence: 0.85,
          entities: ['help_type', 'situation']
        },
        // 建议请求
        {
          regex: /(建议|推荐|意见|想法|方案)(.*)/i,
          intent: 'suggestion_request',
          confidence: 0.8,
          entities: ['topic', 'context']
        }
      ]
    });

    // 番茄钟相关意图
    this.intentPatterns.set('pomodoro', {
      patterns: [
        // 开始番茄钟
        {
          regex: /(开始|启动|开启)(一个|个)?(番茄钟|番茄工作法|专注模式)/i,
          intent: 'start_pomodoro',
          confidence: 0.9,
          entities: ['duration', 'task_name']
        },
        // 暂停番茄钟
        {
          regex: /(暂停|停止|结束|中断)(这个|当前)?(番茄钟|专注模式)/i,
          intent: 'pause_pomodoro',
          confidence: 0.85,
          entities: []
        },
        // 查询番茄钟状态
        {
          regex: /(查看|查询|显示)(番茄钟|专注模式)(状态|进度)?/i,
          intent: 'check_pomodoro',
          confidence: 0.85,
          entities: []
        }
      ]
    });

    // 数据分析相关意图
    this.intentPatterns.set('analytics', {
      patterns: [
        // 生成报告
        {
          regex: /(生成|创建|制作|导出)(一个|个)?(报告|分析|统计|图表)/i,
          intent: 'generate_report',
          confidence: 0.85,
          entities: ['report_type', 'time_range', 'metrics']
        },
        // 查询统计
        {
          regex: /(查看|查询|显示|分析)(我的|过去)?(数据|统计|分析|趋势)/i,
          intent: 'view_analytics',
          confidence: 0.85,
          entities: ['time_range', 'metrics', 'chart_type']
        }
      ]
    });

    // 系统设置相关意图
    this.intentPatterns.set('settings', {
      patterns: [
        // 修改设置
        {
          regex: /(修改|更改|设置|调整|配置)(.*)(设置|配置|选项)/i,
          intent: 'update_settings',
          confidence: 0.8,
          entities: ['setting_name', 'setting_value']
        },
        // 查询设置
        {
          regex: /(查看|显示|查询)(我的|当前)?(设置|配置|选项)/i,
          intent: 'view_settings',
          confidence: 0.85,
          entities: ['setting_category']
        }
      ]
    });
  }

  initializeEntityExtractors() {
    // 时间实体提取器
    this.entityExtractors.set('time', {
      patterns: [
        // 相对时间
        {
          regex: /(今天|明天|后天|昨天|前天)/i,
          extractor: (match) => {
            const now = new Date();
            const dayMap = { '今天': 0, '明天': 1, '后天': 2, '昨天': -1, '前天': -2 };
            const dayOffset = dayMap[match[1]] || 0;
            const targetDate = new Date(now);
            targetDate.setDate(now.getDate() + dayOffset);
            return { type: 'date', value: targetDate.toISOString().split('T')[0], raw: match[1] };
          }
        },
        // 具体时间
        {
          regex: /(\d{1,2}):(\d{2})(:(\d{2}))?/i,
          extractor: (match) => {
            const hours = parseInt(match[1]);
            const minutes = parseInt(match[2]);
            const seconds = match[4] ? parseInt(match[4]) : 0;
            return { type: 'time', value: `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`, raw: match[0] };
          }
        },
        // 时间段
        {
          regex: /(\d+)(分钟|小时|天|周|月)(后|前)?/i,
          extractor: (match) => {
            const amount = parseInt(match[1]);
            const unit = match[2];
            const direction = match[3] || '后';
            const multiplier = direction === '前' ? -1 : 1;
            return { type: 'duration', value: { amount: amount * multiplier, unit }, raw: match[0] };
          }
        }
      ]
    });

    // 优先级实体提取器
    this.entityExtractors.set('priority', {
      patterns: [
        {
          regex: /(高|重要|紧急|critical|high)/i,
          extractor: (match) => ({ type: 'priority', value: 'high', raw: match[1] })
        },
        {
          regex: /(中|普通|normal|medium)/i,
          extractor: (match) => ({ type: 'priority', value: 'medium', raw: match[1] })
        },
        {
          regex: /(低|不重要|low)/i,
          extractor: (match) => ({ type: 'priority', value: 'low', raw: match[1] })
        }
      ]
    });

    // 情绪类型实体提取器
    this.entityExtractors.set('emotion', {
      patterns: [
        {
          regex: /(开心|高兴|快乐|愉快|兴奋|happy|joy)/i,
          extractor: (match) => ({ type: 'emotion_type', value: 'happy', raw: match[1] })
        },
        {
          regex: /(难过|悲伤|沮丧|伤心|sad|depressed)/i,
          extractor: (match) => ({ type: 'emotion_type', value: 'sad', raw: match[1] })
        },
        {
          regex: /(焦虑|紧张|担心|焦虑不安|anxious|worried)/i,
          extractor: (match) => ({ type: 'emotion_type', value: 'anxious', raw: match[1] })
        },
        {
          regex: /(愤怒|生气|恼火|愤怒|angry|mad)/i,
          extractor: (match) => ({ type: 'emotion_type', value: 'angry', raw: match[1] })
        },
        {
          regex: /(平静|放松|宁静|peaceful|calm|relaxed)/i,
          extractor: (match) => ({ type: 'emotion_type', value: 'calm', raw: match[1] })
        }
      ]
    });

    // 任务相关实体提取器
    this.entityExtractors.set('task', {
      patterns: [
        {
          regex: /(工作|任务|项目|作业|assignment|project|work)/i,
          extractor: (match) => ({ type: 'task_category', value: 'work', raw: match[1] })
        },
        {
          regex: /(学习|研究|阅读|study|learn|read)/i,
          extractor: (match) => ({ type: 'task_category', value: 'study', raw: match[1] })
        },
        {
          regex: /(生活|家务|购物|锻炼|life|housework|shopping|exercise)/i,
          extractor: (match) => ({ type: 'task_category', value: 'life', raw: match[1] })
        }
      ]
    });
  }

  initializeContextAnalyzers() {
    // 对话上下文分析器
    this.contextAnalyzers.set('conversation', {
      analyze: (messages, currentMessage) => {
        const context = {
          topic: this.extractTopic(messages),
          sentiment: this.analyzeSentiment(messages),
          urgency: this.analyzeUrgency(currentMessage),
          userState: this.analyzeUserState(messages)
        };
        return context;
      }
    });

    // 用户状态分析器
    this.contextAnalyzers.set('user_state', {
      analyze: (messages, userData) => {
        const recentMessages = messages.slice(-5);
        const state = {
          stressLevel: this.assessStressLevel(recentMessages),
          productivity: this.assessProductivity(recentMessages),
          emotionalState: this.assessEmotionalState(recentMessages),
          focusLevel: this.assessFocusLevel(recentMessages)
        };
        return state;
      }
    });
  }

  async processIntent(text, context = {}, options = {}) {
    try {
      // 检查缓存
      const cacheKey = this.generateCacheKey(text, context);
      if (this.intentCache.has(cacheKey)) {
        return this.intentCache.get(cacheKey);
      }

      const startTime = Date.now();
      
      // 多方法意图识别
      const results = await Promise.all([
        this.ruleBasedIntentRecognition(text, context),
        this.modelBasedIntentRecognition(text, context),
        this.embeddingBasedIntentRecognition(text, context)
      ]);

      // 融合多个方法的结果
      const fusedResult = this.fuseIntentResults(results);
      
      // 提取实体
      const entities = await this.extractEntities(text, context);
      
      // 分析上下文
      const contextAnalysis = await this.analyzeContext(text, context, entities);
      
      // 生成最终意图结果
      const intentResult = {
        intent: fusedResult.intent,
        confidence: fusedResult.confidence,
        entities: entities,
        context: contextAnalysis,
        alternatives: fusedResult.alternatives,
        processingTime: Date.now() - startTime,
        timestamp: new Date().toISOString()
      };

      // 缓存结果
      this.updateCache(cacheKey, intentResult);
      
      this.emit('intentProcessed', intentResult);
      return intentResult;
      
    } catch (error) {
      this.emit('intentProcessingFailed', { text, error });
      throw error;
    }
  }

  ruleBasedIntentRecognition(text, context) {
    const results = [];
    
    for (const [category, categoryData] of this.intentPatterns) {
      for (const pattern of categoryData.patterns) {
        const match = text.match(pattern.regex);
        if (match) {
          results.push({
            intent: pattern.intent,
            confidence: pattern.confidence,
            category: category,
            matchedPattern: pattern.regex.source,
            entities: pattern.entities
          });
        }
      }
    }

    // 按置信度排序
    results.sort((a, b) => b.confidence - a.confidence);
    
    return {
      method: 'rule_based',
      primary: results[0] || { intent: 'unknown', confidence: 0.1 },
      alternatives: results.slice(1, 3)
    };
  }

  async modelBasedIntentRecognition(text, context) {
    // 这里可以集成机器学习模型进行意图识别
    // 目前使用简化的基于关键词的识别
    const keywords = {
      'task': ['任务', '工作', '事项', 'todo', '完成'],
      'reminder': ['提醒', '闹钟', '通知', '记得', '别忘了'],
      'emotion': ['情绪', '心情', '感受', '感觉', '状态'],
      'pomodoro': ['番茄', '专注', '计时', '休息'],
      'analytics': ['分析', '统计', '报告', '数据', '图表'],
      'settings': ['设置', '配置', '选项', '调整']
    };

    let bestIntent = 'unknown';
    let bestScore = 0;
    const scores = {};

    for (const [intent, words] of Object.entries(keywords)) {
      let score = 0;
      for (const word of words) {
        if (text.includes(word)) {
          score += 0.3;
        }
      }
      scores[intent] = score;
      if (score > bestScore) {
        bestScore = score;
        bestIntent = intent;
      }
    }

    return {
      method: 'model_based',
      primary: {
        intent: bestIntent,
        confidence: Math.min(bestScore + 0.4, 1.0),
        scores: scores
      },
      alternatives: Object.entries(scores)
        .filter(([intent, score]) => intent !== bestIntent && score > 0)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 2)
        .map(([intent, score]) => ({ intent, confidence: score + 0.2 }))
    };
  }

  async embeddingBasedIntentRecognition(text, context) {
    // 简化的基于相似度的意图识别
    const intentEmbeddings = {
      'create_task': ['创建新任务', '添加工作任务', '安排计划', '制定目标'],
      'list_tasks': ['查看任务列表', '显示待办事项', '我的工作', '任务进度'],
      'set_reminder': ['设置提醒', '添加闹钟', '定时通知', '记得提醒'],
      'record_emotion': ['记录心情', '更新情绪', '今天感觉', '情绪状态'],
      'start_pomodoro': ['开始专注', '启动番茄钟', '进入专注模式', '开始计时']
    };

    let bestIntent = 'unknown';
    let bestSimilarity = 0;
    const similarities = {};

    for (const [intent, samples] of Object.entries(intentEmbeddings)) {
      let maxSimilarity = 0;
      for (const sample of samples) {
        const similarity = this.calculateSimilarity(text, sample);
        maxSimilarity = Math.max(maxSimilarity, similarity);
      }
      similarities[intent] = maxSimilarity;
      if (maxSimilarity > bestSimilarity) {
        bestSimilarity = maxSimilarity;
        bestIntent = intent;
      }
    }

    return {
      method: 'embedding_based',
      primary: {
        intent: bestIntent,
        confidence: bestSimilarity,
        similarities: similarities
      },
      alternatives: Object.entries(similarities)
        .filter(([intent, similarity]) => intent !== bestIntent && similarity > 0.3)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 2)
        .map(([intent, similarity]) => ({ intent, confidence: similarity }))
    };
  }

  calculateSimilarity(text1, text2) {
    // 简化的相似度计算
    const words1 = text1.toLowerCase().split(/\s+/);
    const words2 = text2.toLowerCase().split(/\s+/);
    
    const intersection = words1.filter(word => words2.includes(word));
    const union = [...new Set([...words1, ...words2])];
    
    return intersection.length / union.length;
  }

  fuseIntentResults(results) {
    // 融合多个方法的结果
    const allIntents = new Map();
    
    for (const result of results) {
      if (result.primary && result.primary.intent !== 'unknown') {
        const intent = result.primary.intent;
        const confidence = result.primary.confidence;
        
        if (!allIntents.has(intent)) {
          allIntents.set(intent, []);
        }
        allIntents.get(intent).push(confidence);
      }
    }

    // 计算融合置信度
    const fusedResults = [];
    for (const [intent, confidences] of allIntents) {
      const avgConfidence = confidences.reduce((a, b) => a + b, 0) / confidences.length;
      const weightedConfidence = avgConfidence * (1 + confidences.length * 0.1); // 多个方法识别的权重更高
      
      fusedResults.push({
        intent,
        confidence: Math.min(weightedConfidence, 1.0),
        methodCount: confidences.length,
        avgConfidence
      });
    }

    fusedResults.sort((a, b) => b.confidence - a.confidence);
    
    const primary = fusedResults[0] || { intent: 'unknown', confidence: 0.1 };
    const alternatives = fusedResults.slice(1);

    return {
      intent: primary.confidence >= this.confidenceThreshold ? primary.intent : 'unknown',
      confidence: primary.confidence,
      alternatives: alternatives
    };
  }

  async extractEntities(text, context) {
    const entities = [];
    
    for (const [entityType, extractor] of this.entityExtractors) {
      for (const pattern of extractor.patterns) {
        const matches = text.matchAll(new RegExp(pattern.regex, 'gi'));
        for (const match of matches) {
          try {
            const entity = pattern.extractor(match);
            entities.push(entity);
          } catch (error) {
            console.warn(`实体提取失败: ${entityType}`, error);
          }
        }
      }
    }

    // 去重和排序
    const uniqueEntities = this.deduplicateEntities(entities);
    return uniqueEntities.sort((a, b) => a.type.localeCompare(b.type));
  }

  deduplicateEntities(entities) {
    const seen = new Set();
    return entities.filter(entity => {
      const key = `${entity.type}:${entity.value}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  async analyzeContext(text, context, entities) {
    const contextAnalysis = {
      conversation: {},
      user_state: {},
      temporal: {},
      sentiment: {}
    };

    // 分析对话上下文
    if (context.conversationHistory && context.conversationHistory.length > 0) {
      const conversationAnalyzer = this.contextAnalyzers.get('conversation');
      if (conversationAnalyzer) {
        contextAnalysis.conversation = conversationAnalyzer.analyze(
          context.conversationHistory,
          text
        );
      }
    }

    // 分析用户状态
    if (context.userData) {
      const userStateAnalyzer = this.contextAnalyzers.get('user_state');
      if (userStateAnalyzer) {
        contextAnalysis.user_state = userStateAnalyzer.analyze(
          context.conversationHistory || [],
          context.userData
        );
      }
    }

    // 时间上下文分析
    contextAnalysis.temporal = this.analyzeTemporalContext(text, entities);
    
    // 情感分析
    contextAnalysis.sentiment = this.analyzeSentiment(text);

    return contextAnalysis;
  }

  analyzeTemporalContext(text, entities) {
    const temporalEntities = entities.filter(e => e.type === 'date' || e.type === 'time' || e.type === 'duration');
    
    return {
      hasTimeReference: temporalEntities.length > 0,
      timeEntities: temporalEntities,
      isScheduled: temporalEntities.some(e => e.type === 'date' || e.type === 'time'),
      isDurationBased: temporalEntities.some(e => e.type === 'duration')
    };
  }

  analyzeSentiment(text) {
    const positiveWords = ['好', '棒', '优秀', '开心', '满意', '喜欢', '不错', '很好'];
    const negativeWords = ['坏', '差', '糟糕', '难过', '失望', '讨厌', '不好', '很差'];
    
    const words = text.toLowerCase().split(/\s+/);
    
    let positiveScore = 0;
    let negativeScore = 0;
    
    for (const word of words) {
      if (positiveWords.some(pw => word.includes(pw))) {
        positiveScore++;
      }
      if (negativeWords.some(nw => word.includes(nw))) {
        negativeScore++;
      }
    }
    
    const totalSentimentWords = positiveScore + negativeScore;
    if (totalSentimentWords === 0) {
      return { score: 0, label: 'neutral', confidence: 0.5 };
    }
    
    const sentimentScore = (positiveScore - negativeScore) / totalSentimentWords;
    
    let label, confidence;
    if (sentimentScore > 0.3) {
      label = 'positive';
      confidence = sentimentScore;
    } else if (sentimentScore < -0.3) {
      label = 'negative';
      confidence = Math.abs(sentimentScore);
    } else {
      label = 'neutral';
      confidence = 1 - Math.abs(sentimentScore);
    }
    
    return { score: sentimentScore, label, confidence };
  }

  extractTopic(messages) {
    // 简化的主题提取
    const recentMessages = messages.slice(-3);
    const allText = recentMessages.join(' ');
    
    const keywords = ['任务', '提醒', '情绪', '番茄钟', '分析', '设置'];
    const foundKeywords = keywords.filter(keyword => allText.includes(keyword));
    
    return foundKeywords.length > 0 ? foundKeywords[0] : 'general';
  }

  analyzeUrgency(text) {
    const urgentWords = ['紧急', '马上', '立即', '尽快', '现在', '立刻', 'urgent', 'asap'];
    const hasUrgentWords = urgentWords.some(word => text.includes(word));
    
    return hasUrgentWords ? 'high' : 'normal';
  }

  analyzeUserState(messages) {
    const recentMessages = messages.slice(-5);
    const allText = recentMessages.join(' ');
    
    return {
      engagement: this.calculateEngagement(recentMessages),
      confusion: this.detectConfusion(allText),
      satisfaction: this.assessSatisfaction(allText)
    };
  }

  calculateEngagement(messages) {
    if (messages.length === 0) return 'low';
    
    const recentLength = messages.slice(-3).join(' ').length;
    if (recentLength > 100) return 'high';
    if (recentLength > 50) return 'medium';
    return 'low';
  }

  detectConfusion(text) {
    const confusionWords = ['不懂', '不明白', '困惑', '疑问', '?', '？', '什么'];
    return confusionWords.some(word => text.includes(word));
  }

  assessSatisfaction(text) {
    const satisfactionWords = ['谢谢', '感谢', '好', '棒', '有用', 'helpful', 'good'];
    const dissatisfactionWords = ['不好', '没用', '差', '糟糕', 'bad', 'useless'];
    
    const satisfactionCount = satisfactionWords.filter(word => text.includes(word)).length;
    const dissatisfactionCount = dissatisfactionWords.filter(word => text.includes(word)).length;
    
    if (satisfactionCount > dissatisfactionCount) return 'satisfied';
    if (dissatisfactionCount > satisfactionCount) return 'dissatisfied';
    return 'neutral';
  }

  assessStressLevel(messages) {
    const stressWords = ['压力', '焦虑', '紧张', '担心', '烦恼', 'stress', 'anxious'];
    const recentText = messages.slice(-3).join(' ');
    const stressCount = stressWords.filter(word => recentText.includes(word)).length;
    
    if (stressCount >= 3) return 'high';
    if (stressCount >= 1) return 'medium';
    return 'low';
  }

  assessProductivity(messages) {
    const productiveWords = ['完成', '搞定', '进度', 'productive', 'done', 'finished'];
    const recentText = messages.slice(-3).join(' ');
    const productiveCount = productiveWords.filter(word => recentText.includes(word)).length;
    
    if (productiveCount >= 2) return 'high';
    if (productiveCount >= 1) return 'medium';
    return 'low';
  }

  assessEmotionalState(messages) {
    const positiveWords = ['开心', '高兴', '满意', 'positive', 'happy', 'good'];
    const negativeWords = ['难过', '沮丧', '失望', 'negative', 'sad', 'bad'];
    
    const recentText = messages.slice(-3).join(' ');
    const positiveCount = positiveWords.filter(word => recentText.includes(word)).length;
    const negativeCount = negativeWords.filter(word => recentText.includes(word)).length;
    
    if (positiveCount > negativeCount) return 'positive';
    if (negativeCount > positiveCount) return 'negative';
    return 'neutral';
  }

  assessFocusLevel(messages) {
    const focusWords = ['专注', '集中', '专心', 'focus', 'concentrate'];
    const distractionWords = ['分心', '走神', '打扰', 'distracted', 'interrupted'];
    
    const recentText = messages.slice(-3).join(' ');
    const focusCount = focusWords.filter(word => recentText.includes(word)).length;
    const distractionCount = distractionWords.filter(word => recentText.includes(word)).length;
    
    if (focusCount > distractionCount) return 'high';
    if (distractionCount > focusCount) return 'low';
    return 'medium';
  }

  generateCacheKey(text, context) {
    const contextStr = JSON.stringify(context);
    return `${text}:${this.hash(contextStr)}`;
  }

  updateCache(key, value) {
    if (this.intentCache.size >= this.maxCacheSize) {
      const firstKey = this.intentCache.keys().next().value;
      this.intentCache.delete(firstKey);
    }
    
    this.intentCache.set(key, value);
  }

  hash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  }

  getIntentPatterns() {
    return Array.from(this.intentPatterns.entries()).map(([category, data]) => ({
      category,
      patterns: data.patterns.map(p => ({
        intent: p.intent,
        confidence: p.confidence,
        entities: p.entities
      }))
    }));
  }

  addIntentPattern(category, pattern) {
    if (!this.intentPatterns.has(category)) {
      this.intentPatterns.set(category, { patterns: [] });
    }
    
    this.intentPatterns.get(category).patterns.push(pattern);
    this.emit('intentPatternAdded', { category, pattern });
  }

  removeIntentPattern(category, intent) {
    if (this.intentPatterns.has(category)) {
      const patterns = this.intentPatterns.get(category).patterns;
      const index = patterns.findIndex(p => p.intent === intent);
      if (index !== -1) {
        patterns.splice(index, 1);
        this.emit('intentPatternRemoved', { category, intent });
      }
    }
  }

  getStats() {
    return {
      totalPatterns: Array.from(this.intentPatterns.values()).reduce((sum, category) => sum + category.patterns.length, 0),
      totalEntityExtractors: this.entityExtractors.size,
      totalContextAnalyzers: this.contextAnalyzers.size,
      cacheSize: this.intentCache.size,
      cacheHitRate: this.calculateCacheHitRate()
    };
  }

  calculateCacheHitRate() {
    // 简化的缓存命中率计算
    return this.intentCache.size > 0 ? 0.8 : 0; // 假设80%命中率
  }

  destroy() {
    this.intentCache.clear();
    this.removeAllListeners();
  }
}