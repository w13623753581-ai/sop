import React, { useState, useEffect } from 'react';
import { getData, saveData, getLocalStorageItem, setLocalStorageItem } from '../../services/storageService';

// AI设置类型定义
interface AISettingsType {
  globalAIEnabled: boolean;
  moduleSettings: {
    smartReminders: boolean;
    dataAnalytics: boolean;
    aiAssistant: boolean;
    calendarInsights: boolean;
    emotionAnalysis: boolean;
  };
  assistantSettings: {
    model: string;
    temperature: number;
    maxContextLength: number;
    historyRetentionDays: number;
    enableSuggestions: boolean;
    enableAutoRefresh: boolean;
    refreshInterval: number;
  };
}

// 默认AI设置
const defaultAISettings: AISettingsType = {
  globalAIEnabled: true,
  moduleSettings: {
    smartReminders: true,
    dataAnalytics: true,
    aiAssistant: true,
    calendarInsights: true,
    emotionAnalysis: true
  },
  assistantSettings: {
    model: 'default',
    temperature: 0.7,
    maxContextLength: 4096,
    historyRetentionDays: 30,
    enableSuggestions: true,
    enableAutoRefresh: true,
    refreshInterval: 60
  }
};

// AI设置上下文类型
interface AISettingsContextType {
  aiSettings: AISettingsType;
  updateAISettings: (settings: Partial<AISettingsType>) => void;
  isModuleAIEnabled: (moduleName: keyof AISettingsType['moduleSettings']) => boolean;
}

// 创建AI设置上下文（如果需要）
// export const AISettingsContext = React.createContext<AISettingsContextType | undefined>(undefined);

const AISettings: React.FC = () => {
  const [aiSettings, setAiSettings] = useState<AISettingsType>(defaultAISettings);

  // 从localStorage加载设置
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const savedSettings = await getData<AISettingsType>('ai_settings', defaultAISettings);
        setAiSettings(savedSettings);
      } catch (error) {
        console.error('加载AI设置失败:', error);
      }
    };

    loadSettings();
  }, []);

  // 保存设置到localStorage
  const saveSettings = async (settings: AISettingsType) => {
    try {
      await saveData('ai_settings', settings);
    } catch (error) {
      console.error('保存AI设置失败:', error);
    }
  };

  // 更新AI设置
  const updateAISettings = (newSettings: Partial<AISettingsType>) => {
    const updatedSettings = { ...aiSettings, ...newSettings };
    setAiSettings(updatedSettings);
    saveSettings(updatedSettings);
  };

  // 更新全局AI开关
  const handleGlobalAIToggle = () => {
    const newEnabledState = !aiSettings.globalAIEnabled;
    updateAISettings({
      globalAIEnabled: newEnabledState,
      // 当全局开关关闭时，禁用所有模块AI；当全局开关开启时，保持现有模块设置
      moduleSettings: newEnabledState ? aiSettings.moduleSettings : {
        smartReminders: false,
        dataAnalytics: false,
        aiAssistant: false,
        calendarInsights: false,
        emotionAnalysis: false
      }
    });
  };

  // 更新模块级AI开关
  const handleModuleAIToggle = (moduleName: keyof AISettingsType['moduleSettings']) => {
    updateAISettings({
      moduleSettings: {
        ...aiSettings.moduleSettings,
        [moduleName]: !aiSettings.moduleSettings[moduleName]
      }
    });
  };

  return (
    <div className="ai-settings-container">
      <h2 className="settings-title">AI功能设置</h2>
      
      {/* 全局AI开关 */}
      <div className="settings-section">
        <div className="setting-item">
          <div className="setting-label">
            <h3>全局AI功能</h3>
            <p>控制所有AI功能的开关</p>
          </div>
          <div className="setting-control">
            <label className="toggle-switch">
              <input 
                type="checkbox" 
                checked={aiSettings.globalAIEnabled} 
                onChange={handleGlobalAIToggle}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>
      </div>
      
      {/* 模块级AI开关 */}
      <div className="settings-section">
        <h3>模块AI功能</h3>
        <p>控制各个模块的AI功能开关</p>
        
        <div className="module-settings-grid">
          <div className="setting-item">
            <div className="setting-label">
              <h4>智能提醒</h4>
              <p>控制智能提醒的AI生成功能</p>
            </div>
            <div className="setting-control">
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={aiSettings.moduleSettings.smartReminders} 
                  onChange={() => handleModuleAIToggle('smartReminders')}
                  disabled={!aiSettings.globalAIEnabled}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
          
          <div className="setting-item">
            <div className="setting-label">
              <h4>数据分析</h4>
              <p>控制数据分析的AI功能</p>
            </div>
            <div className="setting-control">
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={aiSettings.moduleSettings.dataAnalytics} 
                  onChange={() => handleModuleAIToggle('dataAnalytics')}
                  disabled={!aiSettings.globalAIEnabled}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
          
          <div className="setting-item">
            <div className="setting-label">
              <h4>AI助手</h4>
              <p>控制AI助手的功能</p>
            </div>
            <div className="setting-control">
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={aiSettings.moduleSettings.aiAssistant} 
                  onChange={() => handleModuleAIToggle('aiAssistant')}
                  disabled={!aiSettings.globalAIEnabled}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
          
          <div className="setting-item">
            <div className="setting-label">
              <h4>日历洞察</h4>
              <p>控制日历的AI洞察功能</p>
            </div>
            <div className="setting-control">
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={aiSettings.moduleSettings.calendarInsights} 
                  onChange={() => handleModuleAIToggle('calendarInsights')}
                  disabled={!aiSettings.globalAIEnabled}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
          
          <div className="setting-item">
            <div className="setting-label">
              <h4>情绪分析</h4>
              <p>控制情绪分析的AI功能</p>
            </div>
            <div className="setting-control">
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={aiSettings.moduleSettings.emotionAnalysis} 
                  onChange={() => handleModuleAIToggle('emotionAnalysis')}
                  disabled={!aiSettings.globalAIEnabled}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* AI助手详细配置 */}
      <div className="settings-section">
        <h3>AI助手配置</h3>
        <p>调整AI助手的行为和性能</p>
        
        <div className="assistant-settings-grid">
          {/* AI模型选择 */}
          <div className="setting-item">
            <div className="setting-label">
              <h4>AI模型</h4>
              <p>选择用于生成回答的AI模型</p>
            </div>
            <div className="setting-control">
              <select
                value={aiSettings.assistantSettings.model}
                onChange={(e) => {
                  updateAISettings({
                    assistantSettings: {
                      ...aiSettings.assistantSettings,
                      model: e.target.value
                    }
                  });
                }}
                disabled={!aiSettings.globalAIEnabled || !aiSettings.moduleSettings.aiAssistant}
                className="select-input"
              >
                <option value="default">默认模型</option>
                <option value="qwen-7b">Qwen-7B</option>
                <option value="qwen-14b">Qwen-14B</option>
                <option value="qwen-72b">Qwen-72B</option>
              </select>
            </div>
          </div>

          {/* 温度参数调整 */}
          <div className="setting-item">
            <div className="setting-label">
              <h4>温度参数</h4>
              <p>控制AI回答的创造性和随机性 (0-2)</p>
            </div>
            <div className="setting-control">
              <div className="slider-container">
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={aiSettings.assistantSettings.temperature}
                  onChange={(e) => {
                    updateAISettings({
                      assistantSettings: {
                        ...aiSettings.assistantSettings,
                        temperature: parseFloat(e.target.value)
                      }
                    });
                  }}
                  disabled={!aiSettings.globalAIEnabled || !aiSettings.moduleSettings.aiAssistant}
                  className="slider"
                />
                <span className="slider-value">{aiSettings.assistantSettings.temperature.toFixed(1)}</span>
              </div>
            </div>
          </div>

          {/* 最大上下文长度 */}
          <div className="setting-item">
            <div className="setting-label">
              <h4>最大上下文长度</h4>
              <p>控制AI能够处理的历史对话长度</p>
            </div>
            <div className="setting-control">
              <select
                value={aiSettings.assistantSettings.maxContextLength}
                onChange={(e) => {
                  updateAISettings({
                    assistantSettings: {
                      ...aiSettings.assistantSettings,
                      maxContextLength: parseInt(e.target.value)
                    }
                  });
                }}
                disabled={!aiSettings.globalAIEnabled || !aiSettings.moduleSettings.aiAssistant}
                className="select-input"
              >
                <option value="2048">2048</option>
                <option value="4096">4096</option>
                <option value="8192">8192</option>
                <option value="16384">16384</option>
              </select>
            </div>
          </div>

          {/* 历史记录保留时间 */}
          <div className="setting-item">
            <div className="setting-label">
              <h4>历史记录保留时间</h4>
              <p>设置AI助手历史记录的保留天数</p>
            </div>
            <div className="setting-control">
              <div className="input-with-unit">
                <input
                  type="number"
                  min="1"
                  max="365"
                  value={aiSettings.assistantSettings.historyRetentionDays}
                  onChange={(e) => {
                    updateAISettings({
                      assistantSettings: {
                        ...aiSettings.assistantSettings,
                        historyRetentionDays: parseInt(e.target.value)
                      }
                    });
                  }}
                  disabled={!aiSettings.globalAIEnabled || !aiSettings.moduleSettings.aiAssistant}
                  className="number-input"
                />
                <span className="input-unit">天</span>
              </div>
            </div>
          </div>

          {/* 启用输入建议 */}
          <div className="setting-item">
            <div className="setting-label">
              <h4>启用输入建议</h4>
              <p>AI自动生成输入建议</p>
            </div>
            <div className="setting-control">
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={aiSettings.assistantSettings.enableSuggestions} 
                  onChange={() => {
                    updateAISettings({
                      assistantSettings: {
                        ...aiSettings.assistantSettings,
                        enableSuggestions: !aiSettings.assistantSettings.enableSuggestions
                      }
                    });
                  }}
                  disabled={!aiSettings.globalAIEnabled || !aiSettings.moduleSettings.aiAssistant}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>

          {/* 启用自动刷新 */}
          <div className="setting-item">
            <div className="setting-label">
              <h4>启用自动刷新</h4>
              <p>自动刷新AI提醒</p>
            </div>
            <div className="setting-control">
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={aiSettings.assistantSettings.enableAutoRefresh} 
                  onChange={() => {
                    updateAISettings({
                      assistantSettings: {
                        ...aiSettings.assistantSettings,
                        enableAutoRefresh: !aiSettings.assistantSettings.enableAutoRefresh
                      }
                    });
                  }}
                  disabled={!aiSettings.globalAIEnabled || !aiSettings.moduleSettings.aiAssistant}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>

          {/* 刷新间隔 */}
          <div className="setting-item">
            <div className="setting-label">
              <h4>刷新间隔</h4>
              <p>设置AI提醒的自动刷新间隔（分钟）</p>
            </div>
            <div className="setting-control">
              <div className="input-with-unit">
                <input
                  type="number"
                  min="1"
                  max="1440"
                  value={aiSettings.assistantSettings.refreshInterval}
                  onChange={(e) => {
                    updateAISettings({
                      assistantSettings: {
                        ...aiSettings.assistantSettings,
                        refreshInterval: parseInt(e.target.value)
                      }
                    });
                  }}
                  disabled={!aiSettings.globalAIEnabled || !aiSettings.moduleSettings.aiAssistant || !aiSettings.assistantSettings.enableAutoRefresh}
                  className="number-input"
                />
                <span className="input-unit">分钟</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 导出工具函数
// 检查模块AI是否启用
export const isModuleAIEnabled = (moduleName: keyof AISettingsType['moduleSettings']): boolean => {
  try {
    const settings: AISettingsType = getLocalStorageItem('ai_settings', defaultAISettings);
    return settings.globalAIEnabled && settings.moduleSettings[moduleName];
  } catch (error) {
    console.error('检查模块AI设置失败:', error);
    return true;
  }
};

// 获取当前AI设置
export const getAISettings = (): AISettingsType => {
  try {
    return getLocalStorageItem('ai_settings', defaultAISettings);
  } catch (error) {
    console.error('获取AI设置失败:', error);
    return defaultAISettings;
  }
};

// 更新AI设置
export const updateAISettings = (settings: Partial<AISettingsType>): void => {
  const currentSettings = getAISettings();
  const updatedSettings = { ...currentSettings, ...settings };
  try {
    setLocalStorageItem('ai_settings', updatedSettings);
  } catch (error) {
    console.error('更新AI设置失败:', error);
  }
};

export default AISettings;
