import { JwtPayload, Session } from './types';
import { getLocalStorageItem, setLocalStorageItem, removeLocalStorageItem } from '../services/storageService';

// JWT密钥（实际应用中应从环境变量获取）
const JWT_SECRET = 'your-secret-key-here';
const JWT_EXPIRY = 30 * 24 * 60 * 60 * 1000; // 30天
const REFRESH_TOKEN_EXPIRY = 90 * 24 * 60 * 60 * 1000; // 90天

// 生成UUID的辅助函数
const generateUUID = (): string => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
};

// 生成JWT令牌
const generateToken = (userId: string, username: string, roles: string[]): string => {
  const payload: JwtPayload = {
    userId,
    username,
    roles,
    exp: Math.floor((Date.now() + JWT_EXPIRY) / 1000)
  };
  
  // 简单的JWT生成实现（实际应用中应使用专门的JWT库）
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadStr = btoa(JSON.stringify(payload));
  
  // 使用简单的字符串哈希代替crypto.subtle.digestSync
  const toHash = `${header}.${payloadStr}.${JWT_SECRET}`;
  let hash = 0;
  for (let i = 0; i < toHash.length; i++) {
    const char = toHash.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  const signature = btoa(
    Math.abs(hash).toString(16).padStart(32, '0')
  );
  
  return `${header}.${payloadStr}.${signature}`;
};

// 验证JWT令牌
const verifyToken = (token: string): JwtPayload | null => {
  try {
    // 添加令牌格式验证
    if (!token) {
      console.debug('令牌为空');
      return null;
    }
    
    const tokenParts = token.split('.');
    // 检查令牌是否有完整的三个部分
    if (tokenParts.length !== 3) {
      console.debug('令牌格式不正确，缺少部分');
      return null;
    }
    
    const [header, payloadStr, signature] = tokenParts;
    // 检查每个部分是否存在且非空
    if (!header || !payloadStr || !signature) {
      console.debug('令牌部分为空');
      return null;
    }
    
    let payload: JwtPayload;
    try {
      // 增强atob调用的错误处理
      payload = JSON.parse(atob(payloadStr));
    } catch (decodeError) {
      console.debug('令牌解码失败:', decodeError);
      return null;
    }
    
    // 检查令牌是否过期
    if (payload.exp * 1000 < Date.now()) {
      return null;
    }
    
    // 验证签名（实际应用中应使用专门的JWT库）
    const toHash = `${header}.${payloadStr}.${JWT_SECRET}`;
    let hash = 0;
    for (let i = 0; i < toHash.length; i++) {
      const char = toHash.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    const expectedSignature = btoa(
      Math.abs(hash).toString(16).padStart(32, '0')
    );
    
    if (signature !== expectedSignature) {
      return null;
    }
    
    return payload;
  } catch (error) {
    console.debug('令牌验证失败:', error);
    return null;
  }
};

// 生成刷新令牌
const generateRefreshToken = (): string => {
  return generateUUID();
};

// SessionManager类
export class SessionManager {
  // 保存会话到localStorage
  saveSession(session: Session): void {
    setLocalStorageItem('sop-session', session);
  }
  
  // 获取会话
  getSession(): Session | null {
    try {
      const sessionStr = localStorage.getItem('sop-session');
      if (!sessionStr) {
        return null;
      }
      
      const session: Session = JSON.parse(sessionStr);
      
      // 检查会话是否包含必要字段
      if (!session || !session.token || !session.expiresAt || !session.userId) {
        console.debug('会话格式不正确，缺少必要字段');
        this.clearSession();
        return null;
      }
      
      // 检查会话是否过期
      if (session.expiresAt < Date.now()) {
        this.clearSession();
        return null;
      }
      
      // 放宽令牌格式检查，只在debug模式下记录日志
      // 不再提前过滤无效令牌，而是在verifyToken中详细检查
      if (!session.token.includes('.')) {
        console.debug('会话中的令牌格式可能不正确');
        // 不再立即清除会话，让verifyToken函数处理
      }
      
      return session;
    } catch (error) {
      console.debug('获取会话失败:', error);
      this.clearSession();
      return null;
    }
  }
  
  // 清除会话
  clearSession(): void {
    removeLocalStorageItem('sop-session');
  }
  
  // 创建新会话
  createSession(userId: string, username: string, roles: string[]): Session {
    const token = generateToken(userId, username, roles);
    const refreshToken = generateRefreshToken();
    const expiresAt = Date.now() + JWT_EXPIRY;
    
    const session: Session = {
      token,
      refreshToken,
      expiresAt,
      userId
    };
    
    this.saveSession(session);
    return session;
  }
  
  // 刷新令牌
  refreshToken(currentSession: Session): Session | null {
    try {
      // 验证刷新令牌（实际应用中应在服务器端验证）
      const tokenPayload = verifyToken(currentSession.token);
      if (!tokenPayload) {
        return null;
      }
      
      const newToken = generateToken(
        tokenPayload.userId,
        tokenPayload.username,
        tokenPayload.roles
      );
      const newExpiresAt = Date.now() + JWT_EXPIRY;
      
      const newSession: Session = {
        ...currentSession,
        token: newToken,
        expiresAt: newExpiresAt
      };
      
      this.saveSession(newSession);
      return newSession;
    } catch (error) {
      console.error('刷新令牌失败:', error);
      this.clearSession();
      return null;
    }
  }
  
  // 验证当前会话
  validateSession(): boolean {
    const session = this.getSession();
    if (!session) {
      return false;
    }
    
    const tokenPayload = verifyToken(session.token);
    if (!tokenPayload) {
      this.clearSession();
      return false;
    }
    
    // 如果令牌即将过期，自动刷新
    if (tokenPayload.exp * 1000 - Date.now() < 30 * 60 * 1000) { // 30分钟内过期
      const newSession = this.refreshToken(session);
      return !!newSession;
    }
    
    return true;
  }
}

export const sessionManager = new SessionManager();
