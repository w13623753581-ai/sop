# SOP API 接口文档

## 概述

SOP系统采用前端为主架构，通过前端直接集成外部AI服务（如Ollama和OpenAI）实现AI功能，数据存储使用本地浏览器存储（LocalStorage）。本文档描述了系统当前的数据交互方式、内部API规范和外部AI服务集成方式。

## 基础信息

- **架构模式**: 前端为主，无独立后端服务
- **数据存储**: 本地浏览器存储（LocalStorage）
- **AI服务集成**: Ollama本地模型、OpenAI API
- **字符编码**: UTF-8

## 数据存储接口

SOP系统使用本地浏览器存储（LocalStorage）进行数据持久化，通过DataStoreCenter统一管理。

### 数据存储结构

```
LocalStorage
├── SOP_DATA_tasks (任务数据)
├── SOP_DATA_emotions (情绪记录)
├── SOP_DATA_pomodoro (番茄钟记录)
├── SOP_DATA_ai_chat (AI对话数据)
├── SOP_DATA_social_contacts (联系人)
├── SOP_DATA_social_interactions (互动记录)
└── SOP_DATA_backups (自动备份数据)
```

### 数据访问接口

系统通过DataStoreCenter提供统一的数据访问接口：

```javascript
// 获取数据
const data = DataStoreCenter.getData(moduleName, key = null, defaultValue = undefined);

// 保存数据
await DataStoreCenter.saveData(moduleName, key, data);

// 批量保存数据
await DataStoreCenter.batchSave(operations);

// 删除数据
await DataStoreCenter.deleteData(moduleName, key);

// 获取模块所有数据
const moduleData = DataStoreCenter.getModuleData(moduleName);

// 导出所有数据
const allData = await DataStoreCenter.exportAllData();

// 导入数据
await DataStoreCenter.importData(data);
```

## AI服务集成接口

SOP系统通过前端直接集成外部AI服务，目前支持Ollama本地模型和OpenAI API。

### 1. Ollama本地模型集成

**接口地址**: `http://localhost:11434/api/chat` (默认地址)

**请求参数**:
```json
{
  "model": "llama2",
  "messages": [
    {
      "role": "user",
      "content": "你好"
    }
  ],
  "stream": false,
  "options": {
    "temperature": 0.7,
    "max_tokens": 2048
  }
}
```

**响应数据**:
```json
{
  "model": "llama2",
  "created_at": "2024-01-01T00:00:00Z",
  "message": {
    "role": "assistant",
    "content": "你好！有什么可以帮助你的吗？"
  },
  "done": true,
  "total_duration": 123456789,
  "load_duration": 12345678,
  "prompt_eval_count": 10,
  "prompt_eval_duration": 123456789,
  "eval_count": 20,
  "eval_duration": 123456789
}
```

### 2. OpenAI API集成

**接口地址**: `https://api.openai.com/v1/chat/completions`

**请求头**: 
- `Content-Type: application/json`
- `Authorization: Bearer YOUR_API_KEY`

**请求参数**:
```json
{
  "model": "gpt-3.5-turbo",
  "messages": [
    {
      "role": "system",
      "content": "你是一个有用的助手。"
    },
    {
      "role": "user",
      "content": "你好"
    }
  ],
  "temperature": 0.7,
  "max_tokens": 2048,
  "stream": false
}
```

**响应数据**:
```json
{
  "id": "chatcmpl-123",
  "object": "chat.completion",
  "created": 1677652288,
  "model": "gpt-3.5-turbo",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "你好！有什么可以帮助你的吗？"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 10,
    "completion_tokens": 20,
    "total_tokens": 30
  }
}
```
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

## 本地数据接口

SOP系统通过DataStoreCenter提供本地数据访问接口，所有数据存储在浏览器的IndexedDB中。

### 任务管理数据接口

```javascript
// 任务数据结构
const task = {
  id: "string",
  title: "string",
  description: "string",
  priority: "low|medium|high",
  status: "pending|in_progress|completed",
  dueDate: "2024-01-01T00:00:00Z",
  tags: ["string"],
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z"
};

// 通过TaskContext访问任务数据
const { 
  tasks, 
  createTask, 
  updateTask, 
  deleteTask, 
  toggleTaskStatus 
} = useTaskContext();

// 创建任务
createTask({
  title: "完成项目文档",
  description: "编写项目API文档",
  priority: "high",
  dueDate: "2024-01-15T00:00:00Z"
});

// 更新任务
updateTask(taskId, {
  status: "completed"
});

// 删除任务
deleteTask(taskId);
```

### 情感监控数据接口

```javascript
// 情感数据结构
const emotion = {
  id: "string",
  emotion: "happy|sad|angry|anxious|excited|calm",
  intensity: 1-10,
  description: "string",
  context: {},
  timestamp: "2024-01-01T00:00:00Z",
  createdAt: "2024-01-01T00:00:00Z"
};

// 通过EmotionContext访问情感数据
const { 
  emotions, 
  addEmotion, 
  updateEmotion, 
  deleteEmotion,
  getEmotionStats 
} = useEmotionContext();

// 记录情感
addEmotion({
  emotion: "happy",
  intensity: 8,
  description: "完成了重要任务",
  context: { task: "项目文档" }
});
```

### 番茄工作法数据接口

```javascript
// 番茄钟数据结构
const pomodoroSession = {
  id: "string",
  duration: 25,
  task: "string",
  breakDuration: 5,
  longBreakDuration: 15,
  sessionsUntilLongBreak: 4,
  status: "active|paused|completed",
  startTime: "2024-01-01T00:00:00Z",
  endTime: null,
  createdAt: "2024-01-01T00:00:00Z"
};

// 通过PomodoroContext访问番茄钟数据
const { 
  sessions, 
  createSession, 
  updateSession, 
  getSessionStats 
} = usePomodoroContext();

// 创建番茄钟会话
createSession({
  duration: 25,
  task: "编写API文档",
  breakDuration: 5
});
```

**响应数据**:
```json
{
  "success": true,
  "data": {
    "id": "string",
    "title": "string",
    "content": "string",
    "deliveryDate": "2025-01-01T00:00:00Z",
    "recipient": "string",
    "isPrivate": true,
    "tags": ["string"],
    "status": "draft|scheduled|delivered",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

### 2. 获取未来信件列表

**接口地址**: `GET /future-letters`

**请求头**: `Authorization: Bearer {token}`

**查询参数**:
- `page`: 页码 (默认: 1)
- `limit`: 每页数量 (默认: 20, 最大: 100)
- `status`: 信件状态筛选
- `tags`: 标签筛选

**响应数据**:
```json
{
  "success": true,
  "data": {
    "letters": [
      {
        "id": "string",
        "title": "string",
        "content": "string",
        "deliveryDate": "2025-01-01T00:00:00Z",
        "recipient": "string",
        "isPrivate": true,
        "tags": ["string"],
        "status": "draft|scheduled|delivered",
        "createdAt": "2024-01-01T00:00:00Z",
        "updatedAt": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

### 3. 获取未来信件详情

**接口地址**: `GET /future-letters/{letterId}`

**请求头**: `Authorization: Bearer {token}`

**响应数据**:
```json
{
  "success": true,
  "data": {
    "id": "string",
    "title": "string",
    "content": "string",
    "deliveryDate": "2025-01-01T00:00:00Z",
    "recipient": "string",
    "isPrivate": true,
    "tags": ["string"],
    "status": "draft|scheduled|delivered",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

## 生命地图接口

### 1. 创建生命事件

**接口地址**: `POST /life-map/events`

**请求头**: `Authorization: Bearer {token}`

**请求参数**:
```json
{
  "title": "string",
  "description": "string",
  "date": "2024-01-01T00:00:00Z",
  "category": "work|education|relationship|health|travel|achievement",
  "importance": 1-10,
  "location": "string",
  "photos": ["string"],
  "tags": ["string"]
}
```

**响应数据**:
```json
{
  "success": true,
  "data": {
    "id": "string",
    "title": "string",
    "description": "string",
    "date": "2024-01-01T00:00:00Z",
    "category": "work|education|relationship|health|travel|achievement",
    "importance": 1-10,
    "location": "string",
    "photos": ["string"],
    "tags": ["string"],
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

### 2. 获取生命地图

**接口地址**: `GET /life-map`

**请求头**: `Authorization: Bearer {token}`

**查询参数**:
- `startDate`: 开始日期
- `endDate`: 结束日期
- `category`: 事件类别筛选
- `tags`: 标签筛选

**响应数据**:
```json
{
  "success": true,
  "data": {
    "events": [
      {
        "id": "string",
        "title": "string",
        "description": "string",
        "date": "2024-01-01T00:00:00Z",
        "category": "work|education|relationship|health|travel|achievement",
        "importance": 1-10,
        "location": "string",
        "photos": ["string"],
        "tags": ["string"],
        "createdAt": "2024-01-01T00:00:00Z",
        "updatedAt": "2024-01-01T00:00:00Z"
      }
    ],
    "summary": {
      "totalEvents": 100,
      "categoryDistribution": {
        "work": 30,
        "education": 20,
        "relationship": 25,
        "health": 10,
        "travel": 10,
        "achievement": 5
      },
      "averageImportance": 7.5
    }
  }
}
```

## 社交网络接口

### 1. 添加联系人

**接口地址**: `POST /social/contacts`

**请求头**: `Authorization: Bearer {token}`

**请求参数**:
```json
{
  "name": "string",
  "email": "string",
  "phone": "string",
  "relationship": "friend|family|colleague|acquaintance",
  "notes": "string",
  "tags": ["string"]
}
```

**响应数据**:
```json
{
  "success": true,
  "data": {
    "id": "string",
    "name": "string",
    "email": "string",
    "phone": "string",
    "relationship": "friend|family|colleague|acquaintance",
    "notes": "string",
    "tags": ["string"],
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

### 2. 获取联系人列表

**接口地址**: `GET /social/contacts`

**请求头**: `Authorization: Bearer {token}`

**查询参数**:
- `page`: 页码 (默认: 1)
- `limit`: 每页数量 (默认: 20, 最大: 100)
- `relationship`: 关系类型筛选
- `tags`: 标签筛选

**响应数据**:
```json
{
  "success": true,
  "data": {
    "contacts": [
      {
        "id": "string",
        "name": "string",
        "email": "string",
        "phone": "string",
        "relationship": "friend|family|colleague|acquaintance",
        "notes": "string",
        "tags": ["string"],
        "lastContact": "2024-01-01T00:00:00Z",
        "interactionFrequency": "high|medium|low",
        "createdAt": "2024-01-01T00:00:00Z",
        "updatedAt": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

## 社交网络数据接口

```javascript
// 社交联系人数据结构
const contact = {
  id: "string",
  name: "string",
  avatar: "string",
  relationship: "friend|family|colleague|acquaintance",
  contactInfo: {
    email: "string",
    phone: "string",
    socialMedia: {
      platform: "string",
      handle: "string"
    }
  },
  tags: ["string"],
  notes: "string",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z"
};

// 社交互动数据结构
const interaction = {
  id: "string",
  contactId: "string",
  type: "meeting|call|message|email",
  description: "string",
  date: "2024-01-01T00:00:00Z",
  duration: 60,
  location: "string",
  notes: "string",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z"
};

// 通过DataStoreCenter访问社交网络数据
import { DataStoreCenter } from '../core/data/DataStoreCenter';

// 创建联系人
const contactId = await DataStoreCenter.create('contacts', {
  name: "张三",
  relationship: "friend",
  contactInfo: {
    email: "zhangsan@example.com",
    phone: "13800138000"
  }
});

// 记录社交互动
const interactionId = await DataStoreCenter.create('interactions', {
  contactId,
  type: "meeting",
  description: "项目讨论",
  date: new Date().toISOString(),
  duration: 60,
  location: "公司会议室"
});

// 获取所有联系人
const contacts = await DataStoreCenter.getAll('contacts');

// 获取特定联系人的互动记录
const interactions = await DataStoreCenter.getAll('interactions', {
  filter: item => item.contactId === contactId
});
```

## 未来信件数据接口

```javascript
// 未来信件数据结构
const futureLetter = {
  id: "string",
  title: "string",
  content: "string",
  deliveryDate: "2025-01-01T00:00:00Z",
  recipient: "string",
  isPrivate: true,
  tags: ["string"],
  status: "draft|sent|delivered",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z"
};

// 通过DataStoreCenter访问未来信件数据
import { DataStoreCenter } from '../core/data/DataStoreCenter';

// 创建未来信件
const letterId = await DataStoreCenter.create('futureLetters', {
  title: "给一年后的自己",
  content: "希望你已经实现了今年的目标...",
  deliveryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
  recipient: "自己",
  isPrivate: true,
  tags: ["个人成长", "年度总结"]
});

// 获取所有未来信件
const letters = await DataStoreCenter.getAll('futureLetters');

// 获取已到期的信件
const deliveredLetters = await DataStoreCenter.getAll('futureLetters', {
  filter: item => item.deliveryDate <= new Date().toISOString() && item.status !== 'delivered'
});
```

## 错误处理

SOP系统通过ErrorHandler提供统一的错误处理机制：

```javascript
// 错误类型定义
const ErrorTypes = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  STORAGE_ERROR: 'STORAGE_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
  AI_SERVICE_ERROR: 'AI_SERVICE_ERROR',
  PERMISSION_ERROR: 'PERMISSION_ERROR'
};

// 错误处理示例
import { ErrorHandler } from '../core/error/ErrorHandler';

try {
  // 执行可能出错的操作
  await DataStoreCenter.create('tasks', taskData);
} catch (error) {
  ErrorHandler.handle(error, {
    context: 'TaskCreation',
    userMessage: '创建任务失败，请稍后重试',
    showToast: true
  });
}
```

## 数据同步与备份

```javascript
// 数据导出
import { DataStoreCenter } from '../core/data/DataStoreCenter';

// 导出所有数据为JSON
const exportData = async () => {
  const tasks = await DataStoreCenter.getAll('tasks');
  const emotions = await DataStoreCenter.getAll('emotions');
  const pomodoroSessions = await DataStoreCenter.getAll('pomodoroSessions');
  const contacts = await DataStoreCenter.getAll('contacts');
  const interactions = await DataStoreCenter.getAll('interactions');
  const futureLetters = await DataStoreCenter.getAll('futureLetters');
  
  return {
    exportDate: new Date().toISOString(),
    version: "1.0",
    data: {
      tasks,
      emotions,
      pomodoroSessions,
      contacts,
      interactions,
      futureLetters
    }
  };
};

// 数据导入
const importData = async (jsonData) => {
  const { data } = jsonData;
  
  // 清空现有数据（可选）
  // await DataStoreCenter.clear('tasks');
  
  // 导入数据
  for (const task of data.tasks) {
    await DataStoreCenter.create('tasks', task);
  }
  
  // ... 导入其他类型的数据
};
```

## React Hooks 使用示例

### 任务管理 Hook

```typescript
import { useTaskContext } from '../core/tasks/TaskContext';

function TaskComponent() {
  const { 
    tasks, 
    createTask, 
    updateTask, 
    deleteTask, 
    toggleTaskStatus,
    filteredTasks,
    stats
  } = useTaskContext();
  
  const handleCreateTask = () => {
    createTask({
      title: '新任务',
      description: '任务描述',
      priority: 'medium',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    });
  };
  
  return (
    <div>
      <button onClick={handleCreateTask}>创建任务</button>
      <div>
        {filteredTasks.map(task => (
          <div key={task.id}>
            <h3>{task.title}</h3>
            <p>{task.description}</p>
            <span>优先级: {task.priority}</span>
            <span>状态: {task.status}</span>
            <button onClick={() => toggleTaskStatus(task.id)}>
              切换状态
            </button>
            <button onClick={() => deleteTask(task.id)}>
              删除
            </button>
          </div>
        ))}
      </div>
      <div>
        <p>总任务数: {stats.total}</p>
        <p>已完成: {stats.completed}</p>
        <p>进行中: {stats.inProgress}</p>
        <p>待处理: {stats.pending}</p>
      </div>
    </div>
  );
}
```

### AI 聊天 Hook

```typescript
import { useAIChat } from '../features/ai/AIChatManager';

function ChatComponent() {
  const { 
    conversations, 
    currentConversation, 
    sendMessage, 
    createConversation,
    isLoading,
    availableModels,
    currentModel,
    setCurrentModel
  } = useAIChat();
  
  const handleSendMessage = async (message: string) => {
    if (!currentConversation) {
      await createConversation('新对话');
    }
    await sendMessage(message);
  };
  
  return (
    <div>
      <div>
        <select 
          value={currentModel} 
          onChange={(e) => setCurrentModel(e.target.value)}
        >
          {availableModels.map(model => (
            <option key={model.id} value={model.id}>
              {model.name}
            </option>
          ))}
        </select>
      </div>
      
      <div>
        {currentConversation?.messages.map(msg => (
          <div key={msg.id}>
            <strong>{msg.role === 'user' ? '我' : 'AI'}:</strong>
            <p>{msg.content}</p>
          </div>
        ))}
      </div>
      
      <div>
        <input 
          type="text" 
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              handleSendMessage(e.currentTarget.value);
              e.currentTarget.value = '';
            }
          }}
          disabled={isLoading}
        />
        {isLoading && <span>AI正在思考...</span>}
      </div>
    </div>
  );
}
```

---

*文档版本: 2.1*  
*最后更新: 2025-12-12*  
*维护团队: 开发团队*