import React, { useState, useEffect } from 'react';
import './FutureLetterUI.css';
import { getData, saveData } from '../features/social/utils/DataStoreAccess.js';

interface FutureLetter {
  id: string;
  title: string;
  content: string;
  targetDate: number;
  createdAt: number;
  isRead: boolean;
  readAt?: number;
  tags: string[];
  priority: 'low' | 'medium' | 'high';
  attachments: string[];
}

const FutureLetterUI: React.FC = () => {
  const [letters, setLetters] = useState<FutureLetter[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingLetter, setEditingLetter] = useState<FutureLetter | null>(null);
  const [filter, setFilter] = useState({
    status: 'all', // all, unread, read
    priority: 'all',
    search: ''
  });

  useEffect(() => {
    const loadLettersAsync = async () => {
      await loadLetters();
    };
    loadLettersAsync();
  }, []);

  // 添加事件监听器以响应PageAIAssistant的自定义事件
  useEffect(() => {
    // 定义事件处理函数
    const handleWriteNewLetter = () => {
      setShowForm(true);
      setEditingLetter(null);
    };
    
    const handleViewScheduledLetters = () => {
      // 筛选未读且未到期的信件
      setFilter({
        status: 'unread',
        priority: 'all',
        search: ''
      });
    };
    
    const handleViewPastLetters = () => {
      // 筛选已读信件
      setFilter({
        status: 'read',
        priority: 'all',
        search: ''
      });
    };
    
    const handleCheckAvailableLetters = () => {
      // 检查是否有可读的信件
      const availableCount = letters.filter(letter => 
        !letter.isRead && letter.targetDate <= Date.now()
      ).length;
      
      if (availableCount > 0) {
        alert(`您有 ${availableCount} 封未来信件可以阅读`);
        // 筛选可读信件
        setFilter({
          status: 'unread',
          priority: 'all',
          search: ''
        });
      } else {
        alert('当前没有可阅读的未来信件');
      }
    };
    
    // 添加事件监听器
    window.addEventListener('writeNewLetter', handleWriteNewLetter);
    window.addEventListener('viewScheduledLetters', handleViewScheduledLetters);
    window.addEventListener('viewPastLetters', handleViewPastLetters);
    window.addEventListener('checkAvailableLetters', handleCheckAvailableLetters);
    
    // 清理函数：移除事件监听器
    return () => {
      window.removeEventListener('writeNewLetter', handleWriteNewLetter);
      window.removeEventListener('viewScheduledLetters', handleViewScheduledLetters);
      window.removeEventListener('viewPastLetters', handleViewPastLetters);
      window.removeEventListener('checkAvailableLetters', handleCheckAvailableLetters);
    };
  }, [letters]);

  // 实时监测信件到达时间
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const newAvailableLetters = letters.filter(letter => 
        !letter.isRead && 
        letter.targetDate <= now && 
        // 检查是否刚刚到达（在最近1分钟内）
        (now - letter.targetDate) < 60000
      );
      
      // 如果有新信件到达，发送通知
      if (newAvailableLetters.length > 0) {
        newAvailableLetters.forEach(letter => {
          sendNotification(letter);
        });
      }
    }, 30000); // 每30秒检查一次

    return () => clearInterval(interval);
  }, [letters]);

  // 发送通知函数
  const sendNotification = (letter: FutureLetter) => {
    // 检查浏览器是否支持通知
    if ('Notification' in window) {
      // 如果用户已授权通知
      if (Notification.permission === 'granted') {
        createNotification(letter);
      } 
      // 如果用户尚未授权通知，请求授权
      else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            createNotification(letter);
          }
        });
      }
    }
    
    // 同时使用浏览器原生提示作为备选方案
    if (confirm(`您有一封来自未来的信件《${letter.title}》已到达，是否立即查看？`)) {
      // 滚动到该信件
      const letterElement = document.getElementById(`letter-${letter.id}`);
      if (letterElement) {
        letterElement.scrollIntoView({ behavior: 'smooth' });
        // 高亮显示该信件
        letterElement.classList.add('highlight');
        setTimeout(() => {
          letterElement.classList.remove('highlight');
        }, 3000);
      }
    }
  };

  // 创建通知
  const createNotification = (letter: FutureLetter) => {
    const notification = new Notification('未来信件已到达', {
      body: `您有一封来自未来的信件《${letter.title}》已到达，点击查看`,
      icon: '/favicon.svg',
      tag: letter.id, // 使用信件ID作为标签，避免重复通知
      requireInteraction: true
    });
    
    // 点击通知时聚焦到窗口并滚动到信件
    notification.onclick = () => {
      window.focus();
      const letterElement = document.getElementById(`letter-${letter.id}`);
      if (letterElement) {
        letterElement.scrollIntoView({ behavior: 'smooth' });
        // 高亮显示该信件
        letterElement.classList.add('highlight');
        setTimeout(() => {
          letterElement.classList.remove('highlight');
        }, 3000);
      }
      notification.close();
    };
  };

  const loadLetters = async () => {
    try {
      const savedData = await getData('FutureLetter', null, { letters: [], templates: [] });
      setLetters(savedData.letters || []);
    } catch (error) {
      console.error('加载信件数据失败:', error);
      setLetters([]);
    }
  };

  // 保存信件数据到DataStoreCenter
  const saveLetters = async (updatedLetters: FutureLetter[]) => {
    try {
      // 获取当前数据
      const currentData = await getData('FutureLetter', null, { letters: [], templates: [] });
      // 更新letters部分
      const updatedData = {
        ...currentData,
        letters: updatedLetters
      };
      // 保存更新后的数据
      await saveData('FutureLetter', null, updatedData);
    } catch (error) {
      console.error('保存信件数据失败:', error);
    }
  };

  const handleCreateLetter = async (letter: Omit<FutureLetter, 'id' | 'createdAt' | 'isRead'>) => {
    const newLetter: FutureLetter = {
      ...letter,
      id: Date.now().toString(),
      createdAt: Date.now(),
      isRead: false
    };
    const updatedLetters = [newLetter, ...letters];
    setLetters(updatedLetters);
    await saveLetters(updatedLetters);
    setShowForm(false);
  };

  const handleUpdateLetter = async (updatedLetter: FutureLetter) => {
    const updatedLetters = letters.map(letter => 
      letter.id === updatedLetter.id ? updatedLetter : letter
    );
    setLetters(updatedLetters);
    await saveLetters(updatedLetters);
    setEditingLetter(null);
  };

  const handleDeleteLetter = async (id: string) => {
    const updatedLetters = letters.filter(letter => letter.id !== id);
    setLetters(updatedLetters);
    await saveLetters(updatedLetters);
  };

  const handleReadLetter = async (letter: FutureLetter) => {
    if (!letter.isRead && letter.targetDate <= Date.now()) {
      const updatedLetter = {
        ...letter,
        isRead: true,
        readAt: Date.now()
      };
      const updatedLetters = letters.map(l => 
        l.id === updatedLetter.id ? updatedLetter : l
      );
      setLetters(updatedLetters);
      await saveLetters(updatedLetters);
    }
  };

  // 分离已送达和未送达的信件
  const availableLetters = letters.filter(letter => {
    if (letter.targetDate > Date.now()) return false; // 只显示已到时间的信件
    
    if (filter.status === 'unread' && letter.isRead) return false;
    if (filter.status === 'read' && !letter.isRead) return false;
    if (filter.priority !== 'all' && letter.priority !== filter.priority) return false;
    if (filter.search && !letter.title.toLowerCase().includes(filter.search.toLowerCase()) && 
        !letter.content.toLowerCase().includes(filter.search.toLowerCase())) return false;
    return true;
  });

  // 未送达的信件（只显示日期，不显示内容）
  const pendingLetters = letters.filter(letter => {
    if (letter.targetDate <= Date.now()) return false; // 只显示未到时间的信件
    
    if (filter.priority !== 'all' && letter.priority !== filter.priority) return false;
    if (filter.search && !letter.title.toLowerCase().includes(filter.search.toLowerCase())) return false;
    return true;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return '🔴';
      case 'medium': return '🟡';
      case 'low': return '🟢';
      default: return '⚪';
    }
  };

  const getStatusText = (letter: FutureLetter) => {
    if (letter.isRead) return '已读';
    return '可阅读';
  };

  const getStatusIcon = (letter: FutureLetter) => {
    if (letter.isRead) return '✅';
    return '📖';
  };

  // 计算未送达信件的剩余时间
  const getTimeRemaining = (targetDate: number) => {
    const now = Date.now();
    const diff = targetDate - now;
    
    if (diff < 0) return '已送达';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}天后`;
    if (hours > 0) return `${hours}小时后`;
    return '即将送达';
  };

  return (
    <div className="future-letter-container">
      <div className="future-letter-header">
        <h2>📧 给未来的一封信</h2>
        <p>写下给未来的自己的信，设定目标、记录感悟、分享梦想</p>
      </div>

      <div className="control-panel">
        <button 
          className="add-letter-btn"
          onClick={() => setShowForm(true)}
        >
          ✍️ 写信给未来
        </button>
        
        <div className="filter-group">
          <select 
            value={filter.status}
            onChange={(e) => setFilter(prev => ({ ...prev, status: e.target.value }))}
            className="filter-select"
          >
            <option value="all">所有信件</option>
            <option value="unread">未读</option>
            <option value="read">已读</option>
          </select>
          
          <select 
            value={filter.priority}
            onChange={(e) => setFilter(prev => ({ ...prev, priority: e.target.value }))}
            className="filter-select"
          >
            <option value="all">所有优先级</option>
            <option value="high">高优先级</option>
            <option value="medium">中优先级</option>
            <option value="low">低优先级</option>
          </select>
          
          <input
            type="text"
            placeholder="搜索信件..."
            value={filter.search}
            onChange={(e) => setFilter(prev => ({ ...prev, search: e.target.value }))}
            className="search-input"
          />
        </div>
      </div>

      {/* 未送达的信件 */}
      <div className="letters-section">
        <h3 className="section-title">⏰ 即将送达的信件</h3>
        <div className="pending-letters-grid">
          {pendingLetters.map(letter => (
            <div key={letter.id} className={`pending-letter-card ${letter.priority}-priority`}>
              <div className="pending-letter-header">
                <h3>{letter.title}</h3>
                <div className="pending-letter-meta">
                  <span 
                    className="priority-badge"
                    style={{ backgroundColor: getPriorityColor(letter.priority) }}
                  >
                    {getPriorityIcon(letter.priority)} {letter.priority === 'high' ? '高' : letter.priority === 'medium' ? '中' : '低'}
                  </span>
                </div>
              </div>
              
              <div className="pending-letter-info">
                <div className="delivery-date">
                  <span className="date-label">送达日期：</span>
                  <span className="date-value">{new Date(letter.targetDate).toLocaleDateString()}</span>
                </div>
                <div className="time-remaining">
                  <span className="time-label">剩余时间：</span>
                  <span className="time-value">{getTimeRemaining(letter.targetDate)}</span>
                </div>
              </div>
              
              <div className="pending-letter-actions">
                <button 
                  className="edit-btn"
                  onClick={() => setEditingLetter(letter)}
                >
                  ✏️ 编辑
                </button>
                
                <button 
                  className="delete-btn"
                  onClick={() => handleDeleteLetter(letter.id)}
                >
                  🗑️ 删除
                </button>
              </div>
            </div>
          ))}
        </div>
        
        {pendingLetters.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">⏰</div>
            <h3>还没有未送达的信件</h3>
            <p>写一封信给未来的自己吧！</p>
          </div>
        )}
      </div>

      {/* 已送达的信件 */}
      <div className="letters-section">
        <h3 className="section-title">📧 已送达的信件</h3>
        <div className="letters-grid">
          {availableLetters.map(letter => (
            <div key={letter.id} id={`letter-${letter.id}`} className={`letter-card ${letter.priority}-priority`}>
              <div className="letter-header">
                <div className="letter-title-section">
                  <h3>{letter.title}</h3>
                  <div className="letter-meta">
                    <span className="target-date">
                      {new Date(letter.targetDate).toLocaleDateString()}
                    </span>
                    <span 
                      className="priority-badge"
                      style={{ backgroundColor: getPriorityColor(letter.priority) }}
                    >
                      {getPriorityIcon(letter.priority)} {letter.priority === 'high' ? '高' : letter.priority === 'medium' ? '中' : '低'}
                    </span>
                  </div>
                </div>
                
                <div className="letter-status">
                  <span className={`status-badge ${letter.isRead ? 'read' : 'available'}`}>
                    {getStatusIcon(letter)} {getStatusText(letter)}
                  </span>
                </div>
              </div>
              
              <div className="letter-content">
                <p>{letter.content.substring(0, 150)}{letter.content.length > 150 ? '...' : ''}</p>
                {letter.content.length > 150 && (
                  <button className="read-more-btn">阅读更多</button>
                )}
              </div>
              
              {letter.tags.length > 0 && (
                <div className="letter-tags">
                  {letter.tags.map(tag => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                </div>
              )}
              
              <div className="letter-actions">
                {!letter.isRead && (
                  <button 
                    className="read-btn"
                    onClick={() => handleReadLetter(letter)}
                  >
                    📖 阅读信件
                  </button>
                )}
                
                <button 
                  className="edit-btn"
                  onClick={() => setEditingLetter(letter)}
                >
                  ✏️ 编辑
                </button>
                
                <button 
                  className="delete-btn"
                  onClick={() => handleDeleteLetter(letter.id)}
                >
                  🗑️ 删除
                </button>
              </div>
            </div>
          ))}
        </div>
        
        {availableLetters.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📧</div>
            <h3>还没有已送达的信件</h3>
            <p>已送达的信件会在这里显示</p>
          </div>
        )}
      </div>

      {/* 信件表单模态框 */}
      {(showForm || editingLetter) && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{editingLetter ? '编辑信件' : '写信给未来'}</h3>
              <button className="modal-close" onClick={() => {
                setShowForm(false);
                setEditingLetter(null);
              }}>✕</button>
            </div>
            <LetterForm
              initialData={editingLetter}
              onSubmit={editingLetter ? handleUpdateLetter : handleCreateLetter}
              onCancel={() => {
                setShowForm(false);
                setEditingLetter(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

interface LetterFormProps {
  initialData?: FutureLetter | null;
  onSubmit: (letter: any) => void;
  onCancel: () => void;
}

const LetterForm: React.FC<LetterFormProps> = ({ initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    content: initialData?.content || '',
    targetDate: initialData?.targetDate ? new Date(initialData.targetDate).toISOString().split('T')[0] : '',
    priority: initialData?.priority || 'medium' as 'high' | 'medium' | 'low',
    tags: initialData?.tags?.join(', ') || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 确保targetDate转换为时间戳
    const targetDateTimestamp = new Date(formData.targetDate).getTime();
    
    // 确保tags是数组
    const tagsArray = formData.tags.split(',').map(tag => tag.trim()).filter(Boolean);
    
    const submissionData = {
      title: formData.title,
      content: formData.content,
      targetDate: targetDateTimestamp,
      priority: formData.priority,
      tags: tagsArray
    };
    
    onSubmit(submissionData);
  };

  return (
    <div className="form-content">
      <form onSubmit={handleSubmit} className="letter-form">
        <div className="form-group">
          <label>标题 *</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            placeholder="给这封信起个标题"
            required
            className="form-input"
          />
        </div>
        
        <div className="form-group">
          <label>内容 *</label>
          <textarea
            value={formData.content}
            onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
            placeholder="写下你想对未来的自己说的话..."
            required
            rows={8}
            className="form-textarea"
            style={{ minHeight: '200px', resize: 'vertical' }}
          />
          <div className="character-count">
            {formData.content.length} 字符
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label>目标日期 *</label>
            <input
              type="date"
              value={formData.targetDate}
              onChange={(e) => setFormData(prev => ({ ...prev, targetDate: e.target.value }))}
              required
              min={new Date().toISOString().split('T')[0]}
              className="form-input"
            />
            <div className="form-hint">选择你希望在未来收到这封信的日期</div>
          </div>
          
          <div className="form-group">
            <label>优先级</label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as 'high' | 'medium' | 'low' }))}
              className="form-select"
            >
              <option value="low">🟢 低优先级</option>
              <option value="medium">🟡 中优先级</option>
              <option value="high">🔴 高优先级</option>
            </select>
          </div>
        </div>
        
        <div className="form-group">
          <label>标签</label>
          <input
            type="text"
            value={formData.tags}
            onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
            placeholder="用逗号分隔多个标签，如：目标，梦想，感悟"
            className="form-input"
          />
          <div className="form-hint">添加标签帮助你更好地分类和查找信件</div>
        </div>
        
        <div className="form-actions">
          <button type="button" onClick={onCancel} className="btn-secondary">
            取消
          </button>
          <button type="submit" className="btn-primary">
            {initialData ? '更新信件' : '发送给未来'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default FutureLetterUI;