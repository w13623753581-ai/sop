import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { applyTheme } from './theme'
import { dataManager } from './core/data/init'

// 应用全局CSS变量
applyTheme()

// 初始化数据管理器
dataManager.initialize();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
