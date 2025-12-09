# SOP 智能系统

这是一个智能化的个人助手系统，集成了 AI 聊天、情感监控、任务管理、番茄工作法、社交网络、数据分析等多个功能模块，旨在为用户提供全方位的个人生活与工作管理解决方案。

## 功能特性

- 🤖 AI 聊天助手 - 支持多种 AI 模型
- 😊 情感监控 - 实时分析用户情绪状态
- 🔮 行为预测 - 基于历史数据预测用户行为
- ✅ 任务管理 - 智能任务分配和提醒
- 📊 个性化推荐 - 基于用户画像的智能推荐
- 🍅 番茄工作法 - 提高专注度和工作效率
- 💌 未来信件 - 给未来自己写信
- 🗺️ 人生地图 - 规划人生目标和记录里程碑
- 👥 社交网络 - 管理人际关系和互动
- 📈 数据分析 - 多维度数据可视化和趋势分析
- 💡 创意灵感集中营 - 记录和管理创意项目
- 😄 100件让你开心的能量小事 - 提升生活幸福感
- 📚 阅读管理系统 - 管理阅读清单和进度
- 💰 资产管理系统 - 追踪资产分布和变化
- 🍳 YO食谱管理器 - 组织和检索食谱
- 📚 学习伴侣 - 个性化知识管理
- 📖 史同资料馆 - 历史知识管理
- ⏰ 课时管理系统 - 课程时间追踪
- 📝 多年日记系统 - 长期日记记录
- 📋 打工人的工作清单 - 职场任务管理
- 📦 inBox Free - 灵感速记
- 🛠️ 设置规划器 - 家居与办公环境规划
- 📊 课程进度管理系统 - 教学进度跟踪
- 📅 SCAI Habit Tracking System - 习惯追踪
- 📝 Notion「今天页」任务管理系统 - 日常任务追踪
- 🛒 商品愿望清单 - 商品收藏和管理
- 💡 创意验证日志 - 创意项目验证
- 🎯 启龙 & 晓蝶 目标与任务管理系统 - 双生共存意识目标管理
- 🔄 习惯养成系统 - 习惯建立和维持
- 💸 财务管理系统 - 个人财务管理
- 🏋️ 家庭健身馆 - 居家健身管理
- 📅 十二周工作法 2.0 - 目标管理
- 🍽️ 米其林大厨清单 - 菜谱管理
- 📝 人生复盘工具包 - 个人成长复盘
- 📅 产品发布时间表跟踪器 - 产品发布管理
- 📝 内容创作管理系统 - 知识创作者工作平台
- 📋 问题跟踪系统 - 业务问题跟踪
- 🎯 人生设计系统 - 个人发展规划
- 📚 阅读清单追踪系统 - 阅读进度跟踪
- 🔄 PDCA循环工作法 - 持续改进方法论

## 快速开始

### 🚀 一键安装（推荐）

我们提供了多种安装方式，您可以根据需求选择：

#### 方式1：一键安装（全自动）
双击运行 `一键安装.bat`，程序将自动完成所有安装步骤：
- ✅ 检查并安装 Node.js
- ✅ 安装项目依赖
- ✅ 构建Web应用
- ✅ 检查并安装 Ollama
- ✅ 下载AI模型
- ✅ 创建桌面快捷方式

#### 方式2：选择安装（自定义）
双击运行 `选择安装.bat`，您可以选择需要安装的组件：
- 安装所有组件
- 仅安装 Node.js 和依赖
- 仅安装 Ollama 和 AI模型
- 仅构建Web应用
- 仅创建快捷方式
- 自定义安装

#### 方式3：快速设置
双击运行 `快速设置.bat`，提供简洁的操作选择界面。

### 📦 离线安装

如果包含 `offline` 目录，安装程序将优先使用离线资源：
- `offline\node\` - Node.js 离线安装包
- `offline\ollama\` - Ollama 离线安装包
- `offline\models\` - AI模型离线文件

### 🎮 启动应用

安装完成后，您可以通过以下方式启动应用：

- **生产模式**: 双击 `启动SOP智能系统.bat`
- **开发模式**: 双击 `开发者模式.bat`
- **桌面快捷方式**: 双击桌面的 `SOP智能系统` 图标

## 技术栈

- React 18
- TypeScript
- Vite
- Tailwind CSS
- 自定义 EventEmitter（浏览器兼容）

## 项目结构

```
sop/
├── 📁 部署脚本/
│   ├── 一键安装.bat          # 全自动安装脚本
│   ├── 选择安装.bat          # 自定义安装脚本
│   ├── 快速设置.bat          # 快速设置界面
│   ├── 启动SOP智能系统.bat   # 生产模式启动
│   ├── 开发者模式.bat        # 开发模式启动
│   └── package_portable.bat  # 创建便携版
├── 📁 src/                   # 源代码
│   ├── ai/                   # AI 相关模块
│   ├── core/                 # 核心系统模块
│   ├── features/             # 功能模块
│   ├── components/           # UI 组件
│   └── utils/                # 工具函数
├── 📁 offline/               # 离线资源
│   ├── node/                 # Node.js 离线包
│   ├── ollama/               # Ollama 离线包
│   └── models/               # AI模型离线文件
└── 📁 docs/                  # 文档
    ├── 快速部署指南.md
    └── 其他文档...
```

## 浏览器兼容性

本项目已针对浏览器环境进行了优化，解决了 Node.js 模块在浏览器中的兼容性问题：

- 使用自定义 EventEmitter 替代 Node.js events 模块
- 使用 `import.meta.env` 替代 `process.env` 访问环境变量

## 更新日志

### v2.0.0 (2025-01-01)
- 重构为纯前端应用
- 支持Ollama和OpenAI AI服务
- 基于React和本地存储的架构
- 优化用户界面和交互体验
- 添加了30+新功能模块
- 完善了文档和使用手册

## 版本信息

- **当前版本**: v2.0.0
- **发布日期**: 2025-01-01
- **开发团队**: 产品与开发团队

## 开发指南

### ESLint 配置

如果正在开发生产应用程序，我们建议更新配置以启用类型感知的 lint 规则：

```js
export default tseslint.config({
  extends: [
    // Remove ...tseslint.configs.recommended and replace with this
    ...tseslint.configs.recommendedTypeChecked,
    // Alternatively, use this for stricter rules
    ...tseslint.configs.strictTypeChecked,
    // Optionally, add this for stylistic rules
    ...tseslint.configs.stylisticTypeChecked,
  ],
  languageOptions: {
    // other options...
    parserOptions: {
      project: ['./tsconfig.node.json', './tsconfig.app.json'],
      tsconfigRootDir: import.meta.dirname,
    },
  },
})
```

也可以安装 [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) 和 [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) 用于 React 特定的 lint 规则：

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config({
  extends: [
    // other configs...
    // Enable lint rules for React
    reactX.configs['recommended-typescript'],
    // Enable lint rules for React DOM
    reactDom.configs.recommended,
  ],
  languageOptions: {
    // other options...
    parserOptions: {
      project: ['./tsconfig.node.json', './tsconfig.app.json'],
      tsconfigRootDir: import.meta.dirname,
    },
  },
})
```

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT