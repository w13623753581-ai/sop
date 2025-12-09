// 主题配置 - 适用于纯CSS方案
const theme = {
  colors: {
    brand: {
      50: '#e3f2fd',
      100: '#bbdefb',
      200: '#90caf9',
      300: '#64b5f6',
      400: '#42a5f5',
      500: '#2196f3',
      600: '#1e88e5',
      700: '#1976d2',
      800: '#1565c0',
      900: '#0d47a1',
    },
    gray: {
      50: '#f9fafb',
      100: '#f3f4f6',
      200: '#e5e7eb',
      300: '#d1d5db',
      400: '#9ca3af',
      500: '#6b7280',
      600: '#4b5563',
      700: '#374151',
      800: '#1f2937',
      900: '#111827',
    }
  },
  fonts: {
    heading: 'Inter, sans-serif',
    body: 'Inter, sans-serif',
  },
  // 应用于全局的CSS变量
  cssVariables: {
    '--brand-primary': '#2196f3',
    '--brand-secondary': '#1976d2',
    '--gray-light': '#f9fafb',
    '--gray-dark': '#1f2937',
    '--border-radius': '0.5rem',
    '--box-shadow': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
  }
};

// 应用CSS变量到文档根元素
export const applyTheme = () => {
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    Object.entries(theme.cssVariables).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  }
};

export default theme;