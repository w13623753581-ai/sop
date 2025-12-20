# SOP 智能系统 - 命名规范

## 1. 概述

本文档定义了SOP智能系统中所有代码和文档的命名规范，旨在确保代码的一致性、可读性和可维护性。所有开发人员在编写代码和创建文档时，都应该严格遵循本规范。

## 2. 目录命名

### 2.1 根目录命名
- 使用小写字母和连字符（kebab-case）
- 简短、描述性强
- 避免使用缩写和下划线

**示例**：
```
- ai/
- components/
- core/
- features/
- services/
```

### 2.2 子目录命名
- 使用小写字母和连字符（kebab-case）
- 反映目录的功能或包含的内容
- 避免过深的嵌套结构（建议不超过4层）

**示例**：
```
- ai/chat/
- components/calendar/
- core/data/
- features/analytics/
```

## 3. 文件命名

### 3.1 组件文件
- 使用帕斯卡命名法（PascalCase）
- 文件名应反映组件的功能
- 以 `.tsx` 为扩展名（TypeScript React组件）

**示例**：
```
- AIChatUI.tsx
- CalendarDayView.tsx
- FinancialForms.tsx
- Header.tsx
- Sidebar.tsx
```

### 3.2 服务文件
- 使用驼峰命名法（camelCase）
- 文件名应反映服务的功能
- 以 `.ts` 为扩展名（TypeScript）
- 可选：服务文件可以添加 `Service` 后缀以提高可读性

**示例**：
```
- apiClient.ts
- aiService.ts
- dashboardDataService.ts
- habitService.ts
- healthDataService.ts
```

### 3.3 工具函数文件
- 使用驼峰命名法（camelCase）
- 文件名应反映工具的功能
- 以 `.ts` 为扩展名（TypeScript）

**示例**：
```
- dateUtils.ts
- httpUtils.ts
- stringUtils.ts
- validationUtils.ts
```

### 3.4 类型定义文件
- 使用驼峰命名法（camelCase）
- 可选：使用 `.types.ts` 扩展名以明确标识类型定义文件
- 或者：直接在相关功能文件中定义类型

**示例**：
```
- ai.types.ts
- user.types.ts
- task.types.ts
```

### 3.5 上下文（Context）文件
- 使用帕斯卡命名法（PascalCase）
- 以 `Context.tsx` 为后缀

**示例**：
```
- AuthContext.tsx
- EmotionContext.tsx
- PomodoroContext.tsx
```

### 3.6 钩子（Hook）文件
- 使用驼峰命名法（camelCase）
- 以 `use` 为前缀（遵循React Hook命名约定）

**示例**：
```
- useAuth.ts
- useTheme.ts
- usePomodoro.tsx
```

### 3.7 样式文件
- 使用帕斯卡命名法（PascalCase）（与对应的组件名匹配）
- 以 `.css` 或 `.module.css` 为扩展名

**示例**：
```
- AIChatUI.module.css
- CalendarUI.css
- Dashboard.css
```

### 3.8 配置文件
- 使用小写字母和连字符（kebab-case）
- 遵循相关工具或框架的命名约定

**示例**：
```
- .eslintrc.js
- .gitignore
- tailwind.config.js
- vite.config.ts
```

### 3.9 测试文件
- 使用与被测试文件相同的命名
- 添加 `.test` 或 `.spec` 后缀

**示例**：
```
- apiClient.test.ts
- AIChatUI.test.tsx
- dateUtils.spec.ts
```

## 4. 代码元素命名

### 4.1 类名
- 使用帕斯卡命名法（PascalCase）
- 清晰、描述性强
- 避免使用缩写

**示例**：
```typescript
class AIChatManager {
  // ...
}

class BehaviorPredictionModel {
  // ...
}
```

### 4.2 接口名
- 使用帕斯卡命名法（PascalCase）
- 以 `I` 为前缀（可选，但推荐）
- 描述性强，反映接口的用途

**示例**：
```typescript
interface IUserService {
  // ...
}

interface IChatMessage {
  // ...
}
```

### 4.3 类型别名
- 使用帕斯卡命名法（PascalCase）
- 清晰、描述性强

**示例**：
```typescript
type UserProfile = {
  // ...
};

type ChatResponse = {
  // ...
};
```

### 4.4 变量名
- 使用驼峰命名法（camelCase）
- 清晰、描述性强
- 避免使用单字母变量（循环变量除外）

**示例**：
```typescript
const userName = "张三";
const chatMessages = [];
let isInitialized = false;
```

### 4.5 常量名
- 使用全大写字母和下划线（UPPER_SNAKE_CASE）
- 清晰、描述性强

**示例**：
```typescript
const MAX_AI_CALLS_PER_MINUTE = 10;
const DEFAULT_CACHE_DURATION = 5 * 60 * 1000;
```

### 4.6 函数名
- 使用驼峰命名法（camelCase）
- 动词开头，清晰描述函数的功能
- 简洁、明确

**示例**：
```typescript
function generateSessionId() {
  // ...
}

async function processUserInput(userId, input) {
  // ...
}
```

### 4.7 方法名
- 使用驼峰命名法（camelCase）
- 动词开头，清晰描述方法的功能
- 与类的职责保持一致

**示例**：
```typescript
class AIChatManager {
  async generateResponse(input) {
    // ...
  }

  private processIntent(intent) {
    // ...
  }
}
```

### 4.8 枚举名
- 使用帕斯卡命名法（PascalCase）
- 枚举值使用全大写字母和下划线（UPPER_SNAKE_CASE）

**示例**：
```typescript
enum AIServiceType {
  OPENAI = "openai",
  HUGGING_FACE = "huggingface",
  OLLAMA = "ollama"
}
```

## 5. 数据库和API命名

### 5.1 数据库表名
- 使用小写字母和下划线（snake_case）
- 复数形式
- 清晰、描述性强

**示例**：
```
- users
- chat_messages
- task_items
- habit_records
```

### 5.2 数据库字段名
- 使用小写字母和下划线（snake_case）
- 清晰、描述性强
- 避免使用保留字

**示例**：
```
- user_id
- created_at
- updated_at
- message_content
```

### 5.3 API端点
- 使用小写字母和连字符（kebab-case）
- 遵循RESTful API设计原则
- 资源名使用复数形式

**示例**：
```
- GET /api/users
- POST /api/chat-messages
- PUT /api/tasks/:id
- DELETE /api/habits/:id
```

### 5.4 API参数
- 使用驼峰命名法（camelCase）
- 清晰、描述性强

**示例**：
```
- GET /api/users?page=1&pageSize=10
- POST /api/chat-messages?userId=123
```

## 6. 文档命名

### 6.1 技术文档
- 使用中文名称（如果项目主要面向中文用户）
- 清晰、描述性强
- 以 `.md` 为扩展名

**示例**：
```
- API接口文档.md
- 技术文档.md
- 架构文档.md
- 开发指南.md
```

### 6.2 功能文档
- 使用中文名称（如果项目主要面向中文用户）
- 清晰描述功能模块
- 以 `.md` 为扩展名

**示例**：
```
- AI聊天功能文档.md
- 日历功能文档.md
- 情感监控功能文档.md
```

## 7. 命名最佳实践

### 7.1 清晰性优先
- 选择清晰、描述性强的名称，避免使用缩写和模糊的命名
- 名称应准确反映代码的功能和用途

### 7.2 一致性
- 遵循本规范中定义的命名规则
- 保持同一类型元素的命名风格一致
- 与项目中现有代码的命名风格保持一致

### 7.3 简洁性
- 名称应简洁明了，避免过长
- 平衡清晰性和简洁性，不要为了简洁而牺牲清晰性

### 7.4 避免使用保留字
- 避免使用JavaScript/TypeScript保留字作为变量名、函数名或类名
- 避免使用与内置对象和函数冲突的名称

### 7.5 使用英文命名代码元素
- 所有代码元素（变量、函数、类等）应使用英文命名
- 文档可以使用中文或英文，根据项目需求确定

## 8. 命名规范检查

### 8.1 自动检查
- 使用ESLint的命名规则插件自动检查代码命名
- 配置TypeScript编译器检查类型命名
- 定期运行代码检查工具

### 8.2 代码审查
- 在代码审查过程中，检查命名规范的遵循情况
- 对于不符合规范的命名，要求开发人员进行修改
- 定期总结命名规范的执行情况，持续改进

## 9. 例外情况

在某些特殊情况下，可以偏离本规范：

1. 当使用第三方库或框架时，应遵循该库或框架的命名约定
2. 当修改遗留代码时，如果修改范围较小，可以暂时保持原有命名风格
3. 对于某些特定领域的术语，可以使用行业通用的命名方式

在任何情况下，都应该在代码中添加注释，说明偏离规范的原因。

## 10. 总结

良好的命名规范是提高代码质量和可维护性的重要因素。所有开发人员都应该严格遵循本规范，确保项目代码的一致性和可读性。

本规范将根据项目的发展和反馈不断更新和完善。
