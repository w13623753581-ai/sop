import { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
type EmotionRecord = any;

interface EmotionState {
  records: EmotionRecord[];
  loading: boolean;
  filter: {
    emotion: string;
    dateRange: string;
    intensity: number;
    location: string;
    weather: string;
  };
  showForm: boolean;
  editingRecord: EmotionRecord | null;
}

type EmotionAction =
  | { type: 'SET_RECORDS'; payload: EmotionRecord[] }
  | { type: 'ADD_RECORD'; payload: EmotionRecord }
  | { type: 'UPDATE_RECORD'; payload: { id: string; updates: Partial<EmotionRecord> } }
  | { type: 'DELETE_RECORD'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_FILTER'; payload: Partial<EmotionState['filter']> }
  | { type: 'SET_SHOW_FORM'; payload: boolean }
  | { type: 'SET_EDITING_RECORD'; payload: EmotionRecord | null };

const initialState: EmotionState = {
  records: [],
  loading: false,
  filter: {
    emotion: '',
    dateRange: 'week',
    intensity: 0,
    location: '',
    weather: ''
  },
  showForm: false,
  editingRecord: null
};

function emotionReducer(state: EmotionState, action: EmotionAction): EmotionState {
  switch (action.type) {
    case 'SET_RECORDS':
      return { ...state, records: action.payload, loading: false };
    
    case 'ADD_RECORD':
      return { 
        ...state, 
        records: [...state.records, action.payload],
        loading: false,
        showForm: false
      };
    
    case 'UPDATE_RECORD':
      return {
        ...state,
        records: state.records.map(record => 
          record.id === action.payload.id 
            ? { ...record, ...action.payload.updates }
            : record
        ),
        loading: false,
        editingRecord: null,
        showForm: false
      };
    
    case 'DELETE_RECORD':
      return {
        ...state,
        records: state.records.filter(record => record.id !== action.payload),
        loading: false
      };
    
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_FILTER':
      return { ...state, filter: { ...state.filter, ...action.payload } };
    
    case 'SET_SHOW_FORM':
      return { ...state, showForm: action.payload, editingRecord: action.payload ? null : state.editingRecord };
    
    case 'SET_EDITING_RECORD':
      return { 
        ...state, 
        editingRecord: action.payload, 
        showForm: action.payload !== null 
      };
    
    default:
      return state;
  }
}

interface EmotionContextType {
  state: EmotionState;
  dispatch: React.Dispatch<EmotionAction>;
  // 便捷方法
  addRecord: (record: Omit<EmotionRecord, 'id'>) => void;
  updateRecord: (id: string, updates: Partial<EmotionRecord>) => void;
  deleteRecord: (id: string) => void;
  setFilter: (filter: Partial<EmotionState['filter']>) => void;
  showAddForm: () => void;
  showEditForm: (record: EmotionRecord) => void;
  hideForm: () => void;
  loadRecords: () => void;
}

const EmotionContext = createContext<EmotionContextType | undefined>(undefined);

export const useEmotionContext = () => {
  const context = useContext(EmotionContext);
  if (!context) {
    throw new Error('useEmotionContext must be used within an EmotionProvider');
  }
  return context;
};

interface EmotionProviderProps {
  children: ReactNode;
}

export const EmotionProvider: React.FC<EmotionProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(emotionReducer, initialState);

  // 从本地存储加载情绪记录
  useEffect(() => {
    loadRecords();
  }, []);

  // 当记录发生变化时，保存到本地存储
  useEffect(() => {
    if (state.records.length > 0) {
      try {
        localStorage.setItem('sop-emotion-records', JSON.stringify(state.records));
      } catch (error) {
        console.error('保存情绪记录失败:', error);
      }
    }
  }, [state.records]);

  // 加载情绪记录
  const loadRecords = () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const savedRecords = localStorage.getItem('sop-emotion-records');
      if (savedRecords) {
        const records = JSON.parse(savedRecords);
        dispatch({ type: 'SET_RECORDS', payload: records });
      } else {
        // 如果没有保存的记录，初始化示例数据
        initializeSampleRecords();
      }
    } catch (error) {
      console.error('加载情绪记录失败:', error);
      initializeSampleRecords();
    }
  };

  // 初始化示例情绪记录
  const initializeSampleRecords = () => {
    const sampleRecords: EmotionRecord[] = [
      {
        id: '1',
        emotion: '快乐',
        intensity: 8,
        trigger: '完成了一个重要项目',
        note: '感觉很有成就感，团队合作很愉快',
        timestamp: Date.now() - 86400000,
        physicalSymptoms: ['精力充沛'],
        behavioralChanges: ['工作效率提高'],
        copingStrategies: ['庆祝'],
        tags: ['工作', '成就'],
        location: '办公室',
        weather: '晴朗',
        socialContext: '与同事一起',
        physicalState: '良好'
      },
      {
        id: '2',
        emotion: '焦虑',
        intensity: 6,
        trigger: '临近截止日期',
        note: '担心无法按时完成任务',
        timestamp: Date.now() - 172800000,
        physicalSymptoms: ['心跳加速', '肌肉紧张'],
        behavioralChanges: ['工作效率下降'],
        copingStrategies: ['深呼吸', '制定计划'],
        tags: ['工作压力'],
        location: '办公室',
        weather: '阴天',
        socialContext: '独自一人',
        physicalState: '疲劳'
      }
    ];
    
    dispatch({ type: 'SET_RECORDS', payload: sampleRecords });
  };

  // 便捷方法
  const addRecord = (recordData: Omit<EmotionRecord, 'id'>) => {
    const newRecord: EmotionRecord = {
      ...recordData,
      id: Date.now().toString()
    };
    
    dispatch({ type: 'ADD_RECORD', payload: newRecord });
  };

  const updateRecord = (id: string, updates: Partial<EmotionRecord>) => {
    dispatch({ type: 'UPDATE_RECORD', payload: { id, updates } });
  };

  const deleteRecord = (id: string) => {
    dispatch({ type: 'DELETE_RECORD', payload: id });
  };

  const setFilter = (filter: Partial<EmotionState['filter']>) => {
    dispatch({ type: 'SET_FILTER', payload: filter });
  };

  const showAddForm = () => {
    dispatch({ type: 'SET_SHOW_FORM', payload: true });
  };

  const showEditForm = (record: EmotionRecord) => {
    dispatch({ type: 'SET_EDITING_RECORD', payload: record });
  };

  const hideForm = () => {
    dispatch({ type: 'SET_SHOW_FORM', payload: false });
    dispatch({ type: 'SET_EDITING_RECORD', payload: null });
  };

  const value: EmotionContextType = {
    state,
    dispatch,
    addRecord,
    updateRecord,
    deleteRecord,
    setFilter,
    showAddForm,
    showEditForm,
    hideForm,
    loadRecords
  };

  return <EmotionContext.Provider value={value}>{children}</EmotionContext.Provider>;
};
