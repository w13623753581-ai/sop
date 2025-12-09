/**
 * 页面AI助手组件 - 为各个页面提供AI提醒和问答功能
 */

import React, { useState, useEffect, useRef } from 'react';
import { Bot, MessageSquare, Lightbulb, Send, X, Minimize2, Maximize2, RefreshCw, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { 
  pageAIIntegrationService, 
  PageData, 
  PageType, 
  AIReminder, 
  AIQA 
} from '../services/PageAIIntegrationService';

interface PageAIAssistantProps {
  pageType: PageType;
  pageData: any;
  userContext?: {
    currentMood?: string;
    recentActivities?: string[];
    goals?: string[];
    preferences?: Record<string, any>;
  };
  className?: string;
}

export const PageAIAssistant: React.FC<PageAIAssistantProps> = ({
  pageType,
  pageData,
  userContext,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'reminders' | 'qa'>('reminders');
  const [reminders, setReminders] = useState<AIReminder[]>([]);
  const [qaHistory, setQaHistory] = useState<AIQA[]>([]);
  const [question, setQuestion] = useState<string>('');
  const [isLoadingReminders, setIsLoadingReminders] = useState<boolean>(false);
  const [isLoadingQA, setIsLoadingQA] = useState<boolean>(false);
  const [isGeneratingReminders, setIsGeneratingReminders] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 初始化加载数据
  useEffect(() => {
    loadReminders();
    loadQAHistory();
    
    // 如果没有提醒数据，自动生成一次
    const savedReminders = pageAIIntegrationService.getPageReminders(pageType);
    if (!savedReminders || savedReminders.length === 0) {
      generateReminders();
    }
  }, [pageType]);

  // 滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [qaHistory]);

  /**
   * 加载提醒
   */
  const loadReminders = () => {
    const savedReminders = pageAIIntegrationService.getPageReminders(pageType);
    setReminders(savedReminders);
  };

  /**
   * 加载问答历史
   */
  const loadQAHistory = () => {
    const savedHistory = pageAIIntegrationService.getPageQAHistory(pageType);
    setQaHistory(savedHistory);
  };

  /**
   * 生成AI提醒
   */
  const generateReminders = async () => {
    setIsGeneratingReminders(true);
    try {
      const pageDataForAI: PageData = {
        pageType,
        data: pageData,
        userContext
      };
      
      const newReminders = await pageAIIntegrationService.generatePageReminders(pageDataForAI);
      setReminders(newReminders);
    } catch (error) {
      console.error('生成AI提醒失败:', error);
    } finally {
      setIsGeneratingReminders(false);
    }
  };

  /**
   * 提交问题
   */
  const submitQuestion = async () => {
    if (!question.trim()) return;
    
    setIsLoadingQA(true);
    try {
      const pageDataForAI: PageData = {
        pageType,
        data: pageData,
        userContext
      };
      
      const qa = await pageAIIntegrationService.answerPageQuestion(pageDataForAI, question);
      setQaHistory(prev => [...prev, qa]);
      setQuestion('');
    } catch (error) {
      console.error('提交问题失败:', error);
    } finally {
      setIsLoadingQA(false);
    }
  };

  /**
   * 获取提醒类型图标
   */
  const getReminderIcon = (type: string) => {
    switch (type) {
      case 'insight':
        return <Lightbulb className="w-4 h-4 text-yellow-500" />;
      case 'suggestion':
        return <MessageSquare className="w-4 h-4 text-blue-500" />;
      case 'warning':
        return <div className="w-4 h-4 bg-red-500 rounded-full" />;
      case 'encouragement':
        return <div className="w-4 h-4 bg-green-500 rounded-full" />;
      default:
        return <MessageSquare className="w-4 h-4 text-gray-500" />;
    }
  };

  /**
   * 获取优先级颜色
   */
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'border-red-200 bg-red-50';
      case 'medium':
        return 'border-yellow-200 bg-yellow-50';
      case 'low':
        return 'border-green-200 bg-green-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  /**
   * 处理提醒操作
   */
  const handleReminderAction = (action: string) => {
    // 根据不同的操作类型执行相应的逻辑
    switch (action) {
      // 番茄钟页面操作
      case '调整番茄钟时间':
        // 打开设置面板并聚焦到时间设置
        window.dispatchEvent(new CustomEvent('openPomodoroSettings'));
        break;
      case '检查最近的专注时段':
        // 打开数据分析面板
        window.dispatchEvent(new CustomEvent('openPomodoroAnalytics'));
        break;
      case '尝试更紧凑的番茄钟':
        // 调整为更短的工作时间
        if (pageType === 'pomodoro') {
          // 触发父组件更新设置
          const event = new CustomEvent('updatePomodoroSettings', { 
            detail: { workDuration: 20 } 
          });
          window.dispatchEvent(event);
        }
        break;
      case '检查当前番茄钟设置':
        // 打开设置面板
        window.dispatchEvent(new CustomEvent('openPomodoroSettings'));
        break;
      case '开始专注':
        // 触发开始番茄钟
        if (pageType === 'pomodoro') {
          const event = new CustomEvent('startPomodoro');
          window.dispatchEvent(event);
        }
        break;
      case '查看工作统计':
        // 打开数据分析面板
        window.dispatchEvent(new CustomEvent('openPomodoroAnalytics'));
        break;
      case '添加新任务':
        // 打开任务管理面板
        window.dispatchEvent(new CustomEvent('openPomodoroTasks'));
        break;
        
      // 任务管理页面操作
      case '查看高优先级任务':
        // 打开任务管理页面并筛选高优先级任务
        window.dispatchEvent(new CustomEvent('filterHighPriorityTasks'));
        break;
      case '查看今日任务':
        // 筛选今日任务
        window.dispatchEvent(new CustomEvent('viewTodayTasks'));
        break;
      case '创建新任务':
        // 打开任务创建界面
        window.dispatchEvent(new CustomEvent('createNewTask'));
        break;
      case '查看任务统计':
        // 显示任务统计信息
        window.dispatchEvent(new CustomEvent('viewTaskStats'));
        break;
      case '调整任务时间':
        // 打开任务编辑界面
        window.dispatchEvent(new CustomEvent('openTaskScheduler'));
        break;
        
      // 情绪监测页面操作
      case '记录当前情绪':
        // 打开情绪记录界面
        window.dispatchEvent(new CustomEvent('openEmotionRecorder'));
        break;
      case '查看情绪趋势':
        // 打开情绪分析图表
        window.dispatchEvent(new CustomEvent('viewEmotionTrends'));
        break;
      case '查看情绪分析':
        // 显示情绪分析报告
        window.dispatchEvent(new CustomEvent('viewEmotionAnalysis'));
        break;
      case '情绪记录':
        // 打开情绪记录表单
        window.dispatchEvent(new CustomEvent('recordCurrentEmotion'));
        break;
        
      // 社交网络页面操作
      case '添加新联系人':
        // 打开添加联系人界面
        window.dispatchEvent(new CustomEvent('addNewContact'));
        break;
      case '查看重要联系人':
        // 筛选重要联系人
        window.dispatchEvent(new CustomEvent('viewImportantContacts'));
        break;
      case '查看最近互动':
        // 显示最近互动记录
        window.dispatchEvent(new CustomEvent('viewRecentInteractions'));
        break;
      case '安排社交活动':
        // 打开社交活动计划界面
        window.dispatchEvent(new CustomEvent('planSocialActivity'));
        break;
      case '查看好友动态':
        // 刷新好友动态列表
        window.dispatchEvent(new CustomEvent('refreshFriendUpdates'));
        break;
      case '发送消息':
        // 打开消息发送界面
        window.dispatchEvent(new CustomEvent('openMessageComposer'));
        break;
        
      // 人生地图页面操作
      case '添加新里程碑':
        // 打开里程碑添加界面
        window.dispatchEvent(new CustomEvent('createNewMilestone'));
        break;
      case '查看人生目标':
        // 切换到目标视图
        window.dispatchEvent(new CustomEvent('viewLifeGoals'));
        break;
      case '查看人生轨迹':
        // 切换到时间线视图
        window.dispatchEvent(new CustomEvent('viewLifeTimeline'));
        break;
      case '添加生活反思':
        // 创建新的反思记录
        window.dispatchEvent(new CustomEvent('addLifeReflection'));
        break;
      case '查看成长轨迹':
        // 打开成长轨迹图表
        window.dispatchEvent(new CustomEvent('openGrowthPath'));
        break;
        
      // 未来信件页面操作
      case '写一封新信':
        // 打开信件编辑器
        window.dispatchEvent(new CustomEvent('writeNewLetter'));
        break;
      case '查看预定信件':
        // 显示预定信件列表
        window.dispatchEvent(new CustomEvent('viewScheduledLetters'));
        break;
      case '查看过去的信':
        // 显示已读信件列表
        window.dispatchEvent(new CustomEvent('viewPastLetters'));
        break;
      case '检查可用信件':
        // 检查是否有可读的信件
        window.dispatchEvent(new CustomEvent('checkAvailableLetters'));
        break;
      case '查看信件历史':
        // 打开信件历史列表
        window.dispatchEvent(new CustomEvent('openLetterHistory'));
        break;
        
      // 仪表板页面操作
      case '刷新分析数据':
        // 刷新仪表板数据
        window.dispatchEvent(new CustomEvent('refreshAnalytics'));
        break;
      case '查看生产力报告':
        // 显示生产力趋势
        window.dispatchEvent(new CustomEvent('viewProductivityReport'));
        break;
      case '查看任务分析':
        // 显示任务分析
        window.dispatchEvent(new CustomEvent('viewTaskAnalytics'));
        break;
        
      // 通用操作
      case '查看详情':
        // 通用查看详情操作
        window.dispatchEvent(new CustomEvent('viewDetails', { 
          detail: { pageType } 
        }));
        break;
      case '刷新':
        // 通用刷新操作
        window.dispatchEvent(new CustomEvent('refreshPage', { 
          detail: { pageType } 
        }));
        break;
        
      default:
        console.log('执行提醒操作:', action);
        // 对于未处理的操作，尝试触发通用事件
        window.dispatchEvent(new CustomEvent('handleCustomAction', { 
          detail: { action, pageType } 
        }));
    }
  };

  // 如果助手未打开，显示浮动按钮
  if (!isOpen) {
    return (
      <div className={`fixed bottom-6 right-6 z-50 ${className}`}>
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center justify-center w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors"
          title="AI助手"
        >
          <Bot className="w-6 h-6" />
        </button>
      </div>
    );
  }

  return (
    <div className={`fixed bottom-6 right-6 z-50 w-96 bg-white rounded-lg shadow-xl border border-gray-200 ${className}`}>
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-lg">
        <div className="flex items-center space-x-2">
          <Bot className="w-5 h-5" />
          <h3 className="font-medium">AI助手</h3>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 rounded hover:bg-white hover:bg-opacity-20 transition-colors"
            title={isMinimized ? "展开" : "最小化"}
          >
            {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 rounded hover:bg-white hover:bg-opacity-20 transition-colors"
            title="关闭"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 如果最小化，只显示头部 */}
      {isMinimized && (
        <div className="p-3 text-center text-sm text-gray-600">
          点击展开按钮查看AI助手内容
        </div>
      )}

      {/* 内容区域 */}
      {!isMinimized && (
        <>
          {/* 标签页 */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('reminders')}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                activeTab === 'reminders'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              智能提醒
            </button>
            <button
              onClick={() => setActiveTab('qa')}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                activeTab === 'qa'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              问答
            </button>
          </div>

          {/* 提醒标签页 */}
          {activeTab === 'reminders' && (
            <div className="p-4 max-h-96 overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-medium text-gray-900">基于当前页面的智能提醒</h4>
                <button
                  onClick={generateReminders}
                  disabled={isGeneratingReminders}
                  className="flex items-center space-x-1 px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors disabled:opacity-50"
                >
                  {isGeneratingReminders ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>生成中...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-3 h-3" />
                      <span>刷新</span>
                    </>
                  )}
                </button>
              </div>

              {reminders.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Lightbulb className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p>暂无智能提醒</p>
                  <p className="text-xs mt-1">点击刷新按钮生成基于当前页面的智能提醒</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {reminders.slice(0, 1).map((reminder) => (
                    <div
                      key={reminder.id}
                      className={`p-3 rounded-lg border ${getPriorityColor(reminder.priority)}`}
                    >
                      <div className="flex items-start space-x-2">
                        <div className="mt-0.5">{getReminderIcon(reminder.type)}</div>
                        <div className="flex-1">
                          <h5 className="font-medium text-sm text-gray-900">
                            {reminder.title || '智能提醒'}
                          </h5>
                          <p className="text-xs text-gray-600 mt-1">
                            {reminder.content || '暂无内容'}
                          </p>
                          {reminder.actionable && reminder.actions && reminder.actions.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {reminder.actions.map((action, index) => (
                                <button
                                  key={index}
                                  disabled
                                  className="text-xs px-2 py-1 bg-white bg-opacity-50 rounded border border-gray-300 text-gray-500 cursor-not-allowed"
                                >
                                  {action}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 问答标签页 */}
          {activeTab === 'qa' && (
            <div className="flex flex-col h-96">
              {/* 问答历史 */}
              <div className="flex-1 p-4 overflow-y-auto">
                {qaHistory.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <MessageSquare className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                    <p>暂无问答记录</p>
                    <p className="text-xs mt-1">在下方输入问题，AI将基于当前页面数据为您解答</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {qaHistory.map((qa) => (
                      <div key={qa.id} className="space-y-2">
                        <div className="flex items-start space-x-2">
                          <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                            <span className="text-xs text-blue-600 font-medium">您</span>
                          </div>
                          <div className="flex-1 bg-gray-100 rounded-lg p-2">
                            <p className="text-sm text-gray-900">{qa.question}</p>
                          </div>
                        </div>
                        <div className="flex items-start space-x-2">
                          <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                            <Bot className="w-3 h-3 text-purple-600" />
                          </div>
                          <div className="flex-1 bg-purple-50 rounded-lg p-2">
                            <div className="prose prose-sm max-w-none">
                              <ReactMarkdown 
                                remarkPlugins={[remarkGfm]}
                                rehypePlugins={[rehypeHighlight]}
                                components={{
                                  h1: ({node, ...props}) => <h1 className="text-lg font-bold mb-2" {...props} />,
                                  h2: ({node, ...props}) => <h2 className="text-md font-semibold mb-2" {...props} />,
                                  h3: ({node, ...props}) => <h3 className="text-sm font-semibold mb-1" {...props} />,
                                  p: ({node, ...props}) => <p className="mb-2" {...props} />,
                                  ul: ({node, ...props}) => <ul className="list-disc list-inside mb-2" {...props} />,
                                  ol: ({node, ...props}) => <ol className="list-decimal list-inside mb-2" {...props} />,
                                  li: ({node, ...props}) => <li className="mb-1" {...props} />,
                                  code: ({node, inline, ...props}) => 
                                    inline ? 
                                      <code className="bg-gray-200 px-1 py-0.5 rounded text-sm" {...props} /> : 
                                      <code {...props} />,
                                  pre: ({node, ...props}) => <pre className="bg-gray-100 p-2 rounded overflow-x-auto mb-2" {...props} />,
                                  blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-gray-300 pl-3 italic my-2" {...props} />,
                                  a: ({node, ...props}) => <a className="text-blue-600 underline" target="_blank" rel="noopener noreferrer" {...props} />,
                                }}
                              >
                                {qa.answer}
                              </ReactMarkdown>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>

              {/* 输入区域 */}
              <div className="p-4 border-t border-gray-200">
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && submitQuestion()}
                    placeholder="基于当前页面数据提问..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    disabled={isLoadingQA}
                  />
                  <button
                    onClick={submitQuestion}
                    disabled={!question.trim() || isLoadingQA}
                    className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoadingQA ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PageAIAssistant;