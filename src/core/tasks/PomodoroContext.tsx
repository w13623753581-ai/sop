import { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
type PomodoroSession = any;
type Task = any;
type Settings = any;

interface PomodoroState {
  isRunning: boolean;
  isPaused: boolean;
  timeLeft: number;
  mode: 'work' | 'shortBreak' | 'longBreak';
  completedPomodoros: number;
  tasks: Task[];
  currentTask: Task | null;
  sessions: PomodoroSession[];
  settings: Settings;
  sessionNotes: string;
  newTaskTitle: string;
  timerStartTime: number | null;
  timerEndTime: number | null;
  remainingTimeWhenPaused: number;
}

type PomodoroAction =
  | { type: 'SET_RUNNING'; payload: boolean }
  | { type: 'SET_PAUSED'; payload: boolean }
  | { type: 'SET_TIME_LEFT'; payload: number }
  | { type: 'SET_MODE'; payload: 'work' | 'shortBreak' | 'longBreak' }
  | { type: 'INCREMENT_COMPLETED_POMODOROS' }
  | { type: 'SET_CURRENT_TASK'; payload: Task | null }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: { id: string; updates: Partial<Task> } }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'ADD_SESSION'; payload: PomodoroSession }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<Settings> }
  | { type: 'SET_SESSION_NOTES'; payload: string }
  | { type: 'SET_NEW_TASK_TITLE'; payload: string }
  | { type: 'RESET_TIMER' }
  | { type: 'SET_TIMER_START_TIME'; payload: number | null }
  | { type: 'SET_TIMER_END_TIME'; payload: number | null }
  | { type: 'SET_REMAINING_TIME_WHEN_PAUSED'; payload: number };

const defaultSettings: Settings = {
  workDuration: 25,
  shortBreak: 5,
  longBreak: 15,
  longBreakInterval: 4,
  autoStartBreaks: true,
  autoStartPomodoros: false,
  soundEnabled: true,
  notificationsEnabled: true,
  soundVolume: 0.5
};

// 从本地存储加载设置的辅助函数
const loadSettingsFromStorage = (): Settings => {
  try {
    const savedSettings = localStorage.getItem('sop-pomodoro-settings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      // 确保所有必要的设置都存在，如果缺失则使用默认值
      return {
        ...defaultSettings,
        ...settings
      };
    }
  } catch (error) {
    console.error('加载番茄钟设置失败:', error);
  }
  return defaultSettings;
};

// 加载设置并计算初始时间
const loadInitialSettings = () => {
  const settings = loadSettingsFromStorage();
  return {
    settings,
    initialTimeLeft: settings.workDuration * 60 // 使用加载的工作时间设置初始剩余时间
  };
};

const { settings: loadedSettings, initialTimeLeft } = loadInitialSettings();

const initialState: PomodoroState = {
  isRunning: false,
  isPaused: false,
  timeLeft: initialTimeLeft, // 使用加载的工作时间设置初始剩余时间
  mode: 'work',
  completedPomodoros: 0,
  tasks: [],
  currentTask: null,
  sessions: [],
  settings: loadedSettings, // 从本地存储加载设置
  sessionNotes: '',
  newTaskTitle: '',
  timerStartTime: null,
  timerEndTime: null,
  remainingTimeWhenPaused: 0
};

function pomodoroReducer(state: PomodoroState, action: PomodoroAction): PomodoroState {
  switch (action.type) {
    case 'SET_RUNNING':
      return { ...state, isRunning: action.payload };
    
    case 'SET_PAUSED':
      return { ...state, isPaused: action.payload };
    
    case 'SET_TIME_LEFT':
      return { ...state, timeLeft: action.payload };
    
    case 'SET_MODE':
      return { 
        ...state, 
        mode: action.payload,
        timeLeft: action.payload === 'work' 
          ? state.settings.workDuration * 60 
          : action.payload === 'shortBreak' 
            ? state.settings.shortBreak * 60 
            : state.settings.longBreak * 60
      };
    
    case 'INCREMENT_COMPLETED_POMODOROS':
      return { ...state, completedPomodoros: state.completedPomodoros + 1 };
    
    case 'SET_CURRENT_TASK':
      return { ...state, currentTask: action.payload };
    
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };
    
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(task => 
          task.id === action.payload.id 
            ? { ...task, ...action.payload.updates }
            : task
        ),
        currentTask: state.currentTask?.id === action.payload.id 
          ? { ...state.currentTask, ...action.payload.updates }
          : state.currentTask
      };
    
    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter(task => task.id !== action.payload),
        currentTask: state.currentTask?.id === action.payload ? null : state.currentTask
      };
    
    case 'ADD_SESSION':
      return { ...state, sessions: [...state.sessions, action.payload] };
    
    case 'UPDATE_SETTINGS':
      const newSettings = { ...state.settings, ...action.payload };
      let newTimeLeft = state.timeLeft;
      
      // 如果当前模式的时间设置被修改，则更新剩余时间
      if (state.mode === 'work' && action.payload.workDuration !== undefined) {
        newTimeLeft = action.payload.workDuration * 60;
      } else if (state.mode === 'shortBreak' && action.payload.shortBreak !== undefined) {
        newTimeLeft = action.payload.shortBreak * 60;
      } else if (state.mode === 'longBreak' && action.payload.longBreak !== undefined) {
        newTimeLeft = action.payload.longBreak * 60;
      }
      
      return { 
        ...state, 
        settings: newSettings,
        timeLeft: newTimeLeft,
        // 如果正在运行，更新结束时间
        ...(state.isRunning && state.timerStartTime ? {
          timerEndTime: Date.now() + (newTimeLeft * 1000)
        } : {})
      };
    
    case 'SET_SESSION_NOTES':
      return { ...state, sessionNotes: action.payload };
    
    case 'SET_NEW_TASK_TITLE':
      return { ...state, newTaskTitle: action.payload };
    
    case 'SET_TIMER_START_TIME':
      return { ...state, timerStartTime: action.payload };
    
    case 'SET_TIMER_END_TIME':
      return { ...state, timerEndTime: action.payload };
    
    case 'SET_REMAINING_TIME_WHEN_PAUSED':
      return { ...state, remainingTimeWhenPaused: action.payload };
    
    case 'RESET_TIMER':
      return {
        ...state,
        timeLeft: state.mode === 'work' 
          ? state.settings.workDuration * 60 
          : state.mode === 'shortBreak' 
            ? state.settings.shortBreak * 60 
            : state.settings.longBreak * 60,
        isRunning: false,
        isPaused: false,
        timerStartTime: null,
        timerEndTime: null,
        remainingTimeWhenPaused: 0
      };
    
    default:
      return state;
  }
}

interface PomodoroContextType {
  state: PomodoroState;
  dispatch: React.Dispatch<PomodoroAction>;
  // 便捷方法
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  switchMode: (mode: 'work' | 'shortBreak' | 'longBreak') => void;
  completePomodoro: () => void;
  setCurrentTask: (task: Task | null) => void;
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  addSession: (session: Omit<PomodoroSession, 'id'>) => void;
  updateSettings: (settings: Partial<Settings>) => void;
  setSessionNotes: (notes: string) => void;
  setNewTaskTitle: (title: string) => void;
  setTimerStartTime: (time: number | null) => void;
  setTimerEndTime: (time: number | null) => void;
  setRemainingTimeWhenPaused: (time: number) => void;
  updateTimeLeft: (time: number) => void;
}

const PomodoroContext = createContext<PomodoroContextType | undefined>(undefined);

export const usePomodoroContext = () => {
  const context = useContext(PomodoroContext);
  if (!context) {
    throw new Error('usePomodoroContext must be used within a PomodoroProvider');
  }
  return context;
};

interface PomodoroProviderProps {
  children: ReactNode;
}

export const PomodoroProvider: React.FC<PomodoroProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(pomodoroReducer, initialState);

  // 从本地存储加载数据
  useEffect(() => {
    const loadData = () => {
      try {
        // 注意：设置已经在初始状态中加载，这里不需要重复加载
        // 但需要确保设置在localStorage中有备份
        localStorage.setItem('sop-pomodoro-settings', JSON.stringify(state.settings));

        const savedTasks = localStorage.getItem('sop-pomodoro-tasks');
        if (savedTasks) {
          const tasks = JSON.parse(savedTasks);
          tasks.forEach((task: Task) => {
            dispatch({ type: 'ADD_TASK', payload: task });
          });
        }

        const savedSessions = localStorage.getItem('sop-pomodoro-sessions');
        if (savedSessions) {
          const loadedSessions = JSON.parse(savedSessions);
          loadedSessions.forEach((session: PomodoroSession) => {
            dispatch({ type: 'ADD_SESSION', payload: session });
          });
        }

        const savedStats = localStorage.getItem('sop-pomodoro-stats');
        if (savedStats) {
          const stats = JSON.parse(savedStats);
          // 如果有保存的统计数据，可以在这里设置
        }

        // 加载当前任务
        const savedCurrentTask = localStorage.getItem('sop-pomodoro-current-task');
        if (savedCurrentTask) {
          const currentTask = JSON.parse(savedCurrentTask);
          dispatch({ type: 'SET_CURRENT_TASK', payload: currentTask });
        }
      } catch (error) {
        console.error('加载番茄钟数据失败:', error);
      }
    };

    loadData();
  }, []);

  // 保存数据到本地存储
  useEffect(() => {
    try {
      localStorage.setItem('sop-pomodoro-settings', JSON.stringify(state.settings));
    } catch (error) {
      console.error('保存番茄钟设置失败:', error);
    }
  }, [state.settings]);

  useEffect(() => {
    try {
      localStorage.setItem('sop-pomodoro-tasks', JSON.stringify(state.tasks));
    } catch (error) {
      console.error('保存番茄钟任务失败:', error);
    }
  }, [state.tasks]);

  useEffect(() => {
    try {
      localStorage.setItem('sop-pomodoro-sessions', JSON.stringify(state.sessions));
    } catch (error) {
      console.error('保存番茄钟会话失败:', error);
    }
  }, [state.sessions]);

  useEffect(() => {
    try {
      localStorage.setItem('sop-pomodoro-stats', JSON.stringify({
        completedPomodoros: state.completedPomodoros
      }));
    } catch (error) {
      console.error('保存番茄钟统计失败:', error);
    }
  }, [state.completedPomodoros]);

  useEffect(() => {
    try {
      if (state.currentTask) {
        localStorage.setItem('sop-pomodoro-current-task', JSON.stringify(state.currentTask));
      } else {
        localStorage.removeItem('sop-pomodoro-current-task');
      }
    } catch (error) {
      console.error('保存当前任务失败:', error);
    }
  }, [state.currentTask]);

  // 便捷方法
  const startTimer = () => {
    const now = Date.now();
    const duration = state.mode === 'work' 
      ? state.settings.workDuration * 60 
      : state.mode === 'shortBreak' 
        ? state.settings.shortBreak * 60 
        : state.settings.longBreak * 60;
    
    const timerEndTime = now + (state.timeLeft * 1000);
    
    dispatch({ type: 'SET_RUNNING', payload: true });
    dispatch({ type: 'SET_PAUSED', payload: false });
    dispatch({ type: 'SET_TIMER_START_TIME', payload: now });
    dispatch({ type: 'SET_TIMER_END_TIME', payload: timerEndTime });
  };

  const pauseTimer = () => {
    dispatch({ type: 'SET_PAUSED', payload: true });
    dispatch({ type: 'SET_REMAINING_TIME_WHEN_PAUSED', payload: state.timeLeft });
  };

  const resetTimer = () => {
    dispatch({ type: 'RESET_TIMER' });
  };

  const switchMode = (mode: 'work' | 'shortBreak' | 'longBreak') => {
    dispatch({ type: 'SET_MODE', payload: mode });
  };

  const completePomodoro = () => {
    dispatch({ type: 'INCREMENT_COMPLETED_POMODOROS' });
    
    // 如果有当前任务，增加其完成的番茄数
    if (state.currentTask) {
      dispatch({ 
        type: 'UPDATE_TASK', 
        payload: { 
          id: state.currentTask.id, 
          updates: { pomodoros: state.currentTask.pomodoros + 1 } 
        } 
      });
    }
    dispatch({ type: 'SET_SESSION_NOTES', payload: '' });
    
    // 注意：模式切换现在由UI组件处理，这里不再自动切换
    // 这是为了避免重复切换模式和循环发送消息的问题
  };

  const setCurrentTask = (task: Task | null) => {
    dispatch({ type: 'SET_CURRENT_TASK', payload: task });
  };

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    
    dispatch({ type: 'ADD_TASK', payload: newTask });
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    dispatch({ type: 'UPDATE_TASK', payload: { id, updates } });
  };

  const deleteTask = (id: string) => {
    dispatch({ type: 'DELETE_TASK', payload: id });
  };

  const addSession = (sessionData: Omit<PomodoroSession, 'id'>) => {
    const newSession: PomodoroSession = {
      ...sessionData,
      id: Date.now().toString()
    };
    
    dispatch({ type: 'ADD_SESSION', payload: newSession });
  };

  const updateSettings = (settings: Partial<Settings>) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: settings });
  };

  const setSessionNotes = (notes: string) => {
    dispatch({ type: 'SET_SESSION_NOTES', payload: notes });
  };

  const setNewTaskTitle = (title: string) => {
    dispatch({ type: 'SET_NEW_TASK_TITLE', payload: title });
  };

  const setTimerStartTime = (time: number | null) => {
    dispatch({ type: 'SET_TIMER_START_TIME', payload: time });
  };

  const setTimerEndTime = (time: number | null) => {
    dispatch({ type: 'SET_TIMER_END_TIME', payload: time });
  };

  const setRemainingTimeWhenPaused = (time: number) => {
    dispatch({ type: 'SET_REMAINING_TIME_WHEN_PAUSED', payload: time });
  };

  const updateTimeLeft = (time: number) => {
    dispatch({ type: 'SET_TIME_LEFT', payload: time });
  };

  const value: PomodoroContextType = {
    state,
    dispatch,
    startTimer,
    pauseTimer,
    resetTimer,
    switchMode,
    completePomodoro,
    setCurrentTask,
    addTask,
    updateTask,
    deleteTask,
    addSession,
    updateSettings,
    setSessionNotes,
    setNewTaskTitle,
    setTimerStartTime,
    setTimerEndTime,
    setRemainingTimeWhenPaused,
    updateTimeLeft
  };

  return <PomodoroContext.Provider value={value}>{children}</PomodoroContext.Provider>;
};
