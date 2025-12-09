// 本地存储服务
export const getData = async (key: string, defaultValue: any = null): Promise<any> => {
  try {
    const data = localStorage.getItem(key);
    if (data === null) {
      return defaultValue;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error(`获取数据失败 (${key}):`, error);
    return defaultValue;
  }
};

export const saveData = async (key: string, data: any): Promise<void> => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`保存数据失败 (${key}):`, error);
    throw error;
  }
};

export const removeData = async (key: string): Promise<void> => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`删除数据失败 (${key}):`, error);
    throw error;
  }
};

export const clearAllData = async (): Promise<void> => {
  try {
    localStorage.clear();
  } catch (error) {
    console.error('清除所有数据失败:', error);
    throw error;
  }
};

// 获取所有存储的键
export const getAllKeys = async (): Promise<string[]> => {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        keys.push(key);
      }
    }
    return keys;
  } catch (error) {
    console.error('获取所有键失败:', error);
    return [];
  }
};