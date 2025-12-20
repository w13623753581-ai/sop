import { nanoid } from 'nanoid';

// 事件类型定义
export interface EventData {
  [key: string]: any;
}

export interface EventListener {
  (data: EventData): void;
}

export interface EventSubscription {
  id: string;
  event: string;
  listener: EventListener;
  once: boolean;
}

/**
 * 统一事件总线管理系统
 * 提供事件的发布、订阅和取消订阅功能
 */
export class EventBus {
  private listeners: Map<string, EventSubscription[]> = new Map();
  private isInitialized = false;

  /**
   * 初始化事件总线
   */
  public initialize(): void {
    if (this.isInitialized) {
      return;
    }
    this.isInitialized = true;
    console.log('🔌 EventBus initialized');
  }

  /**
   * 订阅事件
   * @param event 事件名称
   * @param listener 事件监听器
   * @returns 取消订阅函数
   */
  public on(event: string, listener: EventListener): () => void {
    const subscriptionId = this.subscribe(event, listener, false);
    return () => this.offById(subscriptionId);
  }

  /**
   * 订阅事件，只触发一次
   * @param event 事件名称
   * @param listener 事件监听器
   * @returns 取消订阅函数
   */
  public once(event: string, listener: EventListener): () => void {
    const subscriptionId = this.subscribe(event, listener, true);
    return () => this.offById(subscriptionId);
  }

  /**
   * 取消订阅事件
   * @param event 事件名称
   * @param listener 事件监听器
   */
  public off(event: string, listener: EventListener): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      const updatedListeners = eventListeners.filter(sub => sub.listener !== listener);
      if (updatedListeners.length === 0) {
        this.listeners.delete(event);
      } else {
        this.listeners.set(event, updatedListeners);
      }
    }
  }

  /**
   * 根据订阅ID取消订阅
   * @param subscriptionId 订阅ID
   */
  public offById(subscriptionId: string): void {
    let removed = false;
    for (const [event, listeners] of this.listeners.entries()) {
      const updatedListeners = listeners.filter(sub => sub.id !== subscriptionId);
      if (updatedListeners.length !== listeners.length) {
        if (updatedListeners.length === 0) {
          this.listeners.delete(event);
        } else {
          this.listeners.set(event, updatedListeners);
        }
        removed = true;
        break;
      }
    }

    if (!removed) {
      console.warn(`Subscription with id '${subscriptionId}' not found`);
    }
  }

  /**
   * 发布事件
   * @param event 事件名称
   * @param data 事件数据
   */
  public emit(event: string, data: EventData): void {
    const eventListeners = this.listeners.get(event);
    if (!eventListeners) {
      return;
    }

    // 复制一份监听器列表，避免在触发过程中修改列表导致问题
    const listenersToTrigger = [...eventListeners];
    
    for (const subscription of listenersToTrigger) {
      try {
        subscription.listener(data);
        
        // 如果是一次性监听器，触发后移除
        if (subscription.once) {
          this.offById(subscription.id);
        }
      } catch (error) {
        console.error(`Error in event listener for '${event}':`, error);
      }
    }
  }

  /**
   * 获取所有注册的事件名称
   * @returns 事件名称数组
   */
  public getEvents(): string[] {
    return Array.from(this.listeners.keys());
  }

  /**
   * 获取指定事件的监听器数量
   * @param event 事件名称
   * @returns 监听器数量
   */
  public getListenerCount(event: string): number {
    const eventListeners = this.listeners.get(event);
    return eventListeners ? eventListeners.length : 0;
  }

  /**
   * 清除指定事件的所有监听器
   * @param event 事件名称
   */
  public clearListeners(event: string): void {
    this.listeners.delete(event);
  }

  /**
   * 清除所有事件的监听器
   */
  public clearAllListeners(): void {
    this.listeners.clear();
  }

  /**
   * 销毁事件总线
   */
  public destroy(): void {
    this.clearAllListeners();
    this.isInitialized = false;
    console.log('🔌 EventBus destroyed');
  }

  /**
   * 内部订阅方法
   * @param event 事件名称
   * @param listener 事件监听器
   * @param once 是否只触发一次
   * @returns 订阅ID
   */
  private subscribe(event: string, listener: EventListener, once: boolean): string {
    if (!this.isInitialized) {
      console.warn('EventBus is not initialized, initializing now');
      this.initialize();
    }

    const subscription: EventSubscription = {
      id: nanoid(),
      event,
      listener,
      once
    };

    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }

    this.listeners.get(event)?.push(subscription);
    return subscription.id;
  }
}

// 导出单例实例
export const eventBus = new EventBus();
