import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { LocalDataService } from '../services/localDataService';
import { getAllConversationHistories } from '../services/AIService';

// 命令类型定义
export interface Command {
  id: string;
  type: 'page' | 'task' | 'conversation' | 'command';
  title: string;
  description?: string;
  path?: string;
  action?: () => void;
  category: string;
  icon?: string;
  keywords?: string[];
}

const CommandPalette: React.FC = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Command[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dataService = LocalDataService.getInstance();

  // 页面命令定义
  const pageCommands: Command[] = [
    { id: 'page-dashboard', type: 'page', title: '仪表板', path: '/home', category: '页面', icon: '🏠', keywords: ['dashboard', 'home', '首页'] },
    { id: 'page-tasks', type: 'page', title: '任务管理', path: '/tasks', category: '页面', icon: '🎯', keywords: ['task', '任务', 'todo'] },
    { id: 'page-calendar', type: 'page', title: '日历', path: '/calendar', category: '页面', icon: '📅', keywords: ['calendar', '日历', '日程'] },
    { id: 'page-pomodoro', type: 'page', title: '番茄钟', path: '/pomodoro', category: '页面', icon: '⏰', keywords: ['pomodoro', '番茄钟', '专注'] },
    { id: 'page-emotions', type: 'page', title: '情绪监测', path: '/emotions', category: '页面', icon: '🧠', keywords: ['emotion', '情绪', '心情'] },
    { id: 'page-ai-assistant', type: 'page', title: 'AI助手', path: '/ai-assistant', category: '页面', icon: '🤖', keywords: ['ai', '助手', '聊天'] },
    { id: 'page-future-letter', type: 'page', title: '给未来的一封信', path: '/future-letter', category: '页面', icon: '📧', keywords: ['letter', '未来', '信'] },
    { id: 'page-life-map', type: 'page', title: '人生地图', path: '/life-map', category: '页面', icon: '🗺️', keywords: ['life', '地图', '人生'] },
    { id: 'page-social-network', type: 'page', title: '社交关系管理', path: '/social-network', category: '页面', icon: '👥', keywords: ['social', '社交', '关系'] },
    { id: 'page-diary', type: 'page', title: '多年日记', path: '/diary', category: '页面', icon: '📖', keywords: ['diary', '日记', '记录'] },
    { id: 'page-finance-hub', type: 'page', title: '财务中心', path: '/finance-hub', category: '页面', icon: '💼', keywords: ['finance', '财务', '金钱'] },
    { id: 'page-fitness-center', type: 'page', title: '健身中心', path: '/fitness-center', category: '页面', icon: '💪', keywords: ['fitness', '健身', '健康'] },
    { id: 'page-learning-partner', type: 'page', title: '学习伴侣', path: '/learning-partner', category: '页面', icon: '🤝', keywords: ['learning', '学习', '伴侣'] },
    { id: 'page-wishlist', type: 'page', title: '商品愿望清单', path: '/wishlist', category: '页面', icon: '🎁', keywords: ['wishlist', '愿望', '清单'] },
    { id: 'page-creative-ideas', type: 'page', title: '创意灵感', path: '/creative-ideas', category: '页面', icon: '💡', keywords: ['creative', '创意', '灵感'] },
    { id: 'page-inbox-free', type: 'page', title: '灵感速记', path: '/inbox-free', category: '页面', icon: '📝', keywords: ['inbox', '速记', '灵感'] },
    { id: 'page-today-task', type: 'page', title: '今天页任务', path: '/today-task', category: '页面', icon: '📅', keywords: ['today', '今天', '任务'] },
    { id: 'page-reading', type: 'page', title: '阅读管理', path: '/reading', category: '页面', icon: '📚', keywords: ['reading', '阅读', '书籍'] },
    { id: 'page-habit-management', type: 'page', title: '习惯管理', path: '/habit-management', category: '页面', icon: '📈', keywords: ['habit', '习惯', '管理'] },
    { id: 'page-creative-projects', type: 'page', title: '创意验证日志', path: '/creative-projects', category: '页面', icon: '🔬', keywords: ['creative', '项目', '验证'] },
    { id: 'page-happy-things', type: 'page', title: '能量小事', path: '/happy-things', category: '页面', icon: '✨', keywords: ['happy', '能量', '小事'] },
    { id: 'page-unified-course-management', type: 'page', title: '统一课程管理', path: '/unified-course-management', category: '页面', icon: '🎓', keywords: ['course', '课程', '管理'] },
    { id: 'page-workers-task-list', type: 'page', title: '工作清单', path: '/workers-task-list', category: '页面', icon: '📋', keywords: ['work', '工作', '清单'] },
    { id: 'page-setting-planner', type: 'page', title: '设置规划器', path: '/setting-planner', category: '页面', icon: '🪑', keywords: ['setting', '设置', '规划'] },
    { id: 'page-yo-recipe', type: 'page', title: 'YO食谱', path: '/yo-recipe', category: '页面', icon: '🍳', keywords: ['recipe', '食谱', '烹饪'] },
  ];

  // 应用命令定义
  const appCommands: Command[] = [
    { id: 'cmd-toggle-theme', type: 'command', title: '切换主题', description: '在亮色和暗色主题之间切换', category: '应用', icon: '🌓', action: toggleTheme },
    { id: 'cmd-refresh-data', type: 'command', title: '刷新数据', description: '重新加载所有数据', category: '应用', icon: '🔄', action: refreshData },
    { id: 'cmd-clear-cache', type: 'command', title: '清除缓存', description: '清除本地缓存数据', category: '应用', icon: '🗑️', action: clearCache },
  ];

  // 切换主题函数
  function toggleTheme() {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', newTheme);
  }

  // 刷新数据函数
  function refreshData() {
    // 触发全局数据刷新事件
    window.dispatchEvent(new CustomEvent('refresh-data'));
  }

  // 清除缓存函数
  function clearCache() {
    // 触发清除缓存事件
    window.dispatchEvent(new CustomEvent('clear-cache'));
  }

  // 搜索函数
  const runSearch = useCallback(async (q: string) => {
    setQuery(q);
    if (!q.trim()) {
      setResults([]);
      return;
    }

    const kw = q.toLowerCase();
    const [tasks, conversations] = await Promise.all([
      dataService.getTaskData(),
      getAllConversationHistories()
    ]);

    // 转换任务数据为命令格式
    const taskCommands: Command[] = (tasks.success ? tasks.data : [])
      .filter((t: any) => `${t.title || ''}${t.description || ''}`.toLowerCase().includes(kw))
      .map((t: any) => ({
        id: `task-${t.id}`,
        type: 'task',
        title: t.title || '未命名任务',
        description: t.description || '',
        category: '任务',
        icon: '📋',
        keywords: [t.title || '', t.description || '', ...(t.tags || [])]
      }));

    // 转换对话数据为命令格式
    const conversationCommands: Command[] = conversations
      .filter(c => 
        (c.title || '').toLowerCase().includes(kw) || 
        c.messages?.some(m => (m.content || '').toLowerCase().includes(kw))
      )
      .map((c: any) => ({
        id: `conversation-${c.id}`,
        type: 'conversation',
        title: c.title || '未命名对话',
        description: c.messages?.[0]?.content || '',
        category: '对话',
        icon: '💬'
      }));

    // 过滤页面命令
    const filteredPageCommands = pageCommands.filter(p => 
      p.title.toLowerCase().includes(kw) || 
      (p.description && p.description.toLowerCase().includes(kw)) ||
      (p.keywords && p.keywords.some(k => k.toLowerCase().includes(kw)))
    );

    // 过滤应用命令
    const filteredAppCommands = appCommands.filter(cmd => 
      cmd.title.toLowerCase().includes(kw) || 
      (cmd.description && cmd.description.toLowerCase().includes(kw))
    );

    // 合并结果并排序
    const allResults = [
      ...filteredPageCommands,
      ...taskCommands,
      ...conversationCommands,
      ...filteredAppCommands
    ];

    // 根据匹配度排序
    const sortedResults = allResults.sort((a, b) => {
      // 简单的匹配度评分
      const scoreA = getMatchScore(a, kw);
      const scoreB = getMatchScore(b, kw);
      return scoreB - scoreA;
    });

    setResults(sortedResults.slice(0, 25)); // 限制结果数量
    setSelectedIndex(0); // 重置选择索引
  }, [dataService]);

  // 计算匹配度评分
  const getMatchScore = (command: Command, query: string): number => {
    let score = 0;

    // 标题完全匹配
    if (command.title.toLowerCase() === query) score += 100;
    // 标题包含查询
    else if (command.title.toLowerCase().includes(query)) score += 50;
    // 描述包含查询
    else if (command.description && command.description.toLowerCase().includes(query)) score += 30;
    // 关键词包含查询
    else if (command.keywords && command.keywords.some(k => k.toLowerCase().includes(query))) score += 20;

    // 类型权重
    if (command.type === 'page') score += 20;
    if (command.type === 'command') score += 15;
    if (command.type === 'task') score += 10;
    if (command.type === 'conversation') score += 5;

    return score;
  };

  // 执行命令
  const executeCommand = useCallback((command: Command) => {
    if (command.type === 'page' && command.path) {
      navigate(command.path);
    } else if (command.type === 'command' && command.action) {
      command.action();
    }
    setIsOpen(false);
  }, [navigate]);

  // 处理键盘导航
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < results.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : results.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (results.length > 0) {
          executeCommand(results[selectedIndex]);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        break;
      default:
        break;
    }
  }, [results, selectedIndex, executeCommand]);

  // 打开命令面板
  const openPalette = useCallback(() => {
    setIsOpen(true);
  }, []);

  // 关闭命令面板
  const closePalette = useCallback(() => {
    setIsOpen(false);
    setQuery('');
    setResults([]);
  }, []);

  // 初始化和清理事件监听
  useEffect(() => {
    // 注册热键事件
    const toggle = () => setIsOpen(prev => !prev);
    window.addEventListener('hotkey:commandPalette.toggle' as any, toggle as any);
    
    // 监听Ctrl+K快捷键
    const handleKeyPress = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyPress);

    return () => {
      window.removeEventListener('hotkey:commandPalette.toggle' as any, toggle as any);
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, []);

  // 聚焦输入框
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // 点击外部关闭
  const handleOutsideClick = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.className.includes('command-palette-overlay')) {
      closePalette();
    }
  }, [closePalette]);

  return (
    <>
      {isOpen && (
        <div 
          className="command-palette-overlay fixed inset-0 bg-black/30 z-50"
          onClick={handleOutsideClick}
        >
          <div 
            className="command-palette-container absolute left-1/2 top-24 -translate-x-1/2 w-full max-w-2xl bg-white rounded-lg shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="command-palette-header p-3 border-b">
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => runSearch(e.target.value)}
                placeholder="搜索页面/任务/对话/命令... (Ctrl+K)"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                onKeyDown={handleKeyDown}
              />
            </div>
            <div className="command-palette-content max-h-72 overflow-y-auto">
              {results.length > 0 ? (
                <>
                  {/* 按类别分组显示 */}
                  {Array.from(new Set(results.map(r => r.category))).map(category => (
                    <div key={category} className="command-category mb-4">
                      <div className="command-category-header px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        {category}
                      </div>
                      <div className="command-category-items">
                        {results
                          .filter(r => r.category === category)
                          .map((command, index) => (
                            <div
                              key={command.id}
                              className={`command-item px-4 py-3 hover:bg-gray-100 cursor-pointer transition-colors duration-150 ${
                                index === selectedIndex ? 'bg-primary/10 border-l-4 border-primary' : ''
                              }`}
                              onClick={() => executeCommand(command)}
                              onMouseEnter={() => setSelectedIndex(index)}
                            >
                              <div className="flex items-start">
                                <span className="command-item-icon text-lg mr-3 mt-0.5">
                                  {command.icon || getDefaultIcon(command.type)}
                                </span>
                                <div className="flex-1">
                                  <div className="flex items-center">
                                    <span className="command-item-title font-medium">{command.title}</span>
                                    <span className="command-item-type ml-2 text-xs text-gray-500">
                                      {command.type}
                                    </span>
                                  </div>
                                  {command.description && (
                                    <p className="command-item-description text-sm text-gray-600 mt-1">
                                      {command.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  ))}
                </>
              ) : (
                <div className="command-palette-empty px-4 py-6 text-center text-sm text-gray-500">
                  {query ? '无匹配结果' : '开始输入搜索...'}
                </div>
              )}
            </div>
            <div className="command-palette-footer p-3 border-t text-xs text-gray-500">
              <div className="flex justify-between">
                <span>使用 ↑ ↓ 键导航，Enter 执行，Esc 关闭</span>
                <span>Ctrl+K 打开/关闭</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// 获取默认图标
const getDefaultIcon = (type: string): string => {
  const iconMap: Record<string, string> = {
    page: '📄',
    task: '📋',
    conversation: '💬',
    command: '⚡'
  };
  return iconMap[type] || '❓';
};

export default CommandPalette;
