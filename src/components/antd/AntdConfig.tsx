import React from 'react';
import { ConfigProvider } from 'antd';
import theme from '../../theme';

// Ant Design主题配置，基于项目现有的主题系统
const antdTheme = {
  token: {
    // 主色
    colorPrimary: theme.colors.brand[500],
    // 辅助色
    colorSuccess: theme.colors.success[500],
    colorWarning: theme.colors.warning[500],
    colorError: theme.colors.error[500],
    colorInfo: theme.colors.info[500],
    // 中性色
    colorTextBase: theme.colors.gray[900],
    colorTextSecondary: theme.colors.gray[600],
    colorTextTertiary: theme.colors.gray[400],
    colorBgContainer: theme.colors.gray[50],
    colorBgElevated: theme.colors.gray[50],
    colorBorder: theme.colors.gray[200],
    // 字体
    fontFamily: theme.fonts.body,
    // 边框圆角
    borderRadius: 6,
    borderRadiusSM: 4,
    borderRadiusLG: 8,
    // 间距
    padding: 12,
    paddingSM: 8,
    paddingLG: 16,
  },
};

// Ant Design配置提供者组件
const AntdConfig: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <ConfigProvider theme={antdTheme}>{children}</ConfigProvider>;
};

export default AntdConfig;
