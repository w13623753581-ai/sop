# 核心模块

## 1. 模块概述

核心模块是SOP智能系统的基础设施，提供了系统级别的核心功能和服务，包括配置管理、事件总线、服务注册、错误处理、系统初始化等。该模块设计为高内聚、低耦合的架构，为其他模块提供稳定的基础支持。

## 2. 模块结构

```
core/
├── data/                     # 数据管理和处理
│   ├── FileProcessor.ts      # 文件处理器
│   ├── init.ts               # 数据初始化
│   ├── DataManager.ts        # 数据管理器
│   ├── Validator.ts          # 数据验证器
│   ├── models.ts             # 数据模型
│   ├── typeConfigs.ts        # 类型配置
│   └── compat.ts             # 兼容性处理
├── stores/                   # 全局状态管理
│   ├── useTaskStore.ts       # 任务状态管理
│   └── useGlobalStore.ts     # 全局状态管理
├── tasks/                    # 任务管理核心
│   ├── PomodoroContext.tsx   # 番茄工作法上下文
│   ├── EmotionContext.tsx    # 情感监控上下文
│   ├── reducers/             # 任务状态减速器
│   │   └── pomodoroReducer.ts
│   └── types/                # 任务类型定义
│       └── pomodoro.ts
├── unified/                  # 统一数据模型
│   ├── UnifiedDataService.ts # 统一数据服务
│   └── UnifiedDataModel.ts   # 统一数据模型
├── ConfigManager.ts          # 配置管理
├── DIContainer.ts            # 依赖注入容器
├── ErrorHandler.ts           # 错误处理
├── EventBus.ts               # 事件总线
├── HotkeyService.js          # 热键服务
├── ModuleLifecycleManager.js # 模块生命周期管理
├── ModuleLoader.js           # 模块加载器
├── ServiceRegistry.ts        # 服务注册
├── SOPIntelligenceSystem.ts  # SOP智能系统
├── SystemInitializer.ts      # 系统初始化
└── UnifiedConfigManager.ts   # 统一配置管理
```

## 3. 核心功能

### 3.1 配置管理
- 集中管理应用配置
- 支持模块化配置
- 配置变更监听
- 配置导入导出
- 配置验证

### 3.2 事件总线
- 模块间通信机制
- 事件发布和订阅
- 支持一次性事件
- 支持事件优先级
- 事件溯源

### 3.3 服务注册
- 服务发现和注册
- 服务依赖管理
- 服务生命周期管理
- 服务健康检查

### 3.4 错误处理
- 全局错误捕获和处理
- 错误日志记录
- 错误恢复机制
- 错误分类和优先级

### 3.5 系统初始化
- 系统启动流程管理
- 模块初始化顺序控制
- 系统健康状态检查
- 系统恢复机制

### 3.6 热键服务
- 全局快捷键管理
- 快捷键注册和注销
- 快捷键冲突检测
- 支持多种快捷键组合

### 3.7 数据管理
- 统一数据模型
- 数据验证和转换
- 数据持久化
- 数据导入导出

### 3.8 状态管理
- 全局状态管理
- 任务状态管理
- 状态变更监听
- 支持Zustand和React Context

## 4. 核心类和接口

### 4.1 ConfigManager
**功能**：集中管理应用配置

**主要方法**：
- `setDefaults(module, defaults, validator)` - 设置模块默认配置
- `get(module, key, defaultValue)` - 获取配置值
- `set(module, key, value)` - 设置配置值
- `onChange(module, listener)` - 监听配置变更
- `import(data)` - 导入配置
- `export()` - 导出配置

### 4.2 EventBus
**功能**：模块间通信机制

**主要方法**：
- `on(event, handler, options)` - 订阅事件
- `emit(event, ...args)` - 发布事件
- `once(event, handler)` - 订阅一次性事件
- `removeListener(event, handler)` - 移除事件监听器
- `removeAllListeners(event)` - 移除所有事件监听器
- `getEventNames()` - 获取所有事件名称

### 4.3 ServiceRegistry
**功能**：服务注册和发现

**主要方法**：
- `register(name, service, dependencies)` - 注册服务
- `get(name)` - 获取服务实例
- `unregister(name)` - 注销服务
- `getAllServices()` - 获取所有服务
- `getServiceDependencies(name)` - 获取服务依赖

### 4.4 SystemInitializer
**功能**：系统初始化和启动

**主要方法**：
- `initializeSystem(setStatus)` - 初始化系统
- `initializeServices()` - 初始化服务
- `performHealthCheck()` - 执行健康检查

### 4.5 HotkeyService
**功能**：全局快捷键管理

**主要方法**：
- `initialize()` - 初始化热键服务
- `register(keys, handler, options)` - 注册快捷键
- `unbind(keys, handler)` - 解绑快捷键
- `pause()` - 暂停所有快捷键
- `resume()` - 恢复所有快捷键

### 4.6 DataManager
**功能**：统一数据管理

**主要方法**：
- `initialize()` - 初始化数据管理器
- `getData(type, id)` - 获取数据
- `saveData(type, data)` - 保存数据
- `deleteData(type, id)` - 删除数据
- `queryData(type, query)` - 查询数据
- `on('dataChanged', handler)` - 监听数据变更

## 5. 模块配置

### 5.1 系统配置
```typescript
// 示例：系统配置
const systemConfig = {
  enableDebugMode: false,
  enablePerformanceMonitoring: true,
  enableErrorReporting: true,
  systemCheckInterval: 30000, // 30秒
  maxRetries: 3,
  retryDelay: 1000 // 1秒
};
```

### 5.2 数据配置
```typescript
// 示例：数据配置
const dataConfig = {
  enableAutoSave: true,
  autoSaveInterval: 60000, // 1分钟
  enableDataValidation: true,
  enableDataBackup: true,
  backupInterval: 86400000 // 24小时
};
```

## 6. 模块间依赖

### 6.1 依赖模块
- `eventemitter3` - 事件总线依赖
- `hotkeys-js` - 热键服务依赖
- `zustand` - 状态管理依赖

### 6.2 被依赖模块
- 所有其他模块都依赖核心模块
- `ai/` - AI模块，依赖事件总线和服务注册
- `components/` - 组件模块，依赖事件总线和状态管理
- `features/` - 功能模块，依赖配置管理和服务注册
- `services/` - 服务模块，依赖服务注册和事件总线

## 7. 使用示例

### 7.1 初始化核心模块
```typescript
import { initializeSystem } from './SystemInitializer';

// 初始化系统
const success = await initializeSystem(setStatus);
if (success) {
  console.log('系统初始化成功');
} else {
  console.error('系统初始化失败');
}
```

### 7.2 使用事件总线
```typescript
import { eventBus } from './EventBus';

// 订阅事件
const unsubscribe = eventBus.on('userLoggedIn', (user) => {
  console.log('用户登录:', user);
});

// 发布事件
eventBus.emit('userLoggedIn', { id: '123', name: '张三' });

// 取消订阅
unsubscribe();
```

### 7.3 使用配置管理
```typescript
import { ConfigManager } from './ConfigManager';

const configManager = new ConfigManager();

// 设置默认配置
configManager.setDefaults('ai', {
  enableAI: true,
  defaultModel: 'gpt-4o-mini'
});

// 获取配置
const aiConfig = configManager.get('ai');
console.log(aiConfig);

// 更新配置
configManager.set('ai', 'enableAI', false);
```

### 7.4 使用服务注册
```typescript
import { ServiceRegistry } from './ServiceRegistry';

const serviceRegistry = new ServiceRegistry();

// 注册服务
serviceRegistry.register('aiService', aiService, ['configManager', 'eventBus']);

// 获取服务
const aiService = serviceRegistry.get('aiService');
```

## 8. 开发指南

### 8.1 添加新的核心服务
1. 在`core/`目录下创建新的服务文件
2. 实现服务类，继承自`Service`接口
3. 在`ServiceRegistry`中注册服务
4. 在`SystemInitializer`中初始化服务
5. 编写测试用例

### 8.2 扩展配置管理
1. 在`ConfigManager`中添加新的配置验证规则
2. 更新配置类型定义
3. 编写配置变更监听器
4. 测试配置导入导出功能

### 8.3 增强事件总线
1. 在`EventBus`中添加新的事件类型
2. 实现事件优先级功能
3. 添加事件溯源功能
4. 测试事件发布订阅机制

## 9. 测试和调试

### 9.1 单元测试
```bash
# 运行核心模块的单元测试
npm run test -- --testPathPattern=core/
```

### 9.2 集成测试
```bash
# 运行核心模块的集成测试
npm run test:integration -- --testPathPattern=core/
```

### 9.3 调试
- 使用浏览器开发者工具调试前端代码
- 检查控制台日志输出
- 使用VS Code的调试功能
- 启用系统调试模式

## 10. 性能优化

### 10.1 配置管理优化
- 实现配置缓存
- 减少配置读取次数
- 优化配置变更通知机制

### 10.2 事件总线优化
- 实现事件节流和防抖
- 优化事件订阅和发布机制
- 减少不必要的事件发布

### 10.3 服务注册优化
- 实现服务懒加载
- 优化服务依赖解析
- 减少服务注册时间

### 10.4 内存管理
- 及时清理不再使用的资源
- 优化数据结构
- 实现资源池管理

## 11. 版本历史

### v2.1.0 (2025-12-12)
- 重构核心模块架构
- 增强服务注册和依赖注入
- 添加统一配置管理
- 优化事件总线性能

### v2.0.0 (2025-01-01)
- 重构为纯前端应用
- 优化配置管理
- 增强错误处理机制
- 实现热键服务

### v1.0.0 (2024-01-01)
- 初始版本
- 基本配置管理
- 简单事件总线
- 基础服务注册

## 12. 贡献指南

1. 遵循项目的编码规范
2. 编写详细的文档和注释
3. 提交测试用例
4. 遵循语义化版本号规范
5. 提交Pull Request前运行所有测试

## 13. 联系方式

如有问题或建议，请联系项目团队：
- 项目负责人：[负责人姓名]
- 技术支持：[技术支持邮箱]
- GitHub Issues：[项目GitHub地址]
