# SOP 智能系统

这是一个智能化的个人助手系统，集成了 AI 聊天、情感监控、任务管理、番茄工作法、社交网络、数据分析等60+功能模块，采用现代化的前端技术栈和模块化架构设计，旨在为用户提供全方位的个人生活与工作管理解决方案。

## 功能特性

### 核心智能功能
- 🤖 AI 聊天助手 - 支持多种 AI 模型
- 😊 情感监控 - 实时分析用户情绪状态
- 🔮 行为预测 - 基于历史数据预测用户行为
- 📊 个性化推荐 - 基于用户画像的智能推荐
- 📈 数据分析 - 多维度数据可视化和趋势分析

### 生产力工具
- ✅ 任务管理 - 智能任务分配和提醒
- 🍅 番茄工作法 - 提高专注度和工作效率
- 📅 日历系统 - 多视图日历和事件管理
- ⏰ 智能提醒 - 上下文感知的智能提醒
- 📝 内容创作管理系统 - 知识创作者工作平台
- 🔄 PDCA循环工作法 - 持续改进方法论
- 📅 十二周工作法 2.0 - 目标管理

### 生活管理
- 💌 未来信件 - 给未来自己写信
- 🗺️ 人生地图 - 规划人生目标和记录里程碑
- 😄 100件让你开心的能量小事 - 提升生活幸福感
- 🏋️ 家庭健身馆 - 居家健身管理
- 🍳 YO食谱管理器 - 组织和检索食谱
- 🍽️ 米其林大厨清单 - 菜谱管理

### 知识管理
- 📚 阅读管理系统 - 管理阅读清单和进度
- 📚 学习伴侣 - 个性化知识管理
- 📖 史同资料馆 - 历史知识管理
- 💡 创意灵感集中营 - 记录和管理创意项目
- 💡 创意验证日志 - 创意项目验证

### 工作管理
- 📋 打工人的工作清单 - 职场任务管理
- ⏰ 课时管理系统 - 课程时间追踪
- 📊 课程进度管理系统 - 教学进度跟踪
- 📅 产品发布时间表跟踪器 - 产品发布管理
- 📋 问题跟踪系统 - 业务问题跟踪
- 📦 inBox Free - 灵感速记

### 财务与资产管理
- 💰 资产管理系统 - 追踪资产分布和变化
- 💸 财务管理系统 - 个人财务管理
- 🛒 商品愿望清单 - 商品收藏和管理

### 社交与关系
- 👥 社交网络 - 管理人际关系和互动
- 💏 关系管理系统 - 维护和发展人际关系

### 个人成长
- 📝 多年日记系统 - 长期日记记录
- 📝 人生复盘工具包 - 个人成长复盘
- 📅 SCAI Habit Tracking System - 习惯追踪
- 🔄 习惯养成系统 - 习惯建立和维持
- 🎯 人生设计系统 - 个人发展规划
- 📝 Notion「今天页」任务管理系统 - 日常任务追踪

## 技术栈

### 核心框架与库
- **前端框架**: React 18.3.1
- **开发语言**: TypeScript 5.8.3
- **构建工具**: Vite 6.3.5
- **样式方案**: Tailwind CSS 3.4.17 + CSS Modules
- **UI组件库**: Ant Design 5.29.3

### 状态管理与路由
- **状态管理**: Zustand 4.5.7 + React Context
- **路由**: React Router 7.11.0

### 数据与数据库
- **ORM**: Prisma
- **缓存与会话**: Redis
- **任务调度**: Agenda
- **日期处理**: date-fns 4.1.0

### AI与机器学习
- **AI框架**: LangChain
- **模型管理**: Hugging Face Transformers

### 监控与日志
- **日志服务**: Winston
- **性能监控**: Prometheus + Grafana

### 工具库
- **图标库**: lucide-react 0.511.0
- **图表库**: Chart.js 4.5.1 + Recharts 3.4.1
- **通知系统**: sonner 2.0.7
- **工具函数**: clsx 2.1.1 + tailwind-merge 3.0.2
- **动画库**: framer-motion 12.23.24

### 开发工具
- **代码检查**: ESLint 9.25.0 + TypeScript ESLint 8.30.1
- **类型检查**: TypeScript 5.8.3
- **热模块替换**: Vite HMR

## 项目结构

```
sop/
├── 📁 docs/                  # 项目文档
│   ├── API接口文档.md
│   ├── 产品文档.md
│   ├── 开发指南.md
│   ├── 技术文档.md
│   ├── 架构文档.md
│   ├── 用户使用手册.md
│   └── 系统文档.md
├── 📁 prisma/                # Prisma配置
│   └── schema.prisma         # 数据库模型定义
├── 📁 public/                # 静态资源
│   └── favicon.svg
├── 📁 scripts/               # 启动脚本
│   ├── install_offline.ps1
│   ├── run_server.bat
│   ├── run_server.ps1
│   ├── run_server_en.ps1
│   ├── start_app.bat
│   ├── start_app.ps1
│   ├── start_app_simple.ps1
│   ├── start_dev.bat
│   ├── start_dev_en.bat
│   └── start_simple.bat
├── 📁 src/                   # 源代码
│   ├── ai/                   # AI 相关模块
│   │   ├── chat/             # AI聊天功能
│   │   │   ├── AIChatManager.js
│   │   │   ├── AIChatUI.tsx
│   │   │   ├── index.ts
│   │   │   └── types.ts
│   │   ├── AIIntegrationManager.js
│   │   ├── AIModelManager.js
│   │   ├── AdaptiveUIManager.js
│   │   ├── BehaviorPredictionModel.js
│   │   ├── BehaviorPredictor.js
│   │   ├── DataContextManager.ts
│   │   ├── DataValidationSchemas.ts
│   │   ├── IntentProcessor.js
│   │   ├── LangChainAIManager.ts
│   │   ├── MicroserviceRegistry.js
│   │   ├── NaturalLanguageProcessor.js
│   │   └── UserProfiler.js
│   ├── components/           # UI 组件
│   │   ├── adaptive/        # 自适应UI组件
│   │   ├── calendar/        # 日历组件
│   │   ├── charts/          # 图表组件
│   │   ├── dashboard/       # 仪表板组件
│   │   ├── layout/          # 布局组件
│   │   └── settings/        # 设置组件
│   ├── core/                # 核心系统模块
│   │   ├── ConfigManager.ts
│   │   ├── ConfigManager.js
│   │   ├── DIContainer.ts
│   │   ├── ErrorHandler.ts
│   │   ├── EventBus.ts
│   │   ├── EventBus.js
│   │   ├── HotkeyService.js
│   │   ├── ModuleLifecycleManager.js
│   │   ├── ModuleLoader.js
│   │   ├── SOPIntelligenceSystem.js
│   │   ├── ServiceRegistry.ts
│   │   ├── ServiceRegistry.js
│   │   ├── SystemInitializer.ts
│   │   ├── UnifiedConfigManager.ts
│   │   ├── data/            # 数据管理
│   │   ├── stores/          # 状态管理
│   │   ├── tasks/           # 任务核心
│   │   └── unified/         # 统一数据模型
│   ├── features/            # 功能模块
│   │   ├── analytics/       # 数据分析
│   │   ├── calendar/        # 日历功能
│   │   ├── emotions/        # 情感监控
│   │   ├── pomodoro/        # 番茄工作法
│   │   └── social/          # 社交网络
│   ├── hooks/               # React Hooks
│   ├── lib/                 # 库文件
│   ├── pages/               # 页面组件
│   ├── reminders/           # 智能提醒
│   ├── server/              # 后端服务
│   │   ├── middleware/      # 中间件
│   │   ├── models/          # 数据库模型
│   │   ├── routes/          # 路由
│   │   ├── storage/         # 存储
│   │   └── utils/           # 工具函数
│   ├── services/            # 业务服务
│   │   ├── AIService.ts          # AI服务
│   │   ├── agendaService.ts      # Agenda任务调度服务
│   │   ├── apiClient.ts          # API客户端
│   │   ├── clientLogger.ts       # 客户端日志服务
│   │   ├── dashboardDataService.ts # 仪表板数据服务
│   │   ├── dataAnalysisService.ts # 数据分析服务
│   │   ├── dbService.ts          # 数据库服务
│   │   ├── emotionToDiarySync.ts # 情感到日记同步服务
│   │   ├── financialAnalysisService.ts # 财务分析服务
│   │   ├── habitService.ts       # 习惯服务
│   │   ├── healthDataService.ts  # 健康数据服务
│   │   ├── huggingFaceService.ts # Hugging Face模型管理服务
│   │   ├── localDataService.ts   # 本地数据服务
│   │   ├── predictionService.ts  # 预测服务
│   │   ├── prometheusService.ts  # Prometheus监控服务
│   │   ├── redisService.ts       # Redis缓存和会话服务
│   │   ├── storageService.ts     # 存储服务
│   │   ├── syncService.ts        # 同步服务
│   │   └── winstonLogger.ts      # Winston日志实现
│   ├── styles/              # 全局样式
│   ├── types/               # TypeScript类型定义
│   └── utils/               # 工具函数
├── 📁 tests/                 # 测试文件
├── .env.example              # 环境变量示例
├── .gitignore               # Git忽略文件
├── ai-debug-logs-*.json      # AI调试日志
├── eslint.config.js         # ESLint配置
├── index.html               # HTML入口
├── package-lock.json        # 依赖锁定文件
├── package.json             # 项目配置
├── postcss.config.js        # PostCSS配置
├── tailwind.config.js       # Tailwind配置
├── tsconfig.json            # TypeScript配置
└── vite.config.ts           # Vite配置
```

## 快速开始

### 🔧 环境要求

- Node.js 18.x 或更高版本
- npm 9.x 或更高版本
- 现代浏览器 (Chrome, Firefox, Safari, Edge)

### 🚀 安装和启动

1. **克隆项目仓库**
```bash
git clone https://github.com/your-org/sop.git
cd sop
```

2. **安装依赖**
```bash
npm install
```

3. **启动开发服务器**
```bash
npm run dev
```

4. **在浏览器中打开**
   开发服务器启动后，在浏览器中访问 `http://localhost:5173`

### 📦 可用脚本

```bash
# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview

# 运行ESLint检查
npm run lint

# 类型检查
npm run check
```

## 浏览器兼容性

本项目已针对现代浏览器进行了优化，支持以下浏览器：

- Chrome (最新版本)
- Firefox (最新版本)
- Safari (最新版本)
- Edge (最新版本)

### 浏览器兼容性优化

- 使用自定义 EventEmitter 替代 Node.js events 模块
- 使用 `import.meta.env` 替代 `process.env` 访问环境变量
- 针对浏览器API进行了兼容性处理
- 提供了优雅降级方案

## 更新日志

### v2.1.0 (2025-12-12)
- 重构核心系统架构，实现模块化微服务设计
- 增强SOPIntelligenceSystem，添加用户会话管理、AI调用频率控制、数据缓存等功能
- 更新ServiceRegistry，支持服务依赖管理和批量初始化
- 增强EventBus，添加事件优先级、一次性事件和通配符事件支持
- 重构DataStoreCenter，支持60+模块的模块化数据管理
- 添加AI调试窗口，便于开发和调试
- 添加系统健康检查和自动恢复机制
- 添加性能监控功能
- 添加情绪到日记的同步服务
- 添加热键服务
- 新增30+功能模块
- 更新依赖版本

### v2.0.0 (2025-01-01)
- 重构为纯前端应用
- 支持Ollama和OpenAI AI服务
- 基于React和本地存储的架构
- 优化用户界面和交互体验
- 添加了30+新功能模块
- 完善了文档和使用手册

## 版本信息

- **当前版本**: v2.1.0
- **发布日期**: 2025-12-12
- **开发团队**: 产品与开发团队

## 开发指南

### 代码规范

- 使用TypeScript进行类型检查，避免使用`any`类型
- 组件名使用PascalCase命名
- 文件名使用PascalCase命名
- 使用函数组件和Hooks，避免类组件
- 遵循ESLint和Prettier配置

### 组件开发流程

1. 创建组件文件夹
2. 定义组件接口和类型
3. 实现组件逻辑
4. 添加样式和主题
5. 编写组件文档
6. 创建示例和测试
7. 注册到组件库

### 代码提交规范

使用约定式提交格式：
```
type(scope): description

[optional body]

[optional footer]
```

类型说明：
- `feat`: 新功能
- `fix`: 修复问题
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建工具或辅助工具的变动

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT