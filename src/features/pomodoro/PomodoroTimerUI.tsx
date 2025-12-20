import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  Square, 
  Settings, 
  Plus,
  BarChart3,
  Target,
  Clock,
  Volume2,
  VolumeX,
  Bell,
  BellOff
} from 'lucide-react';
import { usePomodoro } from './PomodoroContext';
import { SessionType } from './types';

const PomodoroTimerUI: React.FC = () => {
  const { 
    state, 
    startSession, 
    pauseSession, 
    resumeSession, 
    completeSession, 
    interruptSession, 
    updateSettings,
    getActiveSession 
  } = usePomodoro();
  
  const [activeTab, setActiveTab] = useState<'timer' | 'stats' | 'settings'>('timer');
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  
  // 获取当前活动会话
  const activeSession = getActiveSession();
  
  // 模拟计时器
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (activeSession && !activeSession.completed && !activeSession.interrupted) {
      setIsRunning(true);
      
      // 计算剩余时间
      const calculateRemainingTime = () => {
        const now = new Date();
        const startTime = new Date(activeSession.startTime);
        const elapsedSeconds = Math.floor((now.getTime() - startTime.getTime()) / 1000);
        const remaining = Math.max(0, activeSession.duration - elapsedSeconds);
        setTimeRemaining(remaining);
        
        // 如果时间到了，完成会话
        if (remaining === 0) {
          completeSession();
        }
      };
      
      calculateRemainingTime();
      interval = setInterval(calculateRemainingTime, 1000);
    } else {
      setIsRunning(false);
      // 设置默认时间（工作时间）
      setTimeRemaining(state.settings.workDuration * 60);
    }
    
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [activeSession, completeSession, state.settings.workDuration]);
  
  // 格式化时间
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  // 获取进度百分比
  const getProgressPercentage = (): number => {
    if (!activeSession) return 0;
    const elapsed = activeSession.duration - timeRemaining;
    return Math.round((elapsed / activeSession.duration) * 100);
  };
  
  // 获取进度颜色
  const getProgressColor = (): string => {
    const percentage = getProgressPercentage();
    if (percentage >= 80) return '#e53e3e'; // danger
    if (percentage >= 60) return '#dd6b20'; // warning
    return '#3182ce'; // info
  };
  
  // 播放提示音
  const playNotificationSound = () => {
    // 创建音频上下文播放提示音
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.warn('无法播放提示音:', error);
    }
  };
  
  // 请求通知权限
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);
  
  // 会话完成时的处理
  useEffect(() => {
    if (activeSession?.completed) {
      // 播放提示音
      if (state.settings.soundEnabled) {
        playNotificationSound();
      }
      
      // 显示通知
      if (state.settings.notificationsEnabled && 'Notification' in window) {
        new Notification('番茄钟提醒', {
          body: `${activeSession.type === 'work' ? '工作' : activeSession.type === 'shortBreak' ? '短休息' : '长休息'} 时间结束！`,
          icon: '/favicon.ico'
        });
      }
    }
  }, [activeSession?.completed, activeSession?.type, state.settings]);

  return (
    <div className="pomodoro-timer-ui">
      <div className="timer-container">
        {/* 标签页导航 */}
        <div className="tab-navigation">
          <button 
            className={`tab-button ${activeTab === 'timer' ? 'active' : ''}`}
            onClick={() => setActiveTab('timer')}
          >
            <Clock size={16} />
            计时器
          </button>
          <button 
            className={`tab-button ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveTab('stats')}
          >
            <BarChart3 size={16} />
            统计
          </button>
          <button 
            className={`tab-button ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <Settings size={16} />
            设置
          </button>
        </div>

        {/* 计时器标签页 */}
        {activeTab === 'timer' && (
          <div className="timer-section">
            {/* 当前会话信息 */}
            <div className="session-info">
              <div className="session-type">
                <Target size={20} />
                <span>
                  {activeSession?.type === 'work' && '工作时间'}
                  {activeSession?.type === 'shortBreak' && '休息时间'}
                  {activeSession?.type === 'longBreak' && '长休息时间'}
                  {!activeSession && '准备开始'}
                </span>
              </div>
              <div className="session-number">
                第 {state.statistics.totalSessions} 个番茄钟
              </div>
            </div>

            {/* 圆形进度条 */}
            <div className="timer-display">
              <div className="circular-progress">
                <svg className="progress-ring" width="200" height="200">
                  <circle
                    className="progress-ring-circle-bg"
                    stroke="#e2e8f0"
                    strokeWidth="8"
                    fill="transparent"
                    r="90"
                    cx="100"
                    cy="100"
                  />
                  <circle
                    className="progress-ring-circle"
                    stroke={getProgressColor()}
                    strokeWidth="8"
                    fill="transparent"
                    r="90"
                    cx="100"
                    cy="100"
                    strokeDasharray={`${2 * Math.PI * 90}`}
                    strokeDashoffset={`${2 * Math.PI * 90 * (1 - getProgressPercentage() / 100)}`}
                    transform="rotate(-90 100 100)"
                  />
                </svg>
                <div className="timer-text">
                  <div className="time-display">{formatTime(timeRemaining)}</div>
                  <div className="progress-text">{getProgressPercentage()}%</div>
                </div>
              </div>
            </div>

            {/* 控制按钮 */}
            <div className="timer-controls">
              {!activeSession ? (
                <>
                  <button 
                    className="control-button primary"
                    onClick={() => startSession('work')}
                  >
                    <Play size={20} />
                    开始工作
                  </button>
                  <button 
                    className="control-button secondary"
                    onClick={() => startSession('shortBreak')}
                  >
                    <Play size={20} />
                    开始休息
                  </button>
                  <button 
                    className="control-button secondary"
                    onClick={() => startSession('longBreak')}
                  >
                    <Play size={20} />
                    开始长休息
                  </button>
                </>
              ) : (
                <>
                  <button 
                    className="control-button primary"
                    onClick={isRunning ? pauseSession : resumeSession}
                  >
                    {isRunning ? <Pause size={20} /> : <Play size={20} />}
                    {isRunning ? '暂停' : '继续'}
                  </button>
                  <button 
                    className="control-button secondary"
                    onClick={interruptSession}
                  >
                    <Square size={20} />
                    停止
                  </button>
                </>
              )}
            </div>

            {/* 每日进度 */}
            <div className="daily-progress">
              <h4>今日进度</h4>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${Math.min((state.statistics.completedSessions / 8) * 100, 100)}%` }}
                ></div>
              </div>
              <div className="progress-info">
                <span>{state.statistics.completedSessions}/8 个番茄钟</span>
                <span>{Math.min(Math.round((state.statistics.completedSessions / 8) * 100), 100)}% 完成</span>
              </div>
            </div>
          </div>
        )}

        {/* 统计标签页 */}
        {activeTab === 'stats' && (
          <div className="stats-section">
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">🍅</div>
                <div className="stat-content">
                  <div className="stat-number">{state.statistics.totalSessions}</div>
                  <div className="stat-label">总番茄钟数</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⏱️</div>
                <div className="stat-content">
                  <div className="stat-number">{Math.round(state.statistics.totalFocusTime / 60)}</div>
                  <div className="stat-label">总专注时间(分钟)</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📈</div>
                <div className="stat-content">
                  <div className="stat-number">{state.statistics.currentStreak}</div>
                  <div className="stat-label">当前连续天数</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🏆</div>
                <div className="stat-content">
                  <div className="stat-number">{state.statistics.bestStreak}</div>
                  <div className="stat-label">最佳连续天数</div>
                </div>
              </div>
            </div>

            {/* 暂时移除每周统计图表，后续可以添加 */}
            
            <div className="data-actions">
              <button className="btn btn-secondary" onClick={() => {
                // 简化的导出数据功能
                const dataStr = JSON.stringify(state, null, 2);
                const dataBlob = new Blob([dataStr], { type: 'application/json' });
                const url = URL.createObjectURL(dataBlob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `pomodoro-data-${new Date().toISOString().split('T')[0]}.json`;
                link.click();
                URL.revokeObjectURL(url);
              }}>
                📊 导出数据
              </button>
              <label className="btn btn-secondary">
                📥 导入数据
                <input
                  type="file"
                  accept=".json"
                  onChange={(e) => {
                    // 简化的导入数据功能
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (e) => {
                        try {
                          const data = JSON.parse(e.target?.result as string);
                          // 这里可以添加数据导入逻辑
                          alert('数据导入功能正在开发中');
                        } catch (error) {
                          console.error('导入数据失败:', error);
                          alert('导入数据失败，请检查文件格式');
                        }
                      };
                      reader.readAsText(file);
                    }
                  }}
                  style={{ display: 'none' }}
                />
              </label>
              <button className="btn btn-danger" onClick={() => {
                if (confirm('确定要重置所有统计数据吗？此操作不可恢复。')) {
                  // 这里可以添加重置统计数据的逻辑
                  alert('统计数据重置功能正在开发中');
                }
              }}>
                🔄 重置统计
              </button>
            </div>
          </div>
        )}

        {/* 设置标签页 */}
        {activeTab === 'settings' && (
          <div className="settings-section">
            <div className="settings-group">
              <h4>提醒设置</h4>
              <div className="setting-item">
                <div className="setting-info">
                  <Volume2 size={16} />
                  <span>声音提醒</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={state.settings.soundEnabled}
                    onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
                  />
                  <span className="slider"></span>
                </label>
              </div>
              <div className="setting-item">
                <div className="setting-info">
                  <Bell size={16} />
                  <span>桌面通知</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={state.settings.notificationsEnabled}
                    onChange={(e) => updateSettings({ notificationsEnabled: e.target.checked })}
                  />
                  <span className="slider"></span>
                </label>
              </div>
            </div>

            <div className="settings-group">
              <h4>自动开始</h4>
              <div className="setting-item">
                <div className="setting-info">
                  <Clock size={16} />
                  <span>自动开始休息</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={state.settings.autoStartBreaks}
                    onChange={(e) => updateSettings({ autoStartBreaks: e.target.checked })}
                  />
                  <span className="slider"></span>
                </label>
              </div>
              <div className="setting-item">
                <div className="setting-info">
                  <Target size={16} />
                  <span>自动开始工作</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={state.settings.autoStartWork}
                    onChange={(e) => updateSettings({ autoStartWork: e.target.checked })}
                  />
                  <span className="slider"></span>
                </label>
              </div>
            </div>

            <div className="settings-group">
              <h4>时长设置</h4>
              <div className="setting-item">
                <div className="setting-info">
                  <span>工作时长</span>
                </div>
                <input
                  type="number"
                  value={state.settings.workDuration}
                  onChange={(e) => updateSettings({ workDuration: parseInt(e.target.value) || 25 })}
                  min="1"
                  max="60"
                  className="duration-input"
                />
                <span className="duration-unit">分钟</span>
              </div>
              <div className="setting-item">
                <div className="setting-info">
                  <span>短休息时长</span>
                </div>
                <input
                  type="number"
                  value={state.settings.shortBreakDuration}
                  onChange={(e) => updateSettings({ shortBreakDuration: parseInt(e.target.value) || 5 })}
                  min="1"
                  max="30"
                  className="duration-input"
                />
                <span className="duration-unit">分钟</span>
              </div>
              <div className="setting-item">
                <div className="setting-info">
                  <span>长休息时长</span>
                </div>
                <input
                  type="number"
                  value={state.settings.longBreakDuration}
                  onChange={(e) => updateSettings({ longBreakDuration: parseInt(e.target.value) || 15 })}
                  min="1"
                  max="60"
                  className="duration-input"
                />
                <span className="duration-unit">分钟</span>
              </div>
              <div className="setting-item">
                <div className="setting-info">
                  <span>长休息间隔</span>
                </div>
                <input
                  type="number"
                  value={state.settings.longBreakInterval}
                  onChange={(e) => updateSettings({ longBreakInterval: parseInt(e.target.value) || 4 })}
                  min="1"
                  max="10"
                  className="duration-input"
                />
                <span className="duration-unit">个番茄钟</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PomodoroTimerUI;