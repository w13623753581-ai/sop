/**
 * 服务注册中心
 * 基于tsyringe的依赖注入容器，保持原有接口不变
 */
// 导入DIContainer
import { diContainer } from './DIContainer.js';

class ServiceRegistry {
  constructor() {
    this.services = new Map();
  }

  /**
   * 注册服务
   * @param {string} name - 服务名称
   * @param {Function|Object} service - 服务实例或工厂函数
   * @param {Object} options - 配置选项
   */
  register(name, service, options = {}) {
    const { singleton = false, dependencies = [] } = options;
    
    if (this.services.has(name)) {
      console.warn(`服务 ${name} 已存在，将被覆盖`);
    }

    // 使用DIContainer注册服务
    diContainer.register(name, service, { singleton });
    
    // 保存服务配置用于状态查询
    this.services.set(name, {
      singleton,
      dependencies,
      initialized: true // 由tsyringe处理初始化
    });

    console.log(`服务 ${name} 注册成功`);
  }

  /**
   * 获取服务
   * @param {string} name - 服务名称
   * @returns {Object} 服务实例
   */
  get(name) {
    if (!this.services.has(name)) {
      throw new Error(`服务 ${name} 未注册`);
    }

    // 使用DIContainer获取服务
    return diContainer.get(name);
  }

  /**
   * 创建服务实例
   * @param {Object} serviceConfig - 服务配置
   * @returns {Object} 服务实例
   */
  createServiceInstance(serviceConfig) {
    // 由DIContainer处理依赖解析和实例创建
    return this.get(serviceConfig.name);
  }

  /**
   * 检查服务是否已注册
   * @param {string} name - 服务名称
   * @returns {boolean} 是否已注册
   */
  has(name) {
    return this.services.has(name) && diContainer.has(name);
  }

  /**
   * 注销服务
   * @param {string} name - 服务名称
   */
  unregister(name) {
    this.services.delete(name);
    // tsyringe不支持动态注销，这里只清理本地状态
    console.log(`服务 ${name} 已从注册中心移除`);
  }

  /**
   * 获取所有已注册的服务名称
   * @returns {string[]} 服务名称数组
   */
  getServiceNames() {
    return Array.from(this.services.keys());
  }

  /**
   * 获取服务状态
   * @returns {Object} 服务状态
   */
  getStatus() {
    const status = {};
    this.services.forEach((config, name) => {
      status[name] = {
        registered: true,
        initialized: config.initialized,
        singleton: config.singleton,
        dependencies: config.dependencies
      };
    });
    return status;
  }

  /**
   * 初始化所有服务
   */
  async initializeAll() {
    const serviceNames = this.getServiceNames();
    
    for (const name of serviceNames) {
      try {
        if (this.services.get(name).singleton) {
          this.get(name); // 触发单例创建
        }
        console.log(`服务 ${name} 初始化成功`);
      } catch (error) {
        console.error(`服务 ${name} 初始化失败:`, error);
      }
    }
  }

  /**
   * 清理所有服务
   */
  cleanup() {
    // 调用每个服务的cleanup方法
    this.services.forEach((config, name) => {
      try {
        const instance = this.get(name);
        if (instance.cleanup && typeof instance.cleanup === 'function') {
          instance.cleanup();
        }
      } catch (error) {
        console.error(`清理服务 ${name} 失败:`, error);
      }
    });
    
    // 清理本地服务映射
    this.services.clear();
    
    console.log('所有服务已清理');
  }
}

// 创建全局服务注册中心实例
const serviceRegistry = new ServiceRegistry();

// 导出实例和类
export { ServiceRegistry, serviceRegistry };

// 为了方便使用，也提供默认导出
export default serviceRegistry;
