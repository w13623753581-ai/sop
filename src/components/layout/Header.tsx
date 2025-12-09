import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LocalDataService } from '@/services/localDataService';
import { getConversationHistory } from '@/services/AIService';

const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dataService = LocalDataService.getInstance();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);

  const getPageTitle = () => {
    const path = location.pathname;
    
    switch (path) {
      case '/dashboard':
        return '概览';
      case '/tasks':
        return '任务管理';
      case '/emotions':
        return '情绪监测';
      case '/pomodoro':
        return '番茄钟';
      case '/ai-assistant':
        return 'AI助手';
      case '/system-demo':
        return '智能系统演示';
      case '/future-letter':
        return '给未来的一封信';
      case '/life-map':
        return '人生地图';
      case '/social':
        return '社交网络';
      default:
        return '概览';
    }
  };

  const isAdvancedFeature = () => {
    const path = location.pathname;
    return ['/future-letter', '/life-map', '/social'].includes(path);
  };

  const toggleTheme = () => {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', newTheme);
  };

  useEffect(() => {
    const toggle = () => setPaletteOpen(prev => !prev);
    window.addEventListener('hotkey:commandPalette.toggle' as any, toggle as any);
    return () => window.removeEventListener('hotkey:commandPalette.toggle' as any, toggle as any);
  }, []);

  const runSearch = async (q: string) => {
    setQuery(q);
    if (!q.trim()) { setResults([]); return; }
    const [tasks, conversations] = await Promise.all([
      dataService.getTaskData(),
      Promise.resolve(getConversationHistory())
    ]);
    const kw = q.toLowerCase();
    const taskItems = (tasks.success ? tasks.data : []).filter((t: any) => `${t.title || ''}${t.description || ''}`.toLowerCase().includes(kw)).map((t: any) => ({ type: 'task', title: t.title || '未命名任务', data: t }));
    const convItems = conversations.filter(c => (c.title || '').toLowerCase().includes(kw) || c.messages?.some(m => (m.content || '').toLowerCase().includes(kw))).map((c: any) => ({ type: 'conversation', title: c.title || '未命名对话', data: c }));
    const pageItems = [
      { type: 'page', title: '仪表板', path: '/dashboard' },
      { type: 'page', title: '任务管理', path: '/tasks' },
      { type: 'page', title: '情绪监测', path: '/emotions' },
      { type: 'page', title: '番茄钟', path: '/pomodoro' },
      { type: 'page', title: 'AI助手', path: '/ai-assistant' }
    ].filter(p => p.title.toLowerCase().includes(kw));
    setResults([...pageItems, ...taskItems, ...convItems].slice(0, 20));
  };

  const openItem = (item: any) => {
    if (item.type === 'page') {
      navigate(item.path);
    }
    setPaletteOpen(false);
  };

  return (
    <div className="header">
      <div className="header-left">
        <h2>{getPageTitle()}</h2>
        {isAdvancedFeature() && (
          <span className="advanced-badge">高级功能</span>
        )}
      </div>

      <div className="header-right">
        <div className="system-indicator">
          <span className="indicator-dot active"></span>
          <span>智能系统运行中</span>
        </div>
        <button
          className="theme-toggle"
          onClick={toggleTheme}
        >
          🌓
        </button>
      </div>

      {paletteOpen && (
        <div className="fixed inset-0 bg-black/30 z-50" onClick={() => setPaletteOpen(false)}>
          <div className="absolute left-1/2 top-24 -translate-x-1/2 w-full max-w-2xl bg-white rounded-lg shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-3 border-b">
              <input
                value={query}
                onChange={(e) => runSearch(e.target.value)}
                placeholder="搜索页面/任务/对话... (Ctrl+K)"
                className="w-full px-3 py-2 border rounded"
              />
            </div>
            <div className="max-h-72 overflow-y-auto">
              {results.map((r, idx) => (
                <div key={idx} className="px-4 py-2 hover:bg-gray-100 cursor-pointer" onClick={() => openItem(r)}>
                  <span className="text-xs text-gray-500 mr-2">{r.type}</span>
                  <span className="text-sm">{r.title}</span>
                </div>
              ))}
              {results.length === 0 && (
                <div className="px-4 py-6 text-sm text-gray-500">无结果</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Header;