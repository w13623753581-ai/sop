import { CalendarEvent, CalendarTask, CalendarStats } from './types';
import { Task } from '../tasks/types';

export class CalendarService {
  private static instance: CalendarService;
  private events: CalendarEvent[] = [];
  private tasks: CalendarTask[] = [];

  private constructor() {}

  static getInstance(): CalendarService {
    if (!CalendarService.instance) {
      CalendarService.instance = new CalendarService();
    }
    return CalendarService.instance;
  }

  // 事件管理方法
  async getEvents(): Promise<CalendarEvent[]> {
    return this.events;
  }

  getAllEvents(): CalendarEvent[] {
    return this.events;
  }

  async createEvent(event: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>): Promise<CalendarEvent> {
    const newEvent: CalendarEvent = {
      ...event,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.events.push(newEvent);
    return newEvent;
  }

  async updateEvent(id: string, updates: Partial<CalendarEvent>): Promise<CalendarEvent | null> {
    const index = this.events.findIndex(event => event.id === id);
    if (index === -1) return null;

    const updatedEvent = {
      ...this.events[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.events[index] = updatedEvent;
    return updatedEvent;
  }

  async deleteEvent(id: string): Promise<boolean> {
    const initialLength = this.events.length;
    this.events = this.events.filter(event => event.id !== id);
    return this.events.length < initialLength;
  }

  // 任务同步方法
  syncTasksWithCalendar(tasks: Task[]): CalendarTask[] {
    this.tasks = tasks.map(task => ({
      id: task.id,
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate,
      estimatedTime: task.estimatedTime,
      category: task.category,
      color: this.getTaskColor(task.priority),
      allDay: true
    }));
    return this.tasks;
  }

  // 日期范围查询方法
  getEventsForDate(date: Date): CalendarEvent[] {
    return this.events.filter(event => {
      const eventDate = new Date(event.startDate);
      return this.isSameDay(eventDate, date);
    });
  }

  getTasksForDate(date: Date): CalendarTask[] {
    return this.tasks.filter(task => {
      if (!task.dueDate) return false;
      const taskDate = new Date(task.dueDate);
      return this.isSameDay(taskDate, date);
    });
  }

  getEventsForDateRange(startDate: Date, endDate: Date): CalendarEvent[] {
    return this.events.filter(event => {
      const eventStart = new Date(event.startDate);
      const eventEnd = new Date(event.endDate);
      return (eventStart >= startDate && eventStart <= endDate) ||
             (eventEnd >= startDate && eventEnd <= endDate) ||
             (eventStart <= startDate && eventEnd >= endDate);
    });
  }

  getTasksForDateRange(startDate: Date, endDate: Date): CalendarTask[] {
    return this.tasks.filter(task => {
      if (!task.dueDate) return false;
      const taskDate = new Date(task.dueDate);
      return taskDate >= startDate && taskDate <= endDate;
    });
  }

  // 统计方法
  getCalendarStats(): CalendarStats {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

    const upcomingEvents = this.events.filter(event => {
      const eventStart = new Date(event.startDate);
      return eventStart >= today && eventStart <= nextWeek;
    }).length;

    const totalTasks = this.tasks.length;
    const completedTasks = this.tasks.filter(task => task.status === 'completed').length;
    const overdueTasks = this.tasks.filter(task => {
      if (!task.dueDate) return false;
      const taskDate = new Date(task.dueDate);
      return taskDate < today && task.status !== 'completed';
    }).length;

    // 计算最繁忙的一天
    const dateCounts = new Map<string, number>();
    
    // 统计事件
    this.events.forEach(event => {
      const dateStr = this.formatDateKey(new Date(event.startDate));
      dateCounts.set(dateStr, (dateCounts.get(dateStr) || 0) + 1);
    });

    // 统计任务
    this.tasks.forEach(task => {
      if (task.dueDate) {
        const dateStr = this.formatDateKey(new Date(task.dueDate));
        dateCounts.set(dateStr, (dateCounts.get(dateStr) || 0) + 1);
      }
    });

    let busiestDay = { date: today, count: 0 };
    dateCounts.forEach((count, dateStr) => {
      if (count > busiestDay.count) {
        busiestDay = { date: new Date(dateStr), count };
      }
    });

    return {
      totalEvents: this.events.length,
      totalTasks,
      completedTasks,
      overdueTasks,
      upcomingEvents,
      busiestDay
    };
  }

  // 辅助方法
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private isSameDay(date1: Date, date2: Date): boolean {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
  }

  private formatDateKey(date: Date): string {
    return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  }

  private getTaskColor(priority: 'low' | 'medium' | 'high' | 'urgent'): string {
    switch (priority) {
      case 'urgent': return '#ef4444'; // red-500
      case 'high': return '#f97316'; // orange-500
      case 'medium': return '#eab308'; // yellow-500
      case 'low': return '#6b7280'; // gray-500
      default: return '#6b7280';
    }
  }

  // 数据持久化方法（可选）
  async saveToStorage(): Promise<void> {
    try {
      localStorage.setItem('calendar_events', JSON.stringify(this.events));
      localStorage.setItem('calendar_tasks', JSON.stringify(this.tasks));
    } catch (error) {
      console.error('Failed to save calendar data:', error);
    }
  }

  async loadFromStorage(): Promise<void> {
    try {
      const eventsData = localStorage.getItem('calendar_events');
      const tasksData = localStorage.getItem('calendar_tasks');
      
      if (eventsData) {
        this.events = JSON.parse(eventsData);
      }
      if (tasksData) {
        this.tasks = JSON.parse(tasksData);
      }
    } catch (error) {
      console.error('Failed to load calendar data:', error);
    }
  }

  // 数据导出方法
  exportData(): { events: CalendarEvent[]; tasks: CalendarTask[] } {
    return {
      events: this.events,
      tasks: this.tasks
    };
  }

  // 数据导入方法
  importData(data: { events?: CalendarEvent[]; tasks?: CalendarTask[] }): void {
    if (data.events) {
      this.events = data.events;
    }
    if (data.tasks) {
      this.tasks = data.tasks;
    }
  }
}