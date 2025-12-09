/**
 * DataStoreCenter - 统一数据存储中心
 * 提供模块化数据管理，支持本地存储、数据验证、自动备份等功能
 */
class DataStoreCenter {
  constructor() {
    this.modules = new Map();
    this.storage = typeof window !== 'undefined' ? window.localStorage : null;
    this.encryption = null;
    this.compression = null;
    this.backupManager = null;
    this.isInitialized = false;
    this.initPromise = null;
    this.moduleConfigs = new Map();
    
    // 自动启动初始化 (仅在浏览器环境中)
    if (typeof window !== 'undefined') {
      this.initPromise = this.initialize().catch(error => {
        console.error('[DataStoreCenter] 自动初始化失败:', error);
        // 不抛出错误，允许继续使用，但会有警告
      });
    }
  }

  /**
   * 初始化DataStoreCenter
   */
  async initialize() {
    if (this.isInitialized) {
      return true;
    }

    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = this.doInitialize();
    
    try {
      await this.initPromise;
      this.isInitialized = true;
      console.log('[DataStoreCenter] 初始化成功');
      return true;
    } catch (error) {
      console.error('[DataStoreCenter] 初始化失败:', error);
      throw error;
    }
  }

  /**
   * 执行初始化
   */
  async doInitialize() {
    try {
      // 检查存储可用性
      await this.checkStorageAvailability();
      
      // 加载模块配置
      await this.loadAllModules();
      
      // 初始化备份管理器
      this.initializeBackupManager();
      
      console.log('[DataStoreCenter] 核心功能初始化完成');
      return true;
    } catch (error) {
      console.error('[DataStoreCenter] 核心功能初始化失败:', error);
      throw error;
    }
  }

  /**
   * 等待初始化完成
   */
  async waitForInitialization() {
    if (this.isInitialized) {
      return true;
    }
    
    if (this.initPromise) {
      return this.initPromise;
    }
    
    // 如果没有初始化过程，则启动初始化
    this.initPromise = this.initialize();
    return this.initPromise;
  }

  /**
   * 检查存储可用性
   */
  async checkStorageAvailability() {
    // 在非浏览器环境中，直接返回
    if (typeof window === 'undefined') {
      console.log('[DataStoreCenter] 非浏览器环境，跳过存储检查');
      return true;
    }
    
    if (!this.storage) {
      throw new Error('本地存储不可用');
    }

    try {
      // 测试存储功能
      const testKey = '__datastore_test__';
      const testValue = 'test';
      this.storage.setItem(testKey, testValue);
      const retrieved = this.storage.getItem(testKey);
      this.storage.removeItem(testKey);
      
      if (retrieved !== testValue) {
        throw new Error('存储测试失败');
      }
      
      console.log('[DataStoreCenter] 存储可用性检查通过');
    } catch (error) {
      console.error('[DataStoreCenter] 存储可用性检查失败:', error);
      throw new Error('本地存储不可用');
    }
  }

  /**
   * 设置模块配置
   * @param {string} moduleName - 模块名称
   * @param {Object} config - 模块配置
   */
  setModuleConfig(moduleName, config) {
    const defaultConfig = {
      storageKey: `sop_${moduleName.toLowerCase()}`,
      encryption: false,
      validation: null,
      autoBackup: true,
      maxSize: 1000,
      compression: false,
      defaultData: null
    };

    this.moduleConfigs.set(moduleName, {
      ...defaultConfig,
      ...config
    });

    console.log(`[DataStoreCenter] 模块 ${moduleName} 配置已设置`);
  }

  /**
   * 获取模块配置
   * @param {string} moduleName - 模块名称
   * @returns {Object}
   */
  getModuleConfig(moduleName) {
    return this.moduleConfigs.get(moduleName) || {};
  }

  /**
   * 加载所有模块配置
   */
  async loadAllModules() {
    console.log('[DataStoreCenter] 开始加载所有模块配置...');

    // 任务管理模块
    this.setModuleConfig('Tasks', {
      storageKey: 'sop_tasks',
      defaultData: [],
      validation: (data) => Array.isArray(data),
      autoBackup: true,
      maxSize: 3000
    });

    // 情绪监控模块
    this.setModuleConfig('EmotionMonitor', {
      storageKey: 'sop_emotions',
      defaultData: { records: [] },
      validation: (data) => data && Array.isArray(data.records),
      autoBackup: true,
      maxSize: 2000
    });

    // 番茄钟模块
    this.setModuleConfig('PomodoroTimer', {
      storageKey: 'sop_pomodoro',
      defaultData: {
        settings: {
          workDuration: 25,
          shortBreakDuration: 5,
          longBreakDuration: 15,
          longBreakInterval: 4
        },
        stats: {
          totalCompleted: 0,
          totalWorkTime: 0,
          totalBreakTime: 0,
          currentStreak: 0,
          longestStreak: 0
        },
        history: []
      },
      validation: (data) => {
        return data && typeof data === 'object' && 
               data.settings && data.stats && Array.isArray(data.history);
      },
      autoBackup: true,
      maxSize: 2000,
      compression: true
    });

    // AI聊天模块
    this.setModuleConfig('AIChat', {
      storageKey: 'sop_aichat',
      defaultData: {
        messages: [],
        settings: {
          model: 'qwen3:0.6b',
          maxTokens: 1000,
          temperature: 0.7
        }
      },
      validation: (data) => data && data.messages && Array.isArray(data.messages),
      autoBackup: true,
      maxSize: 1000
    });

    // 日记模块
    this.setModuleConfig('Journal', {
      storageKey: 'sop_journal',
      defaultData: [],
      validation: (data) => Array.isArray(data),
      autoBackup: true,
      maxSize: 1000
    });

    // 资源树模块
    this.setModuleConfig('ResourceTree', {
      storageKey: 'sop_resources',
      defaultData: [],
      validation: (data) => Array.isArray(data),
      autoBackup: true,
      maxSize: 500
    });

    // 风险管理模块
    this.setModuleConfig('Risks', {
      storageKey: 'sop_risks',
      defaultData: {
        title: "风险感知与应对",
        perceptionMap: {
          high: [],
          medium: [],
          low: []
        },
        contingencyPlans: {
          items: []
        }
      },
      validation: (data) => {
        return data && data.perceptionMap && data.contingencyPlans;
      },
      autoBackup: true,
      maxSize: 500
    });

    // SOP模块
    this.setModuleConfig('SOP', {
      storageKey: 'sop_sop',
      defaultData: {
        title: "标准操作程序",
        daily: {
          morning: { title: "早晨例行", steps: [] },
          work: { title: "工作期间", steps: [] },
          evening: { title: "晚间总结", steps: [] }
        },
        weekly: { title: "每周例行", steps: [] },
        monthly: { title: "每月例行", steps: [] },
        trigger: { items: [] }
      },
      validation: (data) => {
        return data && data.daily && data.weekly && data.monthly && data.trigger;
      },
      autoBackup: true,
      maxSize: 300
    });

    // 给未来的一封信模块
    this.setModuleConfig('LetterToFuture', {
      storageKey: 'sop_lettertofuture',
      defaultData: [],
      validation: (data) => Array.isArray(data),
      autoBackup: true,
      maxSize: 200
    });

    // 未来信件模块
    this.setModuleConfig('FutureLetter', {
      storageKey: 'sop_futureletter',
      defaultData: {
        letters: [],
        templates: []
      },
      validation: (data) => {
        return data && 
               Array.isArray(data.letters) && 
               Array.isArray(data.templates);
      },
      autoBackup: true,
      maxSize: 500
    });

    // 人生地图模块
    this.setModuleConfig('LifeMap', {
      storageKey: 'sop_lifemap',
      defaultData: [],
      validation: (data) => Array.isArray(data),
      autoBackup: true,
      maxSize: 300
    });

    // 社群关系网络模块
    this.setModuleConfig('SocialNetwork', {
      storageKey: 'sop_socialnetwork',
      defaultData: { contacts: [], relationships: [] },
      validation: (data) => data && data.contacts && data.relationships,
      autoBackup: true,
      maxSize: 500
    });

    console.log(`[DataStoreCenter] 已加载 ${this.moduleConfigs.size} 个模块配置`);
  }

  /**
   * 初始化备份管理器
   */
  initializeBackupManager() {
    this.backupManager = {
      backups: new Map(),
      autoBackupInterval: 24 * 60 * 60 * 1000, // 24小时
      maxBackups: 10
    };

    // 启动自动备份
    this.startAutoBackup();
    
    console.log('[DataStoreCenter] 备份管理器初始化完成');
  }

  /**
   * 启动自动备份
   */
  startAutoBackup() {
    if (this.backupManager.autoBackupTimer) {
      clearInterval(this.backupManager.autoBackupTimer);
    }

    this.backupManager.autoBackupTimer = setInterval(() => {
      this.performAutoBackup();
    }, this.backupManager.autoBackupInterval);

    console.log('[DataStoreCenter] 自动备份已启动');
  }

  /**
   * 执行自动备份
   */
  async performAutoBackup() {
    try {
      const backupData = {};
      
      this.moduleConfigs.forEach((config, moduleName) => {
        if (config.autoBackup) {
          try {
            const data = this.getData(moduleName);
            if (data !== null) {
              backupData[moduleName] = data;
            }
          } catch (error) {
            console.warn(`[DataStoreCenter] 备份模块 ${moduleName} 失败:`, error);
          }
        }
      });

      if (Object.keys(backupData).length > 0) {
        const backupKey = `backup_${Date.now()}`;
        this.backupManager.backups.set(backupKey, {
          timestamp: new Date(),
          data: backupData
        });

        // 限制备份数量
        const backupKeys = Array.from(this.backupManager.backups.keys()).sort();
        if (backupKeys.length > this.backupManager.maxBackups) {
          const keysToRemove = backupKeys.slice(0, backupKeys.length - this.backupManager.maxBackups);
          keysToRemove.forEach(key => this.backupManager.backups.delete(key));
        }

        console.log('[DataStoreCenter] 自动备份完成');
      }
    } catch (error) {
      console.error('[DataStoreCenter] 自动备份失败:', error);
    }
  }

  /**
   * 获取数据
   * @param {string} moduleName - 模块名称
   * @param {string} key - 数据键（可选）
   * @returns {*}
   */
  getData(moduleName, key = null) {
    if (!this.isInitialized) {
      throw new Error('DataStoreCenter 未初始化');
    }

    const config = this.getModuleConfig(moduleName);
    if (!config.storageKey) {
      throw new Error(`模块 ${moduleName} 未配置存储键`);
    }

    try {
      let data;
      
      if (key) {
        // 获取特定键的数据
        const moduleData = this.getModuleData(moduleName);
        data = moduleData ? moduleData[key] : null;
      } else {
        // 获取整个模块数据
        data = this.getModuleData(moduleName);
      }

      // 如果数据为空且存在默认值，返回默认值
      if (data === null && config.defaultData !== null) {
        return key ? config.defaultData[key] : config.defaultData;
      }

      return data;
    } catch (error) {
      console.error(`[DataStoreCenter] 获取模块 ${moduleName} 数据失败:`, error);
      return key ? null : (config.defaultData || null);
    }
  }

  /**
   * 获取模块数据
   * @param {string} moduleName - 模块名称
   * @returns {*}
   */
  getModuleData(moduleName) {
    const config = this.getModuleConfig(moduleName);
    
    try {
      const storedData = this.storage.getItem(config.storageKey);
      
      if (!storedData) {
        return config.defaultData;
      }

      let data = JSON.parse(storedData);

      // 数据解压缩
      if (config.compression && data.compressed) {
        data = this.decompressData(data.data);
      }

      // 数据验证
      if (config.validation && !config.validation(data)) {
        console.warn(`[DataStoreCenter] 模块 ${moduleName} 数据验证失败，使用默认值`);
        return config.defaultData;
      }

      return data;
    } catch (error) {
      console.error(`[DataStoreCenter] 解析模块 ${moduleName} 数据失败:`, error);
      return config.defaultData;
    }
  }

  /**
   * 保存数据
   * @param {string} moduleName - 模块名称
   * @param {string} key - 数据键
   * @param {*} data - 数据
   */
  async saveData(moduleName, key, data) {
    if (!this.isInitialized) {
      throw new Error('DataStoreCenter 未初始化');
    }

    const config = this.getModuleConfig(moduleName);
    if (!config.storageKey) {
      throw new Error(`模块 ${moduleName} 未配置存储键`);
    }

    try {
      let moduleData;
      
      if (key) {
        // 保存特定键的数据
        moduleData = this.getModuleData(moduleName) || {};
        moduleData[key] = data;
      } else {
        // 保存整个模块数据
        moduleData = data;
      }

      // 数据验证
      if (config.validation && !config.validation(moduleData)) {
        throw new Error(`模块 ${moduleName} 数据验证失败`);
      }

      // 检查数据大小
      const dataSize = JSON.stringify(moduleData).length;
      if (dataSize > config.maxSize * 1024) {
        throw new Error(`模块 ${moduleName} 数据超过最大限制 (${config.maxSize}KB)`);
      }

      // 数据压缩
      let dataToStore = moduleData;
      if (config.compression) {
        dataToStore = {
          compressed: true,
          data: this.compressData(moduleData)
        };
      }

      // 保存数据
      this.storage.setItem(config.storageKey, JSON.stringify(dataToStore));

      console.log(`[DataStoreCenter] 模块 ${moduleName} 数据保存成功`);
      
      // 触发自动备份
      if (config.autoBackup) {
        setTimeout(() => this.performAutoBackup(), 1000);
      }

      return true;
    } catch (error) {
      console.error(`[DataStoreCenter] 保存模块 ${moduleName} 数据失败:`, error);
      throw error;
    }
  }

  /**
   * 批量保存数据
   * @param {Array} operations - 批量操作数组
   */
  async batchSave(operations) {
    const results = [];
    
    for (const operation of operations) {
      try {
        const { moduleName, key, data } = operation;
        await this.saveData(moduleName, key, data);
        results.push({ success: true, moduleName, key });
      } catch (error) {
        results.push({ success: false, moduleName: operation.moduleName, key: operation.key, error: error.message });
      }
    }

    return results;
  }

  /**
   * 删除数据
   * @param {string} moduleName - 模块名称
   * @param {string} key - 数据键（可选）
   */
  async deleteData(moduleName, key = null) {
    if (!this.isInitialized) {
      throw new Error('DataStoreCenter 未初始化');
    }

    const config = this.getModuleConfig(moduleName);
    if (!config.storageKey) {
      throw new Error(`模块 ${moduleName} 未配置存储键`);
    }

    try {
      if (key) {
        // 删除特定键的数据
        const moduleData = this.getModuleData(moduleName);
        if (moduleData && typeof moduleData === 'object') {
          delete moduleData[key];
          await this.saveData(moduleName, moduleData);
        }
      } else {
        // 删除整个模块数据
        this.storage.removeItem(config.storageKey);
      }

      console.log(`[DataStoreCenter] 模块 ${moduleName} 数据删除成功`);
      return true;
    } catch (error) {
      console.error(`[DataStoreCenter] 删除模块 ${moduleName} 数据失败:`, error);
      throw error;
    }
  }

  /**
   * 数据压缩
   * @param {*} data - 要压缩的数据
   * @returns {string} 压缩后的数据
   */
  compressData(data) {
    // 简单的JSON压缩实现
    return JSON.stringify(data);
  }

  /**
   * 数据解压缩
   * @param {string} compressedData - 压缩的数据
   * @returns {*} 解压缩后的数据
   */
  decompressData(compressedData) {
    // 简单的JSON解压缩实现
    return JSON.parse(compressedData);
  }

  /**
   * 导出所有数据
   * @returns {Object} 所有模块的数据
   */
  exportAllData() {
    const exportData = {};
    
    this.moduleConfigs.forEach((config, moduleName) => {
      try {
        const data = this.getData(moduleName);
        if (data !== null) {
          exportData[moduleName] = data;
        }
      } catch (error) {
        console.warn(`[DataStoreCenter] 导出模块 ${moduleName} 数据失败:`, error);
      }
    });

    return {
      timestamp: new Date(),
      version: '1.0',
      data: exportData
    };
  }

  /**
   * 导入数据
   * @param {Object} importData - 要导入的数据
   */
  async importData(importData) {
    if (!importData || !importData.data) {
      throw new Error('无效的导入数据格式');
    }

    const { data } = importData;
    const results = [];

    for (const [moduleName, moduleData] of Object.entries(data)) {
      try {
        await this.saveData(moduleName, moduleData);
        results.push({ success: true, moduleName });
      } catch (error) {
        results.push({ success: false, moduleName, error: error.message });
        console.error(`[DataStoreCenter] 导入模块 ${moduleName} 数据失败:`, error);
      }
    }

    return results;
  }

  /**
   * 获取状态
   * @returns {Object}
   */
  getStatus() {
    return {
      isInitialized: this.isInitialized,
      moduleCount: this.moduleConfigs.size,
      modules: Array.from(this.moduleConfigs.keys()),
      storageAvailable: !!this.storage,
      backupCount: this.backupManager ? this.backupManager.backups.size : 0
    };
  }

  /**
   * 清理资源
   */
  cleanup() {
    if (this.backupManager && this.backupManager.autoBackupTimer) {
      clearInterval(this.backupManager.autoBackupTimer);
    }
    
    this.modules.clear();
    this.moduleConfigs.clear();
    
    if (this.backupManager) {
      this.backupManager.backups.clear();
    }
    
    console.log('[DataStoreCenter] 资源已清理');
  }
}

// 创建全局DataStoreCenter实例
const dataStoreCenter = new DataStoreCenter();

// 导出实例和类
export { DataStoreCenter, dataStoreCenter };

// 为了方便使用，也提供默认导出
export default dataStoreCenter;