export type SessionType = 'work' | 'shortBreak' | 'longBreak';

export interface Session {
  id: string;
  type: SessionType;
  startTime: Date;
  endTime?: Date;
  completed: boolean;
  interrupted: boolean;
  duration: number; // 秒
  pauseCount: number;
  totalPauseTime: number; // 秒
}

export interface PomodoroSettings {
  workDuration: number; // 分钟
  shortBreakDuration: number; // 分钟
  longBreakDuration: number; // 分钟
  longBreakInterval: number;
  autoStartBreaks: boolean;
  autoStartWork: boolean;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
}

export interface PomodoroState {
  sessions: Session[];
  activeSessionId: string | null;
  settings: PomodoroSettings;
  statistics: {
    totalSessions: number;
    completedSessions: number;
    totalFocusTime: number;
    currentStreak: number;
    bestStreak: number;
  };
}

export type PomodoroAction =
  | { type: 'START_SESSION'; payload: { type: SessionType } }
  | { type: 'PAUSE_SESSION' }
  | { type: 'RESUME_SESSION' }
  | { type: 'COMPLETE_SESSION' }
  | { type: 'INTERRUPT_SESSION' }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<PomodoroSettings> }
  | { type: 'LOAD_STATE'; payload: PomodoroState };
