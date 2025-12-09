import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: string;
  path: string;
  badge?: string;
}

interface SidebarProps {
  isCollapsed?: boolean;
  onToggle?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed = false, onToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();

  // 导航菜单项
  const mainNavItems: NavItem[] = [
    { id: 'home', label: '首页', icon: '🏠', path: '/home' },
    { id: 'dashboard', label: '概览', icon: '📊', path: '/dashboard' },
    { id: 'calendar', label: '日历', icon: '📅', path: '/calendar' },
    { id: 'tasks', label: '任务管理', icon: '🎯', path: '/tasks' },
    { id: 'emotions', label: '情绪监测', icon: '🧠', path: '/emotions' },
    { id: 'pomodoro', label: '番茄钟', icon: '⏰', path: '/pomodoro' },
    { id: 'ai-chat', label: 'AI助手', icon: '💬', path: '/ai-assistant' },
    { id: 'system-demo', label: '智能系统演示', icon: '⚡', path: '/system-demo' },
  ];

  const advancedFeatures: NavItem[] = [
    { id: 'letter-future', label: '给未来的一封信', icon: '📧', path: '/future-letter' },
    { id: 'life-map', label: '人生地图', icon: '🗺️', path: '/life-map' },
    { id: 'social', label: '社交网络', icon: '👥', path: '/social' },
  ];

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <div className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-title">
          <span className="sidebar-icon">⚡</span>
          {!isCollapsed && (
            <div>
              <h1>SOP 智能交互界面</h1>
              <small>v2.0.0 - AI驱动</small>
            </div>
          )}
        </div>
        <button className="sidebar-toggle" onClick={onToggle}>
          {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>
      
      <div className="sidebar-content">
        <div className="nav-section">
          {!isCollapsed && <h3>核心功能</h3>}
          {mainNavItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
              onClick={() => handleNavigation(item.path)}
              title={isCollapsed ? item.label : undefined}
            >
              <span className="nav-icon">{item.icon}</span>
              {!isCollapsed && <span>{item.label}</span>}
              {!isCollapsed && item.badge && <span className="nav-badge">{item.badge}</span>}
            </button>
          ))}
        </div>
        
        <div className="nav-section">
          {!isCollapsed && <h3>高级功能</h3>}
          {advancedFeatures.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
              onClick={() => handleNavigation(item.path)}
              title={isCollapsed ? item.label : undefined}
            >
              <span className="nav-icon">{item.icon}</span>
              {!isCollapsed && <span>{item.label}</span>}
              {!isCollapsed && item.badge && <span className="nav-badge">{item.badge}</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;