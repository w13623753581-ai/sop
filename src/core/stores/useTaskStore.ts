import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Task } from '../../types';
import { UnifiedDataService } from '../unified/UnifiedDataService';

// 任务状态类型定义
export interface TaskState {
  // 任务数据
  tasks: Task[];
  filteredTasks: Task[];
  selectedTask: Task | null;
  
  // 筛选和排序状态
  filter: {
    status: string;
    priority: string;
    category: string;
    searchTerm: string;
    dueDate: string;
    tags: string[];
  };
  sortBy: 'dueDate' | 'priority' | 'createdAt' | 'title';
  sortOrder: 'asc' | 'desc';
  viewMode: 'list' | 'kanban' | 'calendar';
  
  // 表单状态
  isCreating: boolean;
  isEditing: boolean;
  formData: Partial<Task>;
  
  // 加载状态
  isLoading: boolean;
  error: string | null;
  
  // 统计数据
  stats: {
    total: number;
    completed: number;
    inProgress: number;
    pending: number;
    overdue: number;
    completionRate: number;
  };
  
  // 方法
  fetchTasks: () => Promise<void>;
  setSelectedTask: (task: Task | null) => void;
  setIsCreating: (isCreating: boolean) => void;
  setIsEditing: (isEditing: boolean) => void;
  setFormData: (data: Partial<Task>) => void;
  createTask: (task: Partial<Task>) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTaskStatus: (id: string) => Promise<void>;
  addSubtask: (taskId: string, subtask: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateSubtask: (taskId: string, subtaskId: string, updates: Partial<Task>) => Promise<void>;
  deleteSubtask: (taskId: string, subtaskId: string) => Promise<void>;
  setFilter: (filter: Partial<TaskState['filter']>) => void;
  setSortBy: (sortBy: TaskState['sortBy']) => void;
  setSortOrder: (order: 'asc' | 'desc') => void;
  setViewMode: (viewMode: TaskState['viewMode']) => void;
  applyFilters: () => void;
  sortTasks: () => void;
  resetFilters: () => void;
  resetState: () => void;
}

// 创建任务状态store
export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      // 初始状态
      tasks: [],
      filteredTasks: [],
      selectedTask: null,
      filter: {
        status: 'all',
        priority: 'all',
        category: 'all',
        searchTerm: '',
        dueDate: '',
        tags: []
      },
      sortBy: 'createdAt',
      sortOrder: 'desc',
      viewMode: 'list',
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
        subtasks: []
      },
      isLoading: false,
      error: null,
      stats: {
        total: 0,
        completed: 0,
        inProgress: 0,
        pending: 0,
        overdue: 0,
        completionRate: 0
      },
      
      // 方法实现
      fetchTasks: async () => {
        set({ isLoading: true, error: null });
        try {
          const unifiedDataService = UnifiedDataService.getInstance();
          const tasks = await unifiedDataService.getAllTasks();
          set({ tasks, isLoading: false });
          get().applyFilters();
          get().updateStats();
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },
      
      setSelectedTask: (selectedTask) => set({ selectedTask }),
      
      setIsCreating: (isCreating) => set({ isCreating }),
      
      setIsEditing: (isEditing) => set({ isEditing }),
      
      setFormData: (formData) => set({ formData }),
      
      createTask: async (task) => {
        set({ isLoading: true, error: null });
        try {
          const unifiedDataService = UnifiedDataService.getInstance();
          const newTask = await unifiedDataService.createTask(task as Task);
          set((state) => ({
            tasks: [...state.tasks, newTask],
            isLoading: false,
            isCreating: false,
            formData: {
              title: '',
              description: '',
              priority: 'medium',
              status: 'pending',
              category: 'general',
              dueDate: null,
              estimatedTime: 30,
              tags: [],
              subtasks: []
            }
          }));
          get().applyFilters();
          get().updateStats();
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },
      
      updateTask: async (id, updates) => {
        set({ isLoading: true, error: null });
        try {
          const unifiedDataService = UnifiedDataService.getInstance();
          const updatedTask = await unifiedDataService.updateTask(id, updates);
          set((state) => ({
            tasks: state.tasks.map((task) =>
              task.id === id ? updatedTask : task
            ),
            selectedTask: state.selectedTask?.id === id ? updatedTask : state.selectedTask,
            isLoading: false,
            isEditing: false
          }));
          get().applyFilters();
          get().updateStats();
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },
      
      deleteTask: async (id) => {
        set({ isLoading: true, error: null });
        try {
          const unifiedDataService = UnifiedDataService.getInstance();
          await unifiedDataService.deleteTask(id);
          set((state) => ({
            tasks: state.tasks.filter((task) => task.id !== id),
            selectedTask: state.selectedTask?.id === id ? null : state.selectedTask,
            isLoading: false
          }));
          get().applyFilters();
          get().updateStats();
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },
      
      toggleTaskStatus: async (id) => {
        set({ isLoading: true, error: null });
        try {
          const unifiedDataService = UnifiedDataService.getInstance();
          const task = await unifiedDataService.getTaskById(id);
          if (task) {
            const newStatus = task.status === 'completed' ? 'pending' : 'completed';
            await get().updateTask(id, { status: newStatus });
          }
          set({ isLoading: false });
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },
      
      addSubtask: async (taskId, subtask) => {
        set({ isLoading: true, error: null });
        try {
          const unifiedDataService = UnifiedDataService.getInstance();
          const task = await unifiedDataService.getTaskById(taskId);
          if (task) {
            const updatedSubtasks = [...(task.subtasks || []), subtask as Task];
            await get().updateTask(taskId, { subtasks: updatedSubtasks });
          }
          set({ isLoading: false });
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },
      
      updateSubtask: async (taskId, subtaskId, updates) => {
        set({ isLoading: true, error: null });
        try {
          const unifiedDataService = UnifiedDataService.getInstance();
          const task = await unifiedDataService.getTaskById(taskId);
          if (task && task.subtasks) {
            const updatedSubtasks = task.subtasks.map((subtask) =>
              subtask.id === subtaskId ? { ...subtask, ...updates } : subtask
            );
            await get().updateTask(taskId, { subtasks: updatedSubtasks });
          }
          set({ isLoading: false });
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },
      
      deleteSubtask: async (taskId, subtaskId) => {
        set({ isLoading: true, error: null });
        try {
          const unifiedDataService = UnifiedDataService.getInstance();
          const task = await unifiedDataService.getTaskById(taskId);
          if (task && task.subtasks) {
            const updatedSubtasks = task.subtasks.filter((subtask) => subtask.id !== subtaskId);
            await get().updateTask(taskId, { subtasks: updatedSubtasks });
          }
          set({ isLoading: false });
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },
      
      setFilter: (filter) => {
        set((state) => ({
          filter: { ...state.filter, ...filter }
        }));
        get().applyFilters();
      },
      
      setSortBy: (sortBy) => {
        set({ sortBy });
        get().sortTasks();
      },
      
      setSortOrder: (sortOrder) => {
        set({ sortOrder });
        get().sortTasks();
      },
      
      setViewMode: (viewMode) => set({ viewMode }),
      
      applyFilters: () => {
        const { tasks, filter } = get();
        let filtered = [...tasks];
        
        // 应用筛选条件
        if (filter.status !== 'all') {
          filtered = filtered.filter(task => task.status === filter.status);
        }
        
        if (filter.priority !== 'all') {
          filtered = filtered.filter(task => task.priority === filter.priority);
        }
        
        if (filter.category !== 'all') {
          filtered = filtered.filter(task => task.category === filter.category);
        }
        
        if (filter.searchTerm) {
          const searchLower = filter.searchTerm.toLowerCase();
          filtered = filtered.filter(task => 
            task.title.toLowerCase().includes(searchLower) ||
            (task.description && task.description.toLowerCase().includes(searchLower))
          );
        }
        
        if (filter.dueDate) {
          const dueDate = new Date(filter.dueDate);
          filtered = filtered.filter(task => {
            if (!task.dueDate) return false;
            const taskDueDate = new Date(task.dueDate);
            return taskDueDate.toDateString() === dueDate.toDateString();
          });
        }
        
        if (filter.tags.length > 0) {
          filtered = filtered.filter(task => 
            task.tags && task.tags.some(tag => filter.tags.includes(tag))
          );
        }
        
        set({ filteredTasks: filtered });
        get().sortTasks();
        get().updateStats();
      },
      
      sortTasks: () => {
        const { filteredTasks, sortBy, sortOrder } = get();
        const sorted = [...filteredTasks].sort((a, b) => {
          let aVal: any, bVal: any;
          
          switch (sortBy) {
            case 'dueDate':
              aVal = a.dueDate ? new Date(a.dueDate).getTime() : 0;
              bVal = b.dueDate ? new Date(b.dueDate).getTime() : 0;
              break;
            case 'priority':
              const priorityOrder = { urgent: 3, high: 2, medium: 1, low: 0 };
              aVal = priorityOrder[a.priority] || 0;
              bVal = priorityOrder[b.priority] || 0;
              break;
            case 'createdAt':
              aVal = new Date(a.createdAt).getTime();
              bVal = new Date(b.createdAt).getTime();
              break;
            case 'title':
              aVal = a.title.toLowerCase();
              bVal = b.title.toLowerCase();
              break;
            default:
              aVal = 0;
              bVal = 0;
          }
          
          if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
          if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
          return 0;
        });
        
        set({ filteredTasks: sorted });
      },
      
      resetFilters: () => {
        set({
          filter: {
            status: 'all',
            priority: 'all',
            category: 'all',
            searchTerm: '',
            dueDate: '',
            tags: []
          }
        });
        get().applyFilters();
      },
      
      updateStats: () => {
        const { tasks } = get();
        const now = new Date();
        
        const total = tasks.length;
        const completed = tasks.filter(task => task.status === 'completed').length;
        const inProgress = tasks.filter(task => task.status === 'in_progress').length;
        const pending = tasks.filter(task => task.status === 'pending').length;
        
        const overdue = tasks.filter(task => {
          if (!task.dueDate) return false;
          return new Date(task.dueDate) < now && task.status !== 'completed';
        }).length;
        
        const completionRate = total > 0 ? (completed / total) * 100 : 0;
        
        set({ stats: { total, completed, inProgress, pending, overdue, completionRate } });
      },
      
      resetState: () => {
        set({
          tasks: [],
          filteredTasks: [],
          selectedTask: null,
          filter: {
            status: 'all',
            priority: 'all',
            category: 'all',
            searchTerm: '',
            dueDate: '',
            tags: []
          },
          sortBy: 'createdAt',
          sortOrder: 'desc',
          viewMode: 'list',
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
            subtasks: []
          },
          isLoading: false,
          error: null,
          stats: {
            total: 0,
            completed: 0,
            inProgress: 0,
            pending: 0,
            overdue: 0,
            completionRate: 0
          }
        });
      }
    }),
    {
      name: 'sop-task-state',
      version: 1,
      partialize: (state) => ({
        tasks: state.tasks,
        filter: state.filter,
        sortBy: state.sortBy,
        sortOrder: state.sortOrder,
        viewMode: state.viewMode
      })
    }
  )
);