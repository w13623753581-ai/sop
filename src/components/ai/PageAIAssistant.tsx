/**
 * 页面AI助手组件 - 为各个页面提供AI提醒和问答功能
 */

import React, { useState, useEffect, useRef } from 'react';
import { Bot, MessageSquare, Lightbulb, Send, X, RefreshCw, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { 
  pageAIIntegrationService, 
  PageData, 
  PageType, 
  AIQA 
} from '../../services/PageAIIntegrationService';
import { isModuleAIEnabled } from '../settings/AISettings';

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
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'reminders' | 'qa'>('qa');
  const [reminders, setReminders] = useState<AIReminder[]>([]);
  const [isLoadingReminders, setIsLoadingReminders] = useState<boolean>(false);
  const [selectedReminder, setSelectedReminder] = useState<AIReminder | null>(null);
  const [reminderSearchTerm, setReminderSearchTerm] = useState<string>('');
  const [qaSearchTerm, setQaSearchTerm] = useState<string>('');
  const [qaHistory, setQaHistory] = useState<AIQA[]>([]);
  const [question, setQuestion] = useState<string>('');
  const [isLoadingQA, setIsLoadingQA] = useState<boolean>(false);
  const [isAIEnabled, setIsAIEnabled] = useState<boolean>(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 初始化加载数据
  useEffect(() => {
    // 检查AI功能是否启用
    const aiEnabled = isModuleAIEnabled('aiAssistant');
    setIsAIEnabled(aiEnabled);
    
    loadQAHistory();
    loadReminders();
  }, [pageType]);

  // 加载提醒数据
  const loadReminders = async () => {
    if (!isAIEnabled) return;
    
    setIsLoadingReminders(true);
    try {
      const generatedReminders = await pageAIIntegrationService.generatePageReminders({
        pageType,
        pageData,
        userContext
      });
      setReminders(generatedReminders);
    } catch (error) {
      console.error('加载AI提醒失败:', error);
      setReminders([]);
    } finally {
      setIsLoadingReminders(false);
    }
  };

  // 重新生成提醒
  const refreshReminders = async () => {
    // 清除缓存
    pageAIIntegrationService.invalidateCache(pageType);
    // 重新加载提醒
    await loadReminders();
  };

  // 滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [qaHistory]);

  /**
   * 加载问答历史
   */
  const loadQAHistory = () => {
    const savedHistory = pageAIIntegrationService.getPageQAHistory(pageType);
    setQaHistory(savedHistory);
  };

  /**
   * 提交问题
   */
  const submitQuestion = async () => {
    if (!question.trim()) return;
    
    if (!isAIEnabled) {
      console.warn('AI功能已禁用，无法回答问题');
      // 添加一个提示回答
      const aiDisabledQA: AIQA = {
        id: `qa-${Date.now()}`,
        question,
        answer: 'AI功能已禁用，无法回答您的问题。请在设置中开启AI功能后重试。',
        context: {},
        timestamp: new Date().toISOString(),
        pageType
      };
      setQaHistory(prev => [...prev, aiDisabledQA]);
      setQuestion('');
      return;
    }
    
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
            onClick={() => setIsOpen(false)}
            className="p-1 rounded hover:bg-white hover:bg-opacity-20 transition-colors"
            title="关闭"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 内容区域 */}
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
          提醒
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
        <div className="flex flex-col h-96">
          {/* 提醒头部 */}
          <div className="p-4 border-b border-gray-200 flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Lightbulb className="w-4 h-4 text-yellow-500" />
              <h3 className="font-medium text-sm">AI提醒</h3>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={refreshReminders}
                disabled={isLoadingReminders}
                className="p-1 rounded hover:bg-gray-100 transition-colors disabled:opacity-50"
                title="刷新提醒"
              >
                {isLoadingReminders ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <RefreshCw className="w-3 h-3" />
                )}
              </button>
            </div>
          </div>

          {/* 搜索栏 */}
          <div className="p-4 border-b border-gray-200">
            <input
              type="text"
              value={reminderSearchTerm}
              onChange={(e) => setReminderSearchTerm(e.target.value)}
              placeholder="搜索提醒..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>

          {/* 提醒列表 */}
          <div className="flex-1 p-4 overflow-y-auto">
            {isLoadingReminders ? (
              <div className="text-center py-8 text-gray-500">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-2"></div>
                <p>正在生成提醒...</p>
              </div>
            ) : reminders.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Lightbulb className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                <p>暂无提醒</p>
                <p className="text-xs mt-1">AI将基于当前页面数据为您生成提醒</p>
                <button
                  onClick={refreshReminders}
                  className="mt-3 px-4 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600 text-sm"
                >
                  生成提醒
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {reminders
                  .filter(reminder => {
                    if (!reminderSearchTerm) return true;
                    const searchLower = reminderSearchTerm.toLowerCase();
                    return (
                      reminder.title.toLowerCase().includes(searchLower) ||
                      reminder.content.toLowerCase().includes(searchLower) ||
                      reminder.type.toLowerCase().includes(searchLower)
                    );
                  })
                  .map((reminder) => {
                    const priorityColor = {
                      high: 'bg-red-100 text-red-800',
                      medium: 'bg-yellow-100 text-yellow-800',
                      low: 'bg-green-100 text-green-800'
                    };

                    return (
                      <div
                        key={reminder.id}
                        className={`reminder-card p-3 rounded-lg border border-gray-200 hover:shadow-md transition-shadow cursor-pointer ${
                          selectedReminder?.id === reminder.id ? 'ring-2 ring-blue-500' : ''
                        }`}
                        onClick={() => setSelectedReminder(reminder)}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <h4 className="font-medium text-sm">{reminder.title}</h4>
                              <span className={`text-xs px-1.5 py-0.5 rounded-full ${priorityColor[reminder.priority]}`}>
                                {reminder.priority === 'high' ? '高' : 
                                 reminder.priority === 'medium' ? '中' : '低'}优先级
                              </span>
                            </div>
                            <p className="text-xs text-gray-600 mb-2 line-clamp-2">{reminder.content}</p>
                            <div className="flex items-center space-x-2 text-xs text-gray-500">
                              <span>{new Date(reminder.timestamp).toLocaleString()}</span>
                              <span>{reminder.type}</span>
                              {reminder.actionable && (
                                <span className="text-blue-500">可操作</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          {/* 提醒详情 */}
          {selectedReminder && (
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-medium text-sm">提醒详情</h3>
                <button
                  onClick={() => setSelectedReminder(null)}
                  className="p-1 rounded hover:bg-gray-200 transition-colors"
                  title="关闭详情"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
              <div className="space-y-2 text-sm">
                <div>
                  <strong>标题：</strong>{selectedReminder.title}
                </div>
                <div>
                  <strong>内容：</strong>
                  <p className="mt-1 whitespace-pre-wrap">{selectedReminder.content}</p>
                </div>
                <div>
                  <strong>优先级：</strong>
                  <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs ${
                    selectedReminder.priority === 'high' ? 'bg-red-100 text-red-800' :
                    selectedReminder.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {selectedReminder.priority === 'high' ? '高' :
                     selectedReminder.priority === 'medium' ? '中' : '低'}
                  </span>
                </div>
                <div>
                  <strong>类型：</strong>{selectedReminder.type}
                </div>
                <div>
                  <strong>可操作：</strong>{selectedReminder.actionable ? '是' : '否'}
                </div>
                {selectedReminder.actions && selectedReminder.actions.length > 0 && (
                  <div>
                    <strong>建议操作：</strong>
                    <ul className="mt-1 list-disc list-inside space-y-1">
                      {selectedReminder.actions.map((action, index) => (
                        <li key={index} className="text-xs">{action}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="text-xs text-gray-500 mt-2">
                  生成时间：{new Date(selectedReminder.timestamp).toLocaleString()}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 问答标签页 */}
      {activeTab === 'qa' && (
        <div className="flex flex-col h-96">
          {/* 问答历史头部 */}
          <div className="p-4 border-b border-gray-200 flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <MessageSquare className="w-4 h-4 text-blue-500" />
              <h3 className="font-medium text-sm">问答历史</h3>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  setQaHistory([]);
                }}
                disabled={qaHistory.length === 0}
                className="p-1 rounded hover:bg-gray-100 transition-colors disabled:opacity-50 text-xs"
                title="清空历史记录"
              >
                清空
              </button>
            </div>
          </div>

          {/* 搜索栏 */}
          <div className="p-4 border-b border-gray-200">
            <input
              type="text"
              value={qaSearchTerm}
              onChange={(e) => setQaSearchTerm(e.target.value)}
              placeholder="搜索问答历史..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>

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
                {qaHistory
                  .filter(qa => {
                    if (!qaSearchTerm) return true;
                    const searchLower = qaSearchTerm.toLowerCase();
                    return (
                      qa.question.toLowerCase().includes(searchLower) ||
                      qa.answer.toLowerCase().includes(searchLower)
                    );
                  })
                  .map((qa) => (
                    <div key={qa.id} className="space-y-2">
                      <div className="flex items-start space-x-2">
                        <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                          <span className="text-xs text-blue-600 font-medium">您</span>
                        </div>
                        <div className="flex-1 bg-gray-100 rounded-lg p-2">
                          <p className="text-sm text-gray-900">{qa.question}</p>
                        </div>
                        <button
                          onClick={() => {
                            setQaHistory(prev => prev.filter(item => item.id !== qa.id));
                          }}
                          className="p-1 rounded hover:bg-gray-100 transition-colors text-xs"
                          title="删除这条记录"
                        >
                          <X className="w-3 h-3" />
                        </button>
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
                                code: ({node, ...props}) => 
                                  <code className="bg-gray-200 px-1 py-0.5 rounded text-sm" {...props} />,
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
    </div>
  );
};

export default PageAIAssistant;