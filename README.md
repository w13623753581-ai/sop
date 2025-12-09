# SOP 智能系统

这是一个智能化的个人助手系统，集成了 AI 聊天、情感监控、行为预测和任务管理等功能。

## 功能特性

- 🤖 AI 聊天助手 - 支持多种 AI 模型
- 😊 情感监控 - 实时分析用户情绪状态
- 🔮 行为预测 - 基于历史数据预测用户行为
- ✅ 任务管理 - 智能任务分配和提醒
- 📊 个性化推荐 - 基于用户画像的智能推荐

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