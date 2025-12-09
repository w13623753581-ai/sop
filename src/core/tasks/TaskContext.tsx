import { createContext, useContext, useReducer, ReactNode, useEffect, useState, useMemo } from 'react';

interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  category: string;
  dueDate: string | null;
  estimatedTime: number; // 分钟
  actualTime: number; // 分钟
  tags: string[];
  reminders: string[];
  repeat: string | null;
  subtasks: Task[];
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  userId: string;
  projectId: string | null;
  // 新增字段：支持大节点和小节点的层级结构
  parentId: string | null; // 父节点ID，null表示顶级节点
  isExpanded: boolean; // 是否展开（用于大节点）
  level: number; // 节点层级，0表示顶级节点
  progress: number; // 节点进度，0-100，由子节点完成情况计算
}

interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  inProgress: number;
  overdue: number;
  completionRate: number;
  averageCompletionTime: number;
}

interface TaskState {
  tasks: Task[];
  filteredTasks: Task[];
  selectedTask: Task | null;
  stats: TaskStats;
  filter: {
    status?: string[];
    priority?: string[];
    category?: string[];
    tags?: string[];
    dueDate?: 'today' | 'week' | 'month' | 'overdue' | null;
    searchTerm?: string;
  };
  sortBy: 'dueDate' | 'priority' | 'createdAt' | 'title';
  sortOrder: 'asc' | 'desc';
  viewMode: 'list' | 'board' | 'calendar';
  loading: boolean;
}

type TaskAction =
  | { type: 'SET_TASKS'; payload: Task[] }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: { id: string; updates: Partial<Task> } }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'SET_SELECTED_TASK'; payload: Task | null }
  | { type: 'SET_FILTER'; payload: Partial<TaskState['filter']> }
  | { type: 'SET_SORT'; payload: { sortBy: TaskState['sortBy']; sortOrder: TaskState['sortOrder'] } }
  | { type: 'SET_VIEW_MODE'; payload: TaskState['viewMode'] }
  | { type: 'SET_LOADING'; payload: boolean };

const initialState: TaskState = {
  tasks: [],
  filteredTasks: [],
  selectedTask: null,
  stats: {
    total: 0,
    completed: 0,
    pending: 0,
    inProgress: 0,
    overdue: 0,
    completionRate: 0,
    averageCompletionTime: 0
  },
  filter: {},
  sortBy: 'createdAt',
  sortOrder: 'desc',
  viewMode: 'list',
  loading: false
};

function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case 'SET_TASKS':
      return { 
        ...state, 
        tasks: action.payload, 
        loading: false 
      };
    
    case 'ADD_TASK':
      return { 
        ...state, 
        tasks: [...state.tasks, action.payload],
        loading: false
      };
    
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(task => 
          task.id === action.payload.id 
            ? { ...task, ...action.payload.updates, updatedAt: new Date().toISOString() }
            : task
        ),
        selectedTask: state.selectedTask?.id === action.payload.id 
          ? { ...state.selectedTask, ...action.payload.updates, updatedAt: new Date().toISOString() }
          : state.selectedTask,
        loading: false
      };
    
    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter(task => task.id !== action.payload),
        selectedTask: state.selectedTask?.id === action.payload ? null : state.selectedTask,
        loading: false
      };
    
    case 'SET_SELECTED_TASK':
      return { ...state, selectedTask: action.payload };
    
    case 'SET_FILTER':
      return { ...state, filter: { ...state.filter, ...action.payload } };
    
    case 'SET_SORT':
      return { 
        ...state, 
        sortBy: action.payload.sortBy, 
        sortOrder: action.payload.sortOrder 
      };
    
    case 'SET_VIEW_MODE':
      return { ...state, viewMode: action.payload };
    
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    default:
      return state;
  }
}

// 计算任务统计数据的函数
const calculateStats = (tasks: Task[]): TaskStats => {
  // 获取所有顶级任务（没有父节点的任务）
  const topLevelTasks = tasks.filter(task => !task.parentId);
  const total = topLevelTasks.length;
  const completed = topLevelTasks.filter(task => task.status === 'completed').length;
  const pending = topLevelTasks.filter(task => task.status === 'pending').length;
  const inProgress = topLevelTasks.filter(task => task.status === 'in_progress').length;
  
  const now = new Date();
  const overdue = topLevelTasks.filter(task => {
    return task.dueDate && new Date(task.dueDate) < now && task.status !== 'completed';
  }).length;
  
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  
  const completedTasks = topLevelTasks.filter(task => task.status === 'completed');
  const averageCompletionTime = completedTasks.length > 0
    ? Math.round(completedTasks.reduce((sum, task) => sum + task.actualTime, 0) / completedTasks.length)
    : 0;
  
  return {
    total,
    completed,
    pending,
    inProgress,
    overdue,
    completionRate,
    averageCompletionTime
  };
};

interface TaskContextType {
  state: TaskState;
  dispatch: React.Dispatch<TaskAction>;
  // 便捷方法
  tasks: Task[];
  filteredTasks: Task[];
  selectedTask: Task | null;
  isCreating: boolean;
  isEditing: boolean;
  filter: TaskState['filter'];
  sortBy: TaskState['sortBy'];
  sortOrder: TaskState['sortOrder'];
  viewMode: TaskState['viewMode'];
  stats: TaskStats;
  formData: Partial<Task>;
  setSelectedTask: (task: Task | null) => void;
  setIsCreating: (creating: boolean) => void;
  setIsEditing: (editing: boolean) => void;
  setFilter: (filter: Partial<TaskState['filter']>) => void;
  setSortBy: (sortBy: TaskState['sortBy']) => void;
  setSortOrder: (order: 'asc' | 'desc') => void;
  setViewMode: (viewMode: TaskState['viewMode']) => void;
  setFormData: (data: Partial<Task>) => void;
  createTask: (task: Partial<Task>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskStatus: (id: string) => void;
  addSubtask: (taskId: string, subtask: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSubtask: (taskId: string, subtaskId: string, updates: Partial<Task>) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  exportTasks: () => void;
  importTasks: (event: React.ChangeEvent<HTMLInputElement>) => void;
  resetFilters: () => void;
  applyFilters: () => void;
  sortTasks: () => void;
  // 新增方法：节点操作
  toggleNodeExpansion: (id: string) => void;
  addChildNode: (parentId: string, childData: Partial<Task>) => void;
  getChildTasks: (parentId: string) => Task[];
  buildTreeStructure: () => Task[];
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const useTaskContext = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTaskContext must be used within a TaskProvider');
  }
  return context;
};

interface TaskProviderProps {
  children: ReactNode;
}

export const TaskProvider: React.FC<TaskProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(taskReducer, initialState);
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<Task>>({
    title: '',
    description: '',
    priority: 'medium',
    status: 'pending',
    category: 'general',
    dueDate: null,
    estimatedTime: 30,
    tags: [],
    subtasks: []
  });

  // 从本地存储加载任务数据
  useEffect(() => {
    const loadTasksFromStorage = () => {
      try {
        const savedTasks = localStorage.getItem('sop-tasks');
        if (savedTasks) {
          const tasks = JSON.parse(savedTasks);
          dispatch({ type: 'SET_TASKS', payload: tasks });
        } else {
          // 如果没有保存的任务，初始化示例数据
          initializeSampleTasks();
        }
      } catch (error) {
        console.error('加载任务数据失败:', error);
        initializeSampleTasks();
      }
    };

    loadTasksFromStorage();
  }, []);

  // 当任务发生变化时，保存到本地存储
  useEffect(() => {
    if (state.tasks.length > 0) {
      try {
        localStorage.setItem('sop-tasks', JSON.stringify(state.tasks));
      } catch (error) {
        console.error('保存任务数据失败:', error);
      }
    }
  }, [state.tasks]);

  // 计算统计数据
  const stats = useMemo(() => calculateStats(state.tasks), [state.tasks]);

  // 应用过滤和排序
  const filteredTasks = useMemo(() => {
    let result = [...state.tasks];
    
    // 应用过滤器
    if (state.filter.status && state.filter.status.length > 0) {
      result = result.filter(task => state.filter.status!.includes(task.status));
    }
    
    if (state.filter.priority && state.filter.priority.length > 0) {
      result = result.filter(task => state.filter.priority!.includes(task.priority));
    }
    
    if (state.filter.category && state.filter.category.length > 0) {
      result = result.filter(task => state.filter.category!.includes(task.category));
    }
    
    if (state.filter.searchTerm) {
      const term = state.filter.searchTerm.toLowerCase();
      result = result.filter(task => 
        task.title.toLowerCase().includes(term) || 
        task.description.toLowerCase().includes(term)
      );
    }
    
    if (state.filter.dueDate) {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
      const monthFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
      
      switch (state.filter.dueDate) {
        case 'today':
          result = result.filter(task => {
            if (!task.dueDate) return false;
            const dueDate = new Date(task.dueDate);
            return dueDate >= today && dueDate < new Date(today.getTime() + 24 * 60 * 60 * 1000);
          });
          break;
        case 'week':
          result = result.filter(task => {
            if (!task.dueDate) return false;
            const dueDate = new Date(task.dueDate);
            return dueDate >= today && dueDate <= weekFromNow;
          });
          break;
        case 'month':
          result = result.filter(task => {
            if (!task.dueDate) return false;
            const dueDate = new Date(task.dueDate);
            return dueDate >= today && dueDate <= monthFromNow;
          });
          break;
        case 'overdue':
          result = result.filter(task => {
            if (!task.dueDate) return false;
            const dueDate = new Date(task.dueDate);
            return dueDate < today && task.status !== 'completed';
          });
          break;
      }
    }
    
    // 应用排序
    result.sort((a, b) => {
      let aValue: any;
      let bValue: any;
      
      switch (state.sortBy) {
        case 'dueDate':
          aValue = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
          bValue = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
          break;
        case 'priority':
          const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
          aValue = priorityOrder[a.priority as keyof typeof priorityOrder];
          bValue = priorityOrder[b.priority as keyof typeof priorityOrder];
          break;
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case 'createdAt':
        default:
          aValue = new Date(a.createdAt).getTime();
          bValue = new Date(b.createdAt).getTime();
          break;
      }
      
      if (aValue < bValue) return state.sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return state.sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
    
    return result;
  }, [state.tasks, state.filter, state.sortBy, state.sortOrder]);

  // 初始化示例任务数据
  const initializeSampleTasks = () => {
    const sampleTasks: Task[] = [
      {
        id: '1',
        title: '完成项目提案',
        description: '准备下周一的项目提案文档，包括预算和时间规划',
        priority: 'high',
        status: 'in_progress',
        category: '工作',
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedTime: 120,
        actualTime: 45,
        tags: ['重要', '项目'],
        reminders: ['2024-01-15T09:00:00Z'],
        repeat: null,
        subtasks: [],
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        completedAt: null,
        userId: 'user1',
        projectId: 'project1',
        // 新增字段
        parentId: null,
        isExpanded: true,
        level: 0,
        progress: 50
      },
      {
        id: '1-1',
        title: '收集市场数据',
        description: '收集相关市场数据和竞品分析',
        priority: 'medium',
        status: 'completed',
        category: '工作',
        dueDate: null,
        estimatedTime: 30,
        actualTime: 25,
        tags: [],
        reminders: [],
        repeat: null,
        subtasks: [],
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        userId: 'user1',
        projectId: null,
        // 新增字段
        parentId: '1',
        isExpanded: true,
        level: 1,
        progress: 100
      },
      {
        id: '1-2',
        title: '撰写提案文档',
        description: '根据收集的数据撰写详细的提案文档',
        priority: 'high',
        status: 'in_progress',
        category: '工作',
        dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedTime: 60,
        actualTime: 20,
        tags: [],
        reminders: [],
        repeat: null,
        subtasks: [],
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        completedAt: null,
        userId: 'user1',
        projectId: null,
        // 新增字段
        parentId: '1',
        isExpanded: true,
        level: 1,
        progress: 33
      },
      {
        id: '2',
        title: '团队会议',
        description: '讨论项目进展和下周计划',
        priority: 'medium',
        status: 'pending',
        category: '会议',
        dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedTime: 60,
        actualTime: 0,
        tags: ['团队', '会议'],
        reminders: ['2024-01-14T08:30:00Z'],
        repeat: 'weekly',
        subtasks: [],
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        completedAt: null,
        userId: 'user1',
        projectId: 'project1',
        // 新增字段
        parentId: null,
        isExpanded: true,
        level: 0,
        progress: 0
      },
      {
        id: '3',
        title: '学习新技术',
        description: '研究React 19的新特性和最佳实践',
        priority: 'low',
        status: 'pending',
        category: '学习',
        dueDate: null,
        estimatedTime: 180,
        actualTime: 0,
        tags: ['技术', 'React'],
        reminders: [],
        repeat: null,
        subtasks: [],
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        completedAt: null,
        userId: 'user1',
        projectId: null,
        // 新增字段
        parentId: null,
        isExpanded: true,
        level: 0,
        progress: 0
      }
    ];
    
    dispatch({ type: 'SET_TASKS', payload: sampleTasks });
  };

  // 便捷方法
  const createTask = (taskData: Partial<Task>) => {
    const newTask: Task = {
      id: Date.now().toString(),
      title: taskData.title || '',
      description: taskData.description || '',
      priority: taskData.priority || 'medium',
      status: taskData.status || 'pending',
      category: taskData.category || 'general',
      dueDate: taskData.dueDate || null,
      estimatedTime: taskData.estimatedTime || 30,
      actualTime: 0,
      tags: taskData.tags || [],
      reminders: taskData.reminders || [],
      repeat: taskData.repeat || null,
      subtasks: taskData.subtasks || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: null,
      userId: 'user1',
      projectId: taskData.projectId || null,
      // 新增字段的默认值
      parentId: taskData.parentId || null,
      isExpanded: taskData.isExpanded !== undefined ? taskData.isExpanded : true,
      level: taskData.level !== undefined ? taskData.level : 0,
      progress: taskData.progress !== undefined ? taskData.progress : 0
    };
    
    dispatch({ type: 'ADD_TASK', payload: newTask });
    
    // 如果有父节点，更新父节点的进度
    if (newTask.parentId) {
      const updatedTasks = updateParentProgress(newTask.parentId, [...state.tasks, newTask]);
      dispatch({ type: 'SET_TASKS', payload: updatedTasks });
    }
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    // 如果更新的是状态，需要计算进度
    if (updates.status) {
      let progress = 0;
      switch (updates.status) {
        case 'completed':
          progress = 100;
          break;
        case 'in_progress':
          progress = 50;
          break;
        case 'pending':
        default:
          progress = 0;
          break;
      }
      updates.progress = progress;
    }
    
    dispatch({ type: 'UPDATE_TASK', payload: { id, updates } });
    
    // 如果当前任务有父节点，更新父节点的进度
    const task = state.tasks.find(t => t.id === id);
    if (task && task.parentId) {
      const updatedTasks = updateParentProgress(task.parentId, state.tasks.map(t => 
        t.id === id ? { ...t, ...updates } : t
      ));
      dispatch({ type: 'SET_TASKS', payload: updatedTasks });
    }
  };

  const deleteTask = (id: string) => {
    // 获取要删除的任务
    const taskToDelete = state.tasks.find(t => t.id === id);
    if (!taskToDelete) return;
    
    // 获取所有子任务
    const childTasks = state.tasks.filter(t => t.parentId === id);
    
    // 删除任务及其所有子任务
    const tasksToDelete = [id, ...childTasks.map(t => t.id)];
    const updatedTasks = state.tasks.filter(t => !tasksToDelete.includes(t.id));
    
    dispatch({ type: 'SET_TASKS', payload: updatedTasks });
    
    // 如果删除的任务有父节点，更新父节点的进度
    if (taskToDelete.parentId) {
      const finalTasks = updateParentProgress(taskToDelete.parentId, updatedTasks);
      dispatch({ type: 'SET_TASKS', payload: finalTasks });
    }
  };

  const toggleTaskStatus = (id: string) => {
    const task = state.tasks.find(t => t.id === id);
    if (!task) return;
    
    let newStatus: Task['status'];
    if (task.status === 'completed') {
      newStatus = 'pending';
    } else if (task.status === 'pending') {
      newStatus = 'in_progress';
    } else {
      newStatus = 'completed';
    }
    
    const updates: Partial<Task> = { status: newStatus };
    if (newStatus === 'completed') {
      updates.completedAt = new Date().toISOString();
    } else {
      updates.completedAt = null;
    }
    
    updateTask(id, updates);
  };

  const addSubtask = (taskId: string, subtaskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const newSubtask: Task = {
      ...subtaskData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    updateTask(taskId, { subtasks: [...task.subtasks, newSubtask] });
  };

  const updateSubtask = (taskId: string, subtaskId: string, updates: Partial<Task>) => {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const updatedSubtasks = task.subtasks.map(subtask =>
      subtask.id === subtaskId ? { ...subtask, ...updates, updatedAt: new Date().toISOString() } : subtask
    );
    
    updateTask(taskId, { subtasks: updatedSubtasks });
  };

  const deleteSubtask = (taskId: string, subtaskId: string) => {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const updatedSubtasks = task.subtasks.filter(subtask => subtask.id !== subtaskId);
    updateTask(taskId, { subtasks: updatedSubtasks });
  };

  const exportTasks = () => {
    try {
      const dataStr = JSON.stringify(state.tasks, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      const exportFileDefaultName = `tasks-${new Date().toISOString().split('T')[0]}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
    } catch (error) {
      console.error('导出任务失败:', error);
    }
  };

  const importTasks = (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = event.target.files?.[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedTasks = JSON.parse(e.target?.result as string);
          dispatch({ type: 'SET_TASKS', payload: importedTasks });
        } catch (error) {
          console.error('解析导入文件失败:', error);
        }
      };
      reader.readAsText(file);
    } catch (error) {
      console.error('导入任务失败:', error);
    }
  };

  const resetFilters = () => {
    dispatch({ type: 'SET_FILTER', payload: {} });
  };

  const applyFilters = () => {
    // 过滤逻辑已在 useMemo 中实现
  };

  const sortTasks = () => {
    // 排序逻辑已在 useMemo 中实现
  };

  // 新增方法：切换节点的展开/折叠状态
  const toggleNodeExpansion = (id: string) => {
    const task = state.tasks.find(t => t.id === id);
    if (!task) return;
    
    updateTask(id, { isExpanded: !task.isExpanded });
  };
  
  // 新增方法：添加子节点
  const addChildNode = (parentId: string, childData: Partial<Task>) => {
    const parentTask = state.tasks.find(t => t.id === parentId);
    if (!parentTask) return;
    
    // 确保父节点是展开状态
    if (!parentTask.isExpanded) {
      updateTask(parentId, { isExpanded: true });
    }
    
    // 创建子节点，设置父节点ID和层级
    const childTaskData = {
      ...childData,
      parentId,
      level: parentTask.level + 1
    };
    
    createTask(childTaskData);
  };
  
  // 新增方法：获取任务的子节点
  const getChildTasks = (parentId: string): Task[] => {
    return state.tasks.filter(task => task.parentId === parentId);
  };
  
  // 新增方法：构建树形结构数据
  const buildTreeStructure = (): Task[] => {
    // 获取所有顶级任务
    const topLevelTasks = state.tasks.filter(task => !task.parentId);
    
    // 递归构建树形结构
    const buildNodeTree = (task: Task): Task => {
      const children = getChildTasks(task.id);
      return {
        ...task,
        subtasks: children.map(child => buildNodeTree(child))
      };
    };
    
    return topLevelTasks.map(task => buildNodeTree(task));
  };

  const value: TaskContextType = {
    state,
    dispatch,
    // 直接提供状态值
    tasks: state.tasks,
    filteredTasks,
    selectedTask: state.selectedTask,
    isCreating,
    isEditing,
    filter: state.filter,
    sortBy: state.sortBy,
    sortOrder: state.sortOrder,
    viewMode: state.viewMode,
    stats,
    formData,
    // 提供设置方法
    setSelectedTask: (task) => dispatch({ type: 'SET_SELECTED_TASK', payload: task }),
    setIsCreating,
    setIsEditing,
    setFilter: (filter) => dispatch({ type: 'SET_FILTER', payload: filter }),
    setSortBy: (sortBy) => dispatch({ type: 'SET_SORT', payload: { sortBy, sortOrder: state.sortOrder } }),
    setSortOrder: (sortOrder) => dispatch({ type: 'SET_SORT', payload: { sortBy: state.sortBy, sortOrder } }),
    setViewMode: (viewMode) => dispatch({ type: 'SET_VIEW_MODE', payload: viewMode }),
    setFormData,
    // 提供操作方法
    createTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
    addSubtask,
    updateSubtask,
    deleteSubtask,
    exportTasks,
    importTasks,
    resetFilters,
    applyFilters,
    sortTasks,
    // 新增方法：节点操作
    toggleNodeExpansion,
    addChildNode,
    getChildTasks,
    buildTreeStructure
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};

  // 计算父节点进度的函数
  const calculateParentProgress = (parentTask: Task, allTasks: Task[]): number => {
    // 获取所有直接子任务
    const childTasks = allTasks.filter(task => task.parentId === parentTask.id);
    
    if (childTasks.length === 0) {
      // 如果没有子任务，进度基于自身状态
      return parentTask.status === 'completed' ? 100 : 
             parentTask.status === 'in_progress' ? 50 : 0;
    }
    
    // 计算所有子任务的平均进度
    const totalProgress = childTasks.reduce((sum, child) => sum + child.progress, 0);
    return Math.round(totalProgress / childTasks.length);
  };
  
  // 递归更新所有父节点的进度
  const updateParentProgress = (taskId: string, allTasks: Task[]): Task[] => {
    const task = allTasks.find(t => t.id === taskId);
    if (!task) return allTasks;
    
    // 更新当前任务的进度
    const updatedTasks = allTasks.map(t => 
      t.id === taskId ? { ...t, progress: calculateParentProgress(t, allTasks) } : t
    );
    
    // 如果当前任务有父节点，递归更新父节点
    if (task.parentId) {
      return updateParentProgress(task.parentId, updatedTasks);
    }
    
    return updatedTasks;
  };

  // 新增方法：切换节点的展开/折叠状态
  const toggleNodeExpansion = (id: string) => {
    const task = state.tasks.find(t => t.id === id);
    if (!task) return;
    
    updateTask(id, { isExpanded: !task.isExpanded });
  };
  
  // 新增方法：添加子节点
  const addChildNode = (parentId: string, childData: Partial<Task>) => {
    const parentTask = state.tasks.find(t => t.id === parentId);
    if (!parentTask) return;
    
    // 确保父节点是展开状态
    if (!parentTask.isExpanded) {
      updateTask(parentId, { isExpanded: true });
    }
    
    // 创建子节点，设置父节点ID和层级
    const childTaskData = {
      ...childData,
      parentId,
      level: parentTask.level + 1
    };
    
    createTask(childTaskData);
  };
  
  // 新增方法：获取任务的子节点
  const getChildTasks = (parentId: string): Task[] => {
    return state.tasks.filter(task => task.parentId === parentId);
  };
  
  // 新增方法：构建树形结构数据
  const buildTreeStructure = (): Task[] => {
    // 获取所有顶级任务
    const topLevelTasks = state.tasks.filter(task => !task.parentId);
    
    // 递归构建树形结构
    const buildNodeTree = (task: Task): Task => {
      const children = getChildTasks(task.id);
      return {
        ...task,
        subtasks: children.map(child => buildNodeTree(child))
      };
    };
    
    return topLevelTasks.map(task => buildNodeTree(task));
  };