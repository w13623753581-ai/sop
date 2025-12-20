/**
 * 快捷键服务
 * 管理应用程序的快捷键，支持注册、解绑、暂停和恢复快捷键
 */
import hotkeys from 'hotkeys-js';

class HotkeyService {
  /**
   * 快捷键是否已注册的标志
   * @private
   */
  constructor() {
    this.registered = false;
  }

  /**
   * 初始化快捷键服务
   * 注册默认快捷键
   */
  initialize() {
    if (this.registered) return;
    
    // 注册默认快捷键
    // 命令面板快捷键
    hotkeys('ctrl+k, command+k', (event) => {
      event.preventDefault();
      window.dispatchEvent(new CustomEvent('hotkey:commandPalette.toggle'));
    });
    
    // 帮助面板快捷键
    hotkeys('ctrl+/, command+/', (event) => {
      event.preventDefault();
      window.dispatchEvent(new CustomEvent('hotkey:help.toggle'));
    });
    
    this.registered = true;
    console.log('[HotkeyService] initialized with hotkeys-js');
  }

  /**
   * 注册自定义快捷键
   * @param {string} keys - 快捷键组合，例如 'ctrl+k'
   * @param {Function} handler - 快捷键触发时的处理函数
   * @param {Object} [options={}] - 快捷键选项
   * @returns {Function} 解绑快捷键的函数
   */
  register(keys, handler, options = {}) {
    hotkeys(keys, options, handler);
    return () => hotkeys.unbind(keys, handler);
  }

  /**
   * 解绑快捷键
   * @param {string} keys - 快捷键组合
   * @param {Function} handler - 要解绑的处理函数
   */
  unbind(keys, handler) {
    hotkeys.unbind(keys, handler);
  }

  /**
   * 暂停所有快捷键
   */
  pause() {
    hotkeys.pause();
  }

  /**
   * 恢复所有快捷键
   */
  resume() {
    hotkeys.resume();
  }

  /**
   * 清理快捷键服务
   * 解绑所有快捷键
   */
  cleanup() {
    if (!this.registered) return;
    hotkeys.unbind();
    this.registered = false;
    console.log('[HotkeyService] cleaned up');
  }
}

/**
 * 快捷键服务的单例实例
 * @type {HotkeyService}
 */
export const hotkeyService = new HotkeyService();
export default hotkeyService;