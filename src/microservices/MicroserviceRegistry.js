import { EventEmitter } from '../utils/EventEmitter.js';

/**
 * 微服务注册中心
 * 管理服务发现、健康检查、负载均衡和故障恢复
 */
class MicroserviceRegistry extends EventEmitter {
  constructor() {
    super();
    this.services = new Map(); // 服务实例映射
    this.healthChecks = new Map(); // 健康检查状态
    this.serviceDiscovery = new Map(); // 服务发现映射
    this.loadBalancers = new Map(); // 负载均衡器
    this.circuitBreakers = new Map(); // 熔断器
    this.serviceConfigs = new Map(); // 服务配置
    this.serviceMetrics = new Map(); // 服务指标
    this.isInitialized = false;
  }

  async initialize(config = {}) {
    if (this.isInitialized) return;

    const defaultConfig = {
      healthCheckInterval: 30000, // 30秒健康检查
      circuitBreakerThreshold: 5, // 5次失败触发熔断
      circuitBreakerTimeout: 60000, // 60秒熔断超时
      loadBalancerStrategy: 'round-robin', // 轮询策略
      serviceTimeout: 30000, // 30秒服务超时
      retryAttempts: 3, // 重试次数
      retryDelay: 1000, // 重试延迟
    };

    this.config = { ...defaultConfig, ...config };

    // 启动健康检查定时器
    this.startHealthCheckTimer();

    this.isInitialized = true;
    this.emit('initialized');
  }

  /**
   * 注册微服务
   */
  async registerService(serviceConfig) {
    const {
      name,
      version = '1.0.0',
      endpoint,
      healthCheck,
      metadata = {},
      instances = [],
      loadBalancerStrategy = this.config.loadBalancerStrategy,
    } = serviceConfig;

    const serviceId = `${name}-${version}`;
    
    // 服务配置
    const config = {
      name,
      version,
      endpoint,
      healthCheck,
      metadata,
      instances: new Map(),
      loadBalancerStrategy,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // 注册服务实例
    instances.forEach(instance => {
      this.registerServiceInstance(serviceId, instance);
    });

    this.services.set(serviceId, config);
    this.serviceConfigs.set(serviceId, config);
    
    // 初始化负载均衡器
    this.initializeLoadBalancer(serviceId, loadBalancerStrategy);
    
    // 初始化熔断器
    this.initializeCircuitBreaker(serviceId);

    this.emit('serviceRegistered', { serviceId, config });
    
    return serviceId;
  }

  /**
   * 注册服务实例
   */
  registerServiceInstance(serviceId, instance) {
    const instanceId = `${serviceId}-${instance.host}-${instance.port}`;
    const service = this.services.get(serviceId);
    
    if (!service) {
      throw new Error(`Service ${serviceId} not found`);
    }

    const instanceConfig = {
      id: instanceId,
      host: instance.host,
      port: instance.port,
      url: `http://${instance.host}:${instance.port}`,
      status: 'healthy', // healthy, unhealthy, starting, stopping
      metadata: instance.metadata || {},
      healthCheck: instance.healthCheck || service.healthCheck,
      lastHealthCheck: null,
      failureCount: 0,
      successCount: 0,
      responseTime: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    service.instances.set(instanceId, instanceConfig);
    
    // 更新服务发现映射
    if (!this.serviceDiscovery.has(serviceId)) {
      this.serviceDiscovery.set(serviceId, new Set());
    }
    this.serviceDiscovery.get(serviceId).add(instanceId);

    this.emit('instanceRegistered', { serviceId, instanceId, instance: instanceConfig });
    
    return instanceId;
  }

  /**
   * 发现服务实例
   */
  async discoverService(serviceId, options = {}) {
    const service = this.services.get(serviceId);
    if (!service) {
      throw new Error(`Service ${serviceId} not found`);
    }

    const { healthyOnly = true, strategy = service.loadBalancerStrategy } = options;
    
    // 获取可用实例
    let instances = Array.from(service.instances.values());
    
    if (healthyOnly) {
      instances = instances.filter(instance => instance.status === 'healthy');
    }

    if (instances.length === 0) {
      throw new Error(`No available instances for service ${serviceId}`);
    }

    // 负载均衡选择
    const selectedInstance = this.loadBalance(serviceId, instances, strategy);
    
    // 检查熔断器状态
    if (this.isCircuitBreakerOpen(serviceId)) {
      throw new Error(`Circuit breaker is open for service ${serviceId}`);
    }

    this.emit('serviceDiscovered', { serviceId, instance: selectedInstance });
    
    return selectedInstance;
  }

  /**
   * 负载均衡
   */
  loadBalance(serviceId, instances, strategy) {
    const loadBalancer = this.loadBalancers.get(serviceId);
    if (!loadBalancer) {
      return instances[0]; // 默认返回第一个实例
    }

    switch (strategy) {
      case 'round-robin':
        return loadBalancer.roundRobin(instances);
      case 'least-connections':
        return loadBalancer.leastConnections(instances);
      case 'weighted-round-robin':
        return loadBalancer.weightedRoundRobin(instances);
      case 'ip-hash':
        return loadBalancer.ipHash(instances);
      default:
        return instances[0];
    }
  }

  /**
   * 初始化负载均衡器
   */
  initializeLoadBalancer(serviceId, strategy) {
    class LoadBalancer {
      constructor(strategy) {
        this.strategy = strategy;
        this.roundRobinIndex = 0;
      }

      roundRobin(instances) {
        const instance = instances[this.roundRobinIndex % instances.length];
        this.roundRobinIndex++;
        return instance;
      }

      leastConnections(instances) {
        // 简化实现：选择连接数最少的实例
        return instances.reduce((min, instance) => 
          instance.connections < min.connections ? instance : min
        );
      }

      weightedRoundRobin(instances) {
        // 加权轮询算法
        const weightedInstances = [];
        instances.forEach(instance => {
          const weight = instance.metadata.weight || 1;
          for (let i = 0; i < weight; i++) {
            weightedInstances.push(instance);
          }
        });
        
        const instance = weightedInstances[this.roundRobinIndex % weightedInstances.length];
        this.roundRobinIndex++;
        return instance;
      }

      ipHash(instances) {
        // 基于IP的哈希算法
        const clientIP = this.getClientIP();
        const hash = this.hashCode(clientIP);
        const index = Math.abs(hash) % instances.length;
        return instances[index];
      }

      getClientIP() {
        // 获取客户端IP地址
        return '127.0.0.1'; // 简化实现
      }

      hashCode(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
          const char = str.charCodeAt(i);
          hash = ((hash << 5) - hash) + char;
          hash = hash & hash; // 转换为32位整数
        }
        return hash;
      }
    }

    this.loadBalancers.set(serviceId, new LoadBalancer(strategy));
  }

  /**
   * 初始化熔断器
   */
  initializeCircuitBreaker(serviceId) {
    class CircuitBreaker {
      constructor(config) {
        this.config = config;
        this.state = 'closed'; // closed, open, half-open
        this.failureCount = 0;
        this.lastFailureTime = null;
        this.nextAttemptTime = null;
      }

      async execute(operation) {
        if (this.state === 'open') {
          if (Date.now() < this.nextAttemptTime) {
            throw new Error('Circuit breaker is open');
          }
          this.state = 'half-open';
        }

        try {
          const result = await operation();
          this.onSuccess();
          return result;
        } catch (error) {
          this.onFailure();
          throw error;
        }
      }

      onSuccess() {
        this.failureCount = 0;
        this.state = 'closed';
      }

      onFailure() {
        this.failureCount++;
        this.lastFailureTime = Date.now();

        if (this.failureCount >= this.config.circuitBreakerThreshold) {
          this.state = 'open';
          this.nextAttemptTime = Date.now() + this.config.circuitBreakerTimeout;
        }
      }

      isOpen() {
        return this.state === 'open';
      }

      isHalfOpen() {
        return this.state === 'half-open';
      }

      isClosed() {
        return this.state === 'closed';
      }
    }

    this.circuitBreakers.set(serviceId, new CircuitBreaker(this.config));
  }

  /**
   * 健康检查
   */
  async performHealthCheck(serviceId, instanceId) {
    const service = this.services.get(serviceId);
    if (!service) return false;

    const instance = service.instances.get(instanceId);
    if (!instance) return false;

    try {
      // 执行健康检查
      const healthCheck = instance.healthCheck || service.healthCheck;
      
      if (typeof healthCheck === 'function') {
        const isHealthy = await healthCheck(instance);
        instance.status = isHealthy ? 'healthy' : 'unhealthy';
        instance.lastHealthCheck = new Date();
        instance.updatedAt = new Date();
        
        if (isHealthy) {
          instance.successCount++;
          instance.failureCount = 0;
        } else {
          instance.failureCount++;
        }
        
        this.emit('healthCheckCompleted', { serviceId, instanceId, isHealthy });
        return isHealthy;
      }
      
      // 默认健康检查
      instance.status = 'healthy';
      instance.lastHealthCheck = new Date();
      return true;
      
    } catch (error) {
      instance.status = 'unhealthy';
      instance.failureCount++;
      instance.lastHealthCheck = new Date();
      
      this.emit('healthCheckFailed', { serviceId, instanceId, error });
      return false;
    }
  }

  /**
   * 启动健康检查定时器
   */
  startHealthCheckTimer() {
    if (this.healthCheckTimer) {
      clearInterval(this.healthCheckTimer);
    }

    this.healthCheckTimer = setInterval(async () => {
      for (const [serviceId, service] of this.services) {
        for (const [instanceId, instance] of service.instances) {
          await this.performHealthCheck(serviceId, instanceId);
        }
      }
    }, this.config.healthCheckInterval);
  }

  /**
   * 停止健康检查定时器
   */
  stopHealthCheckTimer() {
    if (this.healthCheckTimer) {
      clearInterval(this.healthCheckTimer);
      this.healthCheckTimer = null;
    }
  }

  /**
   * 获取服务状态
   */
  getServiceStatus(serviceId) {
    const service = this.services.get(serviceId);
    if (!service) return null;

    const instances = Array.from(service.instances.values());
    const healthyInstances = instances.filter(i => i.status === 'healthy');
    
    return {
      serviceId,
      name: service.name,
      version: service.version,
      totalInstances: instances.length,
      healthyInstances: healthyInstances.length,
      unhealthyInstances: instances.length - healthyInstances.length,
      uptime: this.calculateUptime(service),
      instances: instances.map(instance => ({
        id: instance.id,
        host: instance.host,
        port: instance.port,
        status: instance.status,
        responseTime: instance.responseTime,
        failureCount: instance.failureCount,
        successCount: instance.successCount,
        lastHealthCheck: instance.lastHealthCheck,
      })),
    };
  }

  /**
   * 计算服务运行时间
   */
  calculateUptime(service) {
    const now = new Date();
    const createdAt = service.createdAt;
    const diffMs = now - createdAt;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffDays > 0) return `${diffDays}天`;
    if (diffHours > 0) return `${diffHours}小时`;
    return `${diffMins}分钟`;
  }

  /**
   * 获取所有服务状态
   */
  getAllServicesStatus() {
    const status = {};
    for (const [serviceId, service] of this.services) {
      status[serviceId] = this.getServiceStatus(serviceId);
    }
    return status;
  }

  /**
   * 获取服务指标
   */
  getServiceMetrics(serviceId) {
    const metrics = this.serviceMetrics.get(serviceId);
    if (!metrics) return null;

    return {
      serviceId,
      totalRequests: metrics.totalRequests || 0,
      successfulRequests: metrics.successfulRequests || 0,
      failedRequests: metrics.failedRequests || 0,
      averageResponseTime: metrics.averageResponseTime || 0,
      requestsPerSecond: metrics.requestsPerSecond || 0,
      errorRate: metrics.errorRate || 0,
      lastUpdated: metrics.lastUpdated || new Date(),
    };
  }

  /**
   * 更新服务指标
   */
  updateServiceMetrics(serviceId, metrics) {
    const existingMetrics = this.serviceMetrics.get(serviceId) || {};
    
    this.serviceMetrics.set(serviceId, {
      ...existingMetrics,
      ...metrics,
      lastUpdated: new Date(),
    });
  }

  /**
   * 检查熔断器状态
   */
  isCircuitBreakerOpen(serviceId) {
    const circuitBreaker = this.circuitBreakers.get(serviceId);
    return circuitBreaker ? circuitBreaker.isOpen() : false;
  }

  /**
   * 手动触发熔断器
   */
  tripCircuitBreaker(serviceId) {
    const circuitBreaker = this.circuitBreakers.get(serviceId);
    if (circuitBreaker) {
      circuitBreaker.state = 'open';
      circuitBreaker.nextAttemptTime = Date.now() + this.config.circuitBreakerTimeout;
      this.emit('circuitBreakerTripped', { serviceId });
    }
  }

  /**
   * 重置熔断器
   */
  resetCircuitBreaker(serviceId) {
    const circuitBreaker = this.circuitBreakers.get(serviceId);
    if (circuitBreaker) {
      circuitBreaker.state = 'closed';
      circuitBreaker.failureCount = 0;
      this.emit('circuitBreakerReset', { serviceId });
    }
  }

  /**
   * 注销服务
   */
  async unregisterService(serviceId) {
    const service = this.services.get(serviceId);
    if (!service) return false;

    // 清理相关资源
    this.services.delete(serviceId);
    this.serviceDiscovery.delete(serviceId);
    this.loadBalancers.delete(serviceId);
    this.circuitBreakers.delete(serviceId);
    this.serviceConfigs.delete(serviceId);
    this.serviceMetrics.delete(serviceId);

    this.emit('serviceUnregistered', { serviceId });
    
    return true;
  }

  /**
   * 销毁注册中心
   */
  destroy() {
    this.stopHealthCheckTimer();
    this.services.clear();
    this.serviceDiscovery.clear();
    this.loadBalancers.clear();
    this.circuitBreakers.clear();
    this.serviceConfigs.clear();
    this.serviceMetrics.clear();
    this.removeAllListeners();
    this.isInitialized = false;
  }
}

export { MicroserviceRegistry };