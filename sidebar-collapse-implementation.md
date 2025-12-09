# 侧边栏折叠功能实现

## 功能描述
实现了应用侧边栏的折叠/展开功能，用户可以通过点击侧边栏顶部的按钮来控制侧边栏的显示状态。

## 实现的功能
1. **折叠/展开按钮**：在侧边栏顶部添加了折叠/展开按钮
2. **平滑动画**：使用CSS过渡动画实现平滑的折叠效果
3. **响应式设计**：在不同屏幕尺寸下都能正常工作
4. **工具提示**：在折叠状态下，鼠标悬停在图标上显示完整的菜单项名称
5. **主内容区域自适应**：主内容区域根据侧边栏状态自动调整宽度

## 技术实现

### 1. 状态管理
在 `App.tsx` 中添加了 `isSidebarCollapsed` 状态：
```typescript
const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
```

### 2. 组件更新
修改了 `Sidebar` 组件，添加了 `isCollapsed` 和 `onToggle` 属性：
```typescript
interface SidebarProps {
  isCollapsed?: boolean;
  onToggle?: () => void;
}
```

### 3. CSS样式
添加了折叠状态的样式和过渡动画：
- 展开状态：宽度 280px
- 折叠状态：宽度 70px
- 平滑过渡：`transition: width 0.3s ease`

### 4. 响应式设计
- 在中等屏幕（1024px以下）上，侧边栏宽度调整为 240px/60px
- 在小屏幕（768px以下）上，侧边栏默认隐藏

## 使用方法
1. 点击侧边栏顶部的箭头按钮可以折叠/展开侧边栏
2. 在折叠状态下，鼠标悬停在图标上可以查看完整的菜单项名称
3. 所有导航功能在折叠状态下仍然正常工作

## 文件修改
1. `src/App.tsx`：添加状态管理和传递属性
2. `src/components/layout/Sidebar.tsx`：添加折叠功能和UI
3. `src/App.css`：添加折叠状态的样式和响应式设计