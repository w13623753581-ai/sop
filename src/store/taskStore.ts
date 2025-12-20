import { create } from 'zustand';
import { Task, TaskStatus, TaskPriority } from '../core/unified/UnifiedDataModel';
import { UnifiedDataService } from '../core/unified/UnifiedDataService';

interface TaskFilter {
  status?: string[];
  priority?: string[];
  category?: string[];
  tags?: string[];
  dueDate?: 'today' | 'week' | 'month' | 'overdue' | null;
  searchTerm?: string;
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

interface TaskStore {
  // 状态
  tasks: Task[];
  filteredTasks: Task[];
  selectedTask: Task | null;
  stats: TaskStats;
  filter: TaskFilter;
  sortBy: 'dueDate' | 'priority' | 'createdAt' | 'title';
  sortOrder: 'asc' | 'desc';
  viewMode: 'list' | 'board' | 'calendar';
  loading: boolean;
  isCreating: boolean;
  isEditing: boolean;
  formData: Partial<Task>;

  // 操作方法
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  setSelectedTask: (task: Task | null) => void;
  setFilter: (filter: Partial<TaskFilter>) => void;
  setSortBy: (sortBy: TaskStore['sortBy']) => void;
  setSortOrder: (sortOrder: 'asc' | 'desc') => void;
  setViewMode: (viewMode: TaskStore['viewMode']) => void;
  setIsCreating: (isCreating: boolean) => void;
  setIsEditing: (isEditing: boolean) => void;
  setFormData: (formData: Partial<Task>) => void;
  resetFilters: () => void;
  createTask: (taskData: Partial<Task>) => void;
  toggleTaskStatus: (id: string) => void;
  addSubtask: (taskId: string, subtaskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSubtask: (taskId: string, subtaskId: string, updates: Partial<Task>) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  exportTasks: () => void;
  importTasks: (event: React.ChangeEvent<HTMLInputElement>) => void;
  toggleNodeExpansion: (id: string) => void;
  addChildNode: (parentId: string, childData: Partial<Task>) => void;
  getChildTasks: (parentId: string) => Task[];
  buildTreeStructure: () => Task[];
  getTodayTasks: (tasks?: Task[]) => Task[];
  toggleTodayTask: (id: string) => void;
  markAsTodayTask: (id: string) => void;
  resetState: () => void;
}

// 统一数据服务实例
const unifiedDataService = UnifiedDataService.getInstance();

// 计算任务统计数据的函数
const calculateStats = (tasks: Task[]): TaskStats => {
  const total = tasks.length;
  const completed = tasks.filter(task => task.status === 'completed').length;
  const pending = tasks.filter(task => task.status === 'pending').length;
  const inProgress = tasks.filter(task => task.status === 'in_progress').length;
  
  const now = new Date();
  const overdue = tasks.filter(task => {
    return task.dueDate && new Date(task.dueDate) < now && task.status !== 'completed';
  }).length;
  
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  
  const completedTasks = tasks.filter(task => task.status === 'completed');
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

// 获取今日任务的函数
const getTodayTasks = (tasks: Task[]): Task[] => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
  
  return tasks.filter(task => {
    if (task.isToday) {
      return true;
    }
    
    if (task.dueDate) {
      const dueDate = new Date(task.dueDate);
      return dueDate >= today && dueDate < tomorrow;
    }
    
    return false;
  });
};

// 计算父节点进度的函数
const calculateParentProgress = (parentTaskId: string, allTasks: Task[]): number => {
  const parentTask = allTasks.find(t => t.id === parentTaskId);
  if (!parentTask) return 0;
  
  const childTasks = allTasks.filter(task => task.parentId === parentTaskId);
  
  if (childTasks.length === 0) {
    return parentTask.status === 'completed' ? 100 : 
           parentTask.status === 'in_progress' ? 50 : 0;
  }
  
  const totalProgress = childTasks.reduce((sum, child) => sum + child.progress, 0);
  return Math.round(totalProgress / childTasks.length);
};

// 创建任务存储
export const useTaskStore = create<TaskStore>((set, get) => ({
  // 初始状态
  tasks: [],
  filteredTasks: [],
  selectedTask: null,
  stats: calculateStats([]),
  filter: {},
  sortBy: 'createdAt',
  sortOrder: 'desc',
  viewMode: 'list',
  loading: false,
  isCreating: false,
  isEditing: false,
  formData: {
    title: '',
    description: '',
    priority: 'medium',
    status: 'pending',
    category: 'general',
    dueDate: null,
    estimatedTime: 30,
    tags: [],
    parentId: null,
    isExpanded: true,
    level: 0,
    progress: 0
  },

  // 操作方法
  setTasks: (tasks) => {
    const filtered = get().filteredTasks;
    const stats = calculateStats(tasks);
    set({ tasks, stats, filteredTasks: filtered });
  },

  addTask: (task) => {
    const tasks = [...get().tasks, task];
    const stats = calculateStats(tasks);
    set({ tasks, stats });
  },

  updateTask: (id, updates) => {
    const tasks = get().tasks.map(task => 
      task.id === id 
        ? { ...task, ...updates, updatedAt: new Date().toISOString() }
        : task
    );
    const selectedTask = get().selectedTask?.id === id 
      ? { ...get().selectedTask, ...updates, updatedAt: new Date().toISOString() } as Task
      : get().selectedTask;
    const stats = calculateStats(tasks);
    set({ tasks, selectedTask, stats });

    // 如果更新了任务状态，更新父任务进度
    const updatedTask = tasks.find(t => t.id === id);
    if (updatedTask && updatedTask.parentId) {
      get().updateParentProgress(updatedTask.parentId);
    }
  },

  deleteTask: (id) => {
    const tasks = get().tasks.filter(task => task.id !== id);
    const selectedTask = get().selectedTask?.id === id ? null : get().selectedTask;
    const stats = calculateStats(tasks);
    set({ tasks, selectedTask, stats });
  },

  setSelectedTask: (task) => set({ selectedTask: task }),

  setFilter: (filter) => {
    const newFilter = { ...get().filter, ...filter };
    set({ filter: newFilter });
    get().applyFilters();
  },

  setSortBy: (sortBy) => {
    set({ sortBy });
    get().applyFilters();
  },

  setSortOrder: (sortOrder) => {
    set({ sortOrder });
    get().applyFilters();
  },

  setViewMode: (viewMode) => set({ viewMode }),

  setIsCreating: (isCreating) => set({ isCreating }),

  setIsEditing: (isEditing) => set({ isEditing }),

  setFormData: (formData) => set({ formData }),



  // 应用过滤和排序
  applyFilters: () => {
    const { tasks, filter, sortBy, sortOrder } = get();
    let result = [...tasks];
    
    // 应用过滤器
    if (filter.status && filter.status.length > 0) {
      result = result.filter(task => filter.status!.includes(task.status));
    }
    
    if (filter.priority && filter.priority.length > 0) {
      result = result.filter(task => filter.priority!.includes(task.priority));
    }
    
    if (filter.category && filter.category.length > 0) {
      result = result.filter(task => filter.category!.includes(task.category));
    }
    
    if (filter.searchTerm) {
      const term = filter.searchTerm.toLowerCase();
      result = result.filter(task => 
        task.title.toLowerCase().includes(term) || 
        task.description?.toLowerCase().includes(term)
      );
    }
    
    if (filter.dueDate) {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
      const monthFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
      
      switch (filter.dueDate) {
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
      
      switch (sortBy) {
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
      
      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
    
    set({ filteredTasks: result });
  },

  // 任务操作方法
  createTask: (taskData) => {
    const newTask = unifiedDataService.createTask({
      title: taskData.title || '',
      description: taskData.description || '',
      priority: taskData.priority || 'medium',
      status: taskData.status || 'pending',
      category: taskData.category || 'general',
      dueDate: taskData.dueDate || null,
      estimatedTime: taskData.estimatedTime || 30,
      actualTime: 0,
      completedAt: null,
      tags: taskData.tags || [],
      reminders: taskData.reminders || [],
      repeat: taskData.repeat || null,
      subtasks: taskData.subtasks || [],
      userId: 'user1',
      projectId: taskData.projectId || null,
      parentId: taskData.parentId || null,
      isExpanded: taskData.isExpanded !== undefined ? taskData.isExpanded : true,
      level: taskData.level !== undefined ? taskData.level : 0,
      progress: taskData.progress !== undefined ? taskData.progress : 0,
      pomodoros: 0,
      isCalendarEvent: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    get().addTask(newTask);
    
    // 如果有父节点，更新父节点的进度
    if (newTask.parentId) {
      get().updateParentProgress(newTask.parentId);
    }
  },

  toggleTaskStatus: (id) => {
    const task = get().tasks.find(t => t.id === id);
    if (!task) return;
    
    let newStatus: TaskStatus;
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
    
    get().updateTask(id, updates);
  },

  addSubtask: (taskId, subtaskData) => {
    const task = get().tasks.find(t => t.id === taskId);
    if (!task) return;
    
    // 创建新子任务
    const newSubtask = unifiedDataService.createTask({
      ...subtaskData,
      parentId: taskId,
      level: task.level + 1,
      progress: 0,
      pomodoros: 0,
      userId: 'user1',
      projectId: null,
      isCalendarEvent: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    get().addTask(newSubtask);
    
    // 更新父任务的子任务列表
    const updatedSubtasks = [...(task.subtasks || []), newSubtask];
    get().updateTask(taskId, { subtasks: updatedSubtasks });
  },

  updateSubtask: (taskId, subtaskId, updates) => {
    const task = get().tasks.find(t => t.id === taskId);
    if (!task) return;
    
    // 直接更新子任务
    get().updateTask(subtaskId, updates);
    
    // 更新父任务的子任务列表
    const updatedSubtasks = task.subtasks.map(subtask =>
      subtask.id === subtaskId ? { ...subtask, ...updates, updatedAt: new Date().toISOString() } : subtask
    );
    get().updateTask(taskId, { subtasks: updatedSubtasks });
  },

  deleteSubtask: (taskId, subtaskId) => {
    // 直接删除子任务
    get().deleteTask(subtaskId);
    
    // 更新父任务的子任务列表
    const task = get().tasks.find(t => t.id === taskId);
    if (task) {
      const updatedSubtasks = task.subtasks.filter(subtask => subtask.id !== subtaskId);
      get().updateTask(taskId, { subtasks: updatedSubtasks });
    }
  },

  exportTasks: () => {
    const tasks = get().tasks;
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `tasks-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  },

  importTasks: (event) => {
    try {
      const file = event.target.files?.[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedTasks = JSON.parse(e.target?.result as string);
          // 清除现有任务
          const existingTasks = get().tasks;
          existingTasks.forEach(task => {
            unifiedDataService.deleteTask(task.id);
          });
          
          // 导入新任务
          importedTasks.forEach((task: Task) => {
            unifiedDataService.createTask(task);
          });
          
          // 更新状态
          get().setTasks(importedTasks);
        } catch (error) {
          console.error('解析导入文件失败:', error);
        }
      };
      reader.readAsText(file);
    } catch (error) {
      console.error('导入任务失败:', error);
    }
  },

  resetFilters: () => {
    set({ filter: {} });
    get().applyFilters();
  },

  // 节点操作方法
  toggleNodeExpansion: (id) => {
    const task = get().tasks.find(t => t.id === id);
    if (!task) return;
    
    get().updateTask(id, { isExpanded: !task.isExpanded });
  },

  addChildNode: (parentId, childData) => {
    const parentTask = get().tasks.find(t => t.id === parentId);
    if (!parentTask) return;
    
    // 确保父节点是展开状态
    if (!parentTask.isExpanded) {
      get().updateTask(parentId, { isExpanded: true });
    }
    
    // 创建子节点，设置父节点ID和层级
    get().createTask({
      ...childData,
      parentId,
      level: parentTask.level + 1
    });
  },

  getChildTasks: (parentId) => {
    return get().tasks.filter(task => task.parentId === parentId);
  },

  buildTreeStructure: () => {
    // 获取所有顶级任务
    const topLevelTasks = get().tasks.filter(task => !task.parentId);
    
    // 递归构建树形结构
    const buildNodeTree = (task: Task): Task => {
      const children = get().getChildTasks(task.id);
      return {
        ...task,
        subtasks: children.map(child => buildNodeTree(child))
      };
    };
    
    return topLevelTasks.map(task => buildNodeTree(task));
  },

  // 今日任务管理
  getTodayTasks: (tasks) => {
    const taskList = tasks || get().tasks;
    return getTodayTasks(taskList);
  },

  toggleTodayTask: (id) => {
    const task = get().tasks.find(t => t.id === id);
    if (!task) return;
    
    get().updateTask(id, { isToday: !task.isToday });
  },

  markAsTodayTask: (id) => {
    get().updateTask(id, { isToday: true });
  },

  resetState: () => {
    // 清空统一数据服务中的所有任务数据
    const existingTasks = get().tasks;
    existingTasks.forEach(task => {
      unifiedDataService.deleteTask(task.id);
    });
    
    set({
      tasks: [],
      filteredTasks: [],
      selectedTask: null,
      stats: calculateStats([]),
      filter: {},
      sortBy: 'createdAt',
      sortOrder: 'desc',
      viewMode: 'list',
      loading: false,
      isCreating: false,
      isEditing: false,
      formData: {
        title: '',
        description: '',
        priority: 'medium',
        status: 'pending',
        category: 'general',
        dueDate: null,
        estimatedTime: 30,
        tags: [],
        parentId: null,
        isExpanded: true,
        level: 0,
        progress: 0
      }
    });
  },

  // 辅助方法：更新父任务进度
  updateParentProgress: (taskId) => {
    const task = get().tasks.find(t => t.id === taskId);
    if (!task) return;
    
    // 获取当前所有任务
    const allTasks = unifiedDataService.getTasks();
    
    // 计算并更新当前任务的进度
    const newProgress = calculateParentProgress(taskId, allTasks);
    unifiedDataService.updateTask(taskId, { progress: newProgress });
    get().updateTask(taskId, { progress: newProgress });
    
    // 如果当前任务有父节点，递归更新父节点
    if (task.parentId) {
      get().updateParentProgress(task.parentId);
    }
  }
}));
