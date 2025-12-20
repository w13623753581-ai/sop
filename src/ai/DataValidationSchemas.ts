// 数据验证模式 - 使用 zod 库

import { z } from 'zod';

// 通用数据验证模式
export const generalDataSchema = z.object({
  // 通用字段，根据实际需求扩展
}).catchall(z.unknown());

// 任务数据验证模式
export const taskSchema = z.object({
  id: z.string().optional(),
  title: z.string().default('未命名任务'),
  description: z.string().optional(),
  status: z.enum(['pending', 'in_progress', 'completed', 'cancelled']).default('pending'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  dueDate: z.string().datetime().optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
  tags: z.array(z.string()).optional(),
  assignee: z.string().optional(),
  estimatedTime: z.number().optional(),
  actualTime: z.number().optional(),
  parentId: z.string().optional(),
  children: z.array(z.string()).optional(),
  completedAt: z.string().datetime().optional(),
  isRecurring: z.boolean().optional(),
  recurrencePattern: z.string().optional(),
}).catchall(z.unknown());

// 日历事件数据验证模式
export const calendarSchema = z.object({
  id: z.string().optional(),
  title: z.string().default('未命名事件'),
  description: z.string().optional(),
  startDate: z.string().datetime().default(() => new Date().toISOString()),
  endDate: z.string().datetime().default(() => new Date().toISOString()),
  allDay: z.boolean().optional(),
  location: z.string().optional(),
  attendees: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
  status: z.enum(['confirmed', 'tentative', 'cancelled']).optional(),
  recurrence: z.string().optional(),
  reminder: z.number().optional(),
}).refine(data => {
  // 确保结束时间不早于开始时间
  return new Date(data.endDate) >= new Date(data.startDate);
}, {
  message: '结束时间必须晚于或等于开始时间',
  path: ['endDate'],
});

// 番茄钟数据验证模式
export const pomodoroSchema = z.object({
  id: z.string().optional(),
  mode: z.enum(['work', 'shortBreak', 'longBreak']).default('work'),
  duration: z.number().min(1).max(3600).default(1500), // 1秒到1小时
  startAt: z.string().datetime().optional(),
  endAt: z.string().datetime().optional(),
  completed: z.boolean().optional(),
  taskId: z.string().optional(),
  createdAt: z.string().datetime().optional(),
}).refine(data => {
  // 确保结束时间不早于开始时间（如果两者都存在）
  if (data.startAt && data.endAt) {
    return new Date(data.endAt) >= new Date(data.startAt);
  }
  return true;
}, {
  message: '结束时间必须晚于或等于开始时间',
  path: ['endAt'],
});

// 课程数据验证模式
export const courseSchema = z.object({
  id: z.string().optional(),
  name: z.string().default('未命名课程'),
  description: z.string().optional(),
  status: z.enum(['not-started', 'in-progress', 'completed']).default('not-started'),
  totalHours: z.number().min(0).optional(),
  usedHours: z.number().min(0).optional(),
  remainingHours: z.number().min(0).optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
  tags: z.array(z.string()).optional(),
  instructor: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  progress: z.number().min(0).max(1).optional(),
}).transform(data => {
  // 自动计算剩余时长
  if (data.totalHours !== undefined && data.usedHours !== undefined) {
    data.remainingHours = Math.max(0, data.totalHours - data.usedHours);
  }
  return data;
});

// 用户画像数据验证模式
export const userProfileSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  taskCompletionRate: z.number().min(0).max(1).optional(),
  averagePomodorosPerDay: z.number().min(0).optional(),
  preferredWorkingHours: z.array(z.number()).optional(),
  preferredTopics: z.array(z.string()).optional(),
  learningStyle: z.string().optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
  aiUsageStats: z.object({
    totalInteractions: z.number().min(0).optional(),
    averageSessionDuration: z.number().min(0).optional(),
    preferredFeatures: z.array(z.string()).optional(),
  }).optional(),
}).catchall(z.unknown());

// 日期验证模式
export const dateSchema = z.string().datetime().refine(date => {
  return !isNaN(new Date(date).getTime());
}, {
  message: '无效的日期格式',
});

// 数据验证和清洗工具函数
export const validateAndCleanData = (data: any, dataType: string = 'general') => {
  // 根据数据类型选择对应的schema
  let schema;
  switch (dataType) {
    case 'task':
      schema = taskSchema;
      break;
    case 'calendar':
      schema = calendarSchema;
      break;
    case 'pomodoro':
      schema = pomodoroSchema;
      break;
    case 'course':
      schema = courseSchema;
      break;
    case 'userProfile':
      schema = userProfileSchema;
      break;
    default:
      schema = generalDataSchema;
  }

  try {
    // 使用schema验证并清理数据
    return schema.parse(data);
  } catch (error) {
    console.error(`数据验证失败 (${dataType}):`, error);
    // 如果验证失败，尝试返回部分清理的数据
    try {
      return schema.safeParse(data).data;
    } catch (safeError) {
      console.error(`安全解析也失败 (${dataType}):`, safeError);
      return null;
    }
  }
};

// 数据去重工具函数
export const deduplicateData = <T extends { id?: string }>(
  dataArray: T[],
  key: keyof T = 'id' as keyof T
): T[] => {
  if (!Array.isArray(dataArray)) {
    return [];
  }

  const seen = new Set<string>();
  return dataArray.filter(item => {
    const id = String(item[key]);
    if (seen.has(id)) {
      return false;
    }
    seen.add(id);
    return true;
  });
};

// 日期验证工具函数
export const validateDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return new Date().toISOString();
    }
    return date.toISOString();
  } catch (error) {
    return new Date().toISOString();
  }
};
