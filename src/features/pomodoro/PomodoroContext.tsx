import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { PomodoroState, PomodoroAction, SessionType, Session } from './types';

// 初始状态
const initialState: PomodoroState = {
  sessions: [],
  activeSessionId: null,
  settings: {
    workDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15,
    longBreakInterval: 4,
    autoStartBreaks: false,
    autoStartWork: false,
    soundEnabled: true,
    notificationsEnabled: true
  },
  statistics: {
    totalSessions: 0,
    completedSessions: 0,
    totalFocusTime: 0,
    currentStreak: 0,
    bestStreak: 0
  }
};

// Reducer 函数
const pomodoroReducer = (state: PomodoroState, action: PomodoroAction): PomodoroState => {
  switch (action.type) {
    case 'START_SESSION': {
      const { type: sessionType } = action.payload;
      const workSessions = state.sessions.filter(s => s.type === 'work' && s.completed);
      const workSessionCount = workSessions.length;
      
      // 确定当前会话的持续时间
      let duration: number;
      switch (sessionType) {
        case 'work':
          duration = state.settings.workDuration * 60;
          break;
        case 'shortBreak':
          duration = state.settings.shortBreakDuration * 60;
          break;
        case 'longBreak':
          duration = state.settings.longBreakDuration * 60;
          break;
      }

      // 创建新会话
      const newSession: Session = {
        id: Date.now().toString(),
        type: sessionType,
        startTime: new Date(),
        completed: false,
        interrupted: false,
        duration,
        pauseCount: 0,
        totalPauseTime: 0
      };

      // 更新统计数据
      const newStatistics = {
        ...state.statistics,
        totalSessions: state.statistics.totalSessions + 1
      };

      return {
        ...state,
        sessions: [...state.sessions, newSession],
        activeSessionId: newSession.id,
        statistics: newStatistics
      };
    }

    case 'PAUSE_SESSION': {
      // 这里需要实现暂停会话的逻辑
      // 由于暂停功能比较复杂，需要跟踪暂停时间
      // 我们先保持简单，后续再完善
      return state;
    }

    case 'RESUME_SESSION': {
      // 这里需要实现恢复会话的逻辑
      return state;
    }

    case 'COMPLETE_SESSION': {
      const sessionIndex = state.sessions.findIndex(s => s.id === state.activeSessionId);
      if (sessionIndex === -1) return state;

      const updatedSessions = [...state.sessions];
      const session = updatedSessions[sessionIndex];
      
      // 更新会话状态
      const updatedSession = {
        ...session,
        completed: true,
        endTime: new Date()
      };
      updatedSessions[sessionIndex] = updatedSession;

      // 更新统计数据
      const workSession = updatedSession.type === 'work';
      const newStatistics = {
        ...state.statistics,
        completedSessions: workSession ? state.statistics.completedSessions + 1 : state.statistics.completedSessions,
        totalFocusTime: workSession ? state.statistics.totalFocusTime + updatedSession.duration : state.statistics.totalFocusTime
      };

      return {
        ...state,
        sessions: updatedSessions,
        activeSessionId: null,
        statistics: newStatistics
      };
    }

    case 'INTERRUPT_SESSION': {
      const sessionIndex = state.sessions.findIndex(s => s.id === state.activeSessionId);
      if (sessionIndex === -1) return state;

      const updatedSessions = [...state.sessions];
      const updatedSession = {
        ...updatedSessions[sessionIndex],
        interrupted: true,
        endTime: new Date()
      };
      updatedSessions[sessionIndex] = updatedSession;

      return {
        ...state,
        sessions: updatedSessions,
        activeSessionId: null
      };
    }

    case 'UPDATE_SETTINGS': {
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.payload
        }
      };
    }

    case 'LOAD_STATE': {
      return action.payload;
    }

    default:
      return state;
  }
};

// 创建 Context
interface PomodoroContextType {
  state: PomodoroState;
  startSession: (type: SessionType) => void;
  pauseSession: () => void;
  resumeSession: () => void;
  completeSession: () => void;
  interruptSession: () => void;
  updateSettings: (settings: Partial<PomodoroState['settings']>) => void;
  getActiveSession: () => Session | undefined;
}

const PomodoroContext = createContext<PomodoroContextType | undefined>(undefined);

// Provider 组件
export const PomodoroProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(pomodoroReducer, initialState, (initial) => {
    // 从 localStorage 加载状态
    const savedState = localStorage.getItem('pomodoro-state');
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        // 将字符串日期转换为 Date 对象
        const sessionsWithDates = parsed.sessions.map((session: any) => ({
          ...session,
          startTime: new Date(session.startTime),
          endTime: session.endTime ? new Date(session.endTime) : undefined
        }));
        return {
          ...parsed,
          sessions: sessionsWithDates
        };
      } catch (error) {
        console.error('Failed to parse saved pomodoro state:', error);
      }
    }
    return initial;
  });

  // 保存状态到 localStorage
  useEffect(() => {
    localStorage.setItem('pomodoro-state', JSON.stringify(state));
  }, [state]);

  // 数据迁移：从旧格式迁移到新格式
  useEffect(() => {
    const migrateOldData = () => {
      const oldData = localStorage.getItem('PomodoroTimer');
      if (oldData) {
        try {
          const parsedData = JSON.parse(oldData);
          // 转换为新的数据格式
          const newData: PomodoroState = {
            sessions: (parsedData.sessions || []).map((session: any) => ({
              id: session.id || Date.now().toString(),
              type: session.type || 'work',
              startTime: new Date(session.startTime),
              endTime: session.endTime ? new Date(session.endTime) : undefined,
              completed: session.completed || false,
              interrupted: session.interrupted || false,
              duration: session.duration || (25 * 60),
              pauseCount: session.pauseCount || 0,
              totalPauseTime: session.totalPauseTime || 0
            })),
            activeSessionId: parsedData.currentSession?.id || null,
            settings: {
              workDuration: parsedData.presets?.[parsedData.currentPreset]?.work || 25,
              shortBreakDuration: parsedData.presets?.[parsedData.currentPreset]?.shortBreak || 5,
              longBreakDuration: parsedData.presets?.[parsedData.currentPreset]?.longBreak || 15,
              longBreakInterval: parsedData.presets?.[parsedData.currentPreset]?.longBreakInterval || 4,
              autoStartBreaks: parsedData.autoStartBreaks || false,
              autoStartWork: parsedData.autoStartWork || false,
              soundEnabled: parsedData.soundEnabled || true,
              notificationsEnabled: parsedData.notificationsEnabled || true
            },
            statistics: {
              totalSessions: parsedData.stats?.totalSessions || 0,
              completedSessions: parsedData.stats?.completedSessions || 0,
              totalFocusTime: parsedData.stats?.totalFocusTime || 0,
              currentStreak: parsedData.stats?.currentStreak || 0,
              bestStreak: parsedData.stats?.longestStreak || 0
            }
          };
          localStorage.setItem('pomodoro-state', JSON.stringify(newData));
          localStorage.removeItem('PomodoroTimer');
          dispatch({ type: 'LOAD_STATE', payload: newData });
        } catch (error) {
          console.error('Failed to migrate old pomodoro data:', error);
        }
      }
    };

    migrateOldData();
  }, []);

  // 获取当前活动会话
  const getActiveSession = useCallback(() => {
    return state.sessions.find(session => session.id === state.activeSessionId);
  }, [state.sessions, state.activeSessionId]);

  // 上下文方法
  const startSession = useCallback((type: SessionType) => {
    dispatch({ type: 'START_SESSION', payload: { type } });
  }, []);

  const pauseSession = useCallback(() => {
    dispatch({ type: 'PAUSE_SESSION' });
  }, []);

  const resumeSession = useCallback(() => {
    dispatch({ type: 'RESUME_SESSION' });
  }, []);

  const completeSession = useCallback(() => {
    dispatch({ type: 'COMPLETE_SESSION' });
  }, []);

  const interruptSession = useCallback(() => {
    dispatch({ type: 'INTERRUPT_SESSION' });
  }, []);

  const updateSettings = useCallback((settings: Partial<PomodoroState['settings']>) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: settings });
  }, []);

  return (
    <PomodoroContext.Provider
      value={{
        state,
        startSession,
        pauseSession,
        resumeSession,
        completeSession,
        interruptSession,
        updateSettings,
        getActiveSession
      }}
    >
      {children}
    </PomodoroContext.Provider>
  );
};

// 自定义 Hook
export const usePomodoro = () => {
  const context = useContext(PomodoroContext);
  if (context === undefined) {
    throw new Error('usePomodoro must be used within a PomodoroProvider');
  }
  return context;
};
