import { User, LoginRequest, RegisterRequest, AuthResponse } from './types';
import { sessionManager } from './SessionManager';
import { saveData, getData } from '../services/storageService';
import { loggerService, OperationType } from '../services/LoggerService';

// API基础URL
const API_BASE_URL = '/api';

// 生成UUID的辅助函数
const generateUUID = (): string => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
};

// 简单的bcrypt实现（实际应用中应使用专门的bcrypt库）
const hashPassword = async (password: string): Promise<string> => {
  // 使用SubtleCrypto API进行密码哈希
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const salt = encoder.encode('your-salt-here'); // 实际应用中应使用随机盐
  
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    salt,
    { name: 'PBKDF2' },
    false,
    ['deriveBits', 'deriveKey']
  );
  
  const key = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'HMAC', hash: 'SHA-256', length: 256 },
    false,
    ['sign', 'verify']
  );
  
  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    data
  );
  
  return Array.from(new Uint8Array(signature))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
};

// 验证密码
const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  const hashedPassword = await hashPassword(password);
  return hashedPassword === hash;
};

// 与服务器通信的基础函数
const fetchAPI = async <T>(endpoint: string, options: RequestInit = {}): Promise<T> => {
  try {
    // 构建完整的请求URL
    const fullUrl = `${API_BASE_URL}${endpoint}`;
    console.log(`🔄 发送API请求: ${fullUrl}`);
    console.log(`📋 请求方法: ${options.method || 'GET'}`);
    console.log(`📋 请求头:`, {
      'Content-Type': 'application/json',
      ...options.headers
    });
    if (options.body) {
      console.log(`📋 请求体:`, JSON.parse(options.body as string));
    }
    
    const response = await fetch(fullUrl, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    
    console.log(`📋 API响应: ${response.status} ${response.statusText}`);
    console.log(`📋 响应URL: ${response.url}`);
    console.log(`📋 响应头:`, response.headers);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error(`❌ 服务器错误 (${fullUrl}):`, {
        status: response.status,
        statusText: response.statusText,
        error: errorData.error || '未知错误'
      });
      
      // 区分认证错误和服务器错误
      if (response.status === 401 || response.status === 404) {
        // 认证相关错误（用户名密码错误、用户不存在等），直接抛出错误
        throw new Error(errorData.error || `认证失败: ${response.status}`);
      } else {
        // 其他服务器错误，记录日志后抛出
        throw new Error(errorData.error || `请求失败: ${response.status}`);
      }
    }

    const responseData = await response.json();
    console.log(`✅ API请求成功 (${fullUrl}):`, responseData);
    
    return responseData;
  } catch (error: any) {
    console.error(`❌ API请求失败 (${API_BASE_URL}${endpoint}):`, error.message);
    console.error(`🔍 错误详情:`, error);
    
    // 区分网络错误和服务器返回的错误
    if (error instanceof TypeError && (error.message === 'Failed to fetch' || error.message === 'Network request failed')) {
      console.warn(`⚠️  网络连接失败，将使用本地存储作为备份 (${API_BASE_URL}${endpoint})`);
    }
    
    throw error;
  }
};

// AuthService类
export class AuthService {
  private readonly USERS_KEY = 'sop-users';
  
  // 获取所有用户
  async getUsers(): Promise<User[]> {
    return await getData<User[]>(this.USERS_KEY, []);
  }
  
  // 根据用户名查找用户
  async findUserByUsername(username: string): Promise<User | null> {
    const users = await this.getUsers();
    return users.find(user => user.username === username) || null;
  }
  
  // 根据ID查找用户
  async findUserById(userId: string): Promise<User | null> {
    const users = await this.getUsers();
    return users.find(user => user.id === userId) || null;
  }
  
  // 注册新用户
  async register(registerRequest: RegisterRequest): Promise<AuthResponse> {
    try {
      // 尝试调用服务器API
      const response = await fetchAPI<AuthResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(registerRequest),
      });
      
      // 保存用户到本地存储作为备份
      const users = await this.getUsers();
      users.push(response.user);
      await saveData(this.USERS_KEY, users);
      
      // 创建本地会话
      sessionManager.createSession(response.user.id, response.user.username, response.user.roles);
      
      // 记录注册成功日志
      await loggerService.info(
        OperationType.REGISTER,
        `用户注册成功: ${registerRequest.username}`,
        'success',
        { userId: response.user.id, username: response.user.username }
      );
      
      return response;
    } catch (serverError) {
      console.error('服务器注册失败，检查错误类型:', serverError);
      
      // 只有网络错误才回退到本地注册
      if (serverError instanceof TypeError && (serverError.message === 'Failed to fetch' || serverError.message === 'Network request failed')) {
        console.warn('网络连接失败，回退到本地注册');
        
        // 服务器请求失败（网络问题），回退到本地注册
        try {
          // 检查用户名是否已存在
          const existingUser = await this.findUserByUsername(registerRequest.username);
          if (existingUser) {
            await loggerService.error(
              OperationType.REGISTER,
              `用户注册失败: 用户名 ${registerRequest.username} 已存在`,
              'failure',
              '用户名已存在',
              { username: registerRequest.username }
            );
            throw new Error('用户名已存在');
          }
          
          // 哈希密码
          const passwordHash = await hashPassword(registerRequest.password);
          
          // 创建新用户
          const newUser: User = {
            id: generateUUID(),
            username: registerRequest.username,
            passwordHash,
            email: registerRequest.email,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            roles: ['user'] // 默认角色
          };
          
          // 保存用户
          const users = await this.getUsers();
          users.push(newUser);
          await saveData(this.USERS_KEY, users);
          
          // 创建会话
          const session = sessionManager.createSession(newUser.id, newUser.username, newUser.roles);
          
          // 记录注册成功日志
          await loggerService.info(
            OperationType.REGISTER,
            `用户注册成功(本地): ${registerRequest.username}`,
            'success',
            { userId: newUser.id, username: newUser.username }
          );
          
          return {
            user: newUser,
            token: session.token
          };
        } catch (error) {
          await loggerService.error(
            OperationType.REGISTER,
            `用户注册失败: ${registerRequest.username}`,
            'failure',
            error instanceof Error ? error.message : '未知错误',
            { username: registerRequest.username }
          );
          throw error;
        }
      } else {
        // 服务器返回的认证错误（如用户名已存在），直接抛出
        await loggerService.error(
          OperationType.REGISTER,
          `用户注册失败: ${registerRequest.username}`,
          'failure',
          serverError instanceof Error ? serverError.message : '未知错误',
          { username: registerRequest.username }
        );
        throw serverError;
      }
    }
  }
  
  // 用户登录
  async login(loginRequest: LoginRequest): Promise<AuthResponse> {
    try {
      // 尝试调用服务器API
      const response = await fetchAPI<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(loginRequest),
      });
      
      // 创建本地会话
      sessionManager.createSession(response.user.id, response.user.username, response.user.roles);
      
      // 记录登录成功日志
      await loggerService.info(
        OperationType.LOGIN,
        `用户登录成功: ${loginRequest.username}`,
        'success',
        { userId: response.user.id, username: response.user.username }
      );
      
      return response;
    } catch (error) {
      console.error('登录失败:', error);
      
      // 所有登录错误（包括网络错误）都直接抛出，不再回退到本地登录
      await loggerService.error(
        OperationType.LOGIN,
        `用户登录失败: ${loginRequest.username}`,
        'failure',
        error instanceof Error ? error.message : '未知错误',
        { username: loginRequest.username }
      );
      
      // 确保抛出的是Error对象
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error('登录失败');
      }
    }
  }
  
  // 用户登出
  logout(): void {
    const session = sessionManager.getSession();
    if (session) {
      loggerService.info(
        OperationType.LOGOUT,
        `用户登出成功: ${session.userId}`,
        'success',
        { userId: session.userId }
      );
    }
    sessionManager.clearSession();
  }
  
  // 重置密码
  async resetPassword(username: string, newPassword: string): Promise<void> {
    try {
      // 查找用户
      const users = await this.getUsers();
      const userIndex = users.findIndex(user => user.username === username);
      
      if (userIndex === -1) {
        await loggerService.error(
          OperationType.RESET_PASSWORD,
          `密码重置失败: 用户 ${username} 不存在`,
          'failure',
          '用户不存在',
          { username }
        );
        throw new Error('用户不存在');
      }
      
      // 哈希新密码
      const passwordHash = await hashPassword(newPassword);
      
      // 更新用户密码
      users[userIndex] = {
        ...users[userIndex],
        passwordHash,
        updatedAt: Date.now()
      };
      
      await saveData(this.USERS_KEY, users);
      
      // 记录密码重置成功日志
      await loggerService.info(
        OperationType.RESET_PASSWORD,
        `密码重置成功: ${username}`,
        'success',
        { userId: users[userIndex].id, username }
      );
    } catch (error) {
      await loggerService.error(
        OperationType.RESET_PASSWORD,
        `密码重置失败: ${username}`,
        'failure',
        error instanceof Error ? error.message : '未知错误',
        { username }
      );
      throw error;
    }
  }
  
  // 获取当前用户信息
  async getCurrentUser(): Promise<User | null> {
    const session = sessionManager.getSession();
    if (!session) {
      return null;
    }
    
    try {
      // 尝试从服务器获取最新用户信息
      const token = session.token;
      try {
        const response = await fetchAPI<{ user: User }>('/auth/me', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        
        // 更新本地用户信息
        const users = await this.getUsers();
        const userIndex = users.findIndex(u => u.id === response.user.id);
        if (userIndex >= 0) {
          users[userIndex] = response.user;
          await saveData(this.USERS_KEY, users);
        }
        
        return response.user;
      } catch (serverError) {
        console.error('服务器获取用户信息失败，尝试本地获取:', serverError);
        
        // 服务器请求失败，回退到本地获取
        const localUser = await this.findUserById(session.userId);
        if (localUser) {
          return localUser;
        }
        
        // 如果本地也没有用户信息，尝试从token中提取基本信息
        try {
          // 从token中解析用户信息
          const tokenParts = session.token.split('.');
          if (tokenParts.length === 3) {
            const payload = JSON.parse(atob(tokenParts[1]));
            // 创建一个基于token信息的临时用户对象
            return {
              id: session.userId,
              username: payload.username || '用户',
              email: '',
              passwordHash: '',
              createdAt: Date.now(),
              updatedAt: Date.now(),
              roles: payload.roles || ['user']
            };
          }
        } catch (tokenError) {
          console.error('解析token失败，返回基本用户信息:', tokenError);
        }
        
        // 最后的兜底方案，返回基本用户信息
        return {
          id: session.userId,
          username: '用户',
          email: '',
          passwordHash: '',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          roles: ['user']
        };
      }
    } catch (error) {
      console.error('获取用户信息时发生意外错误:', error);
      // 确保在任何情况下都不会抛出错误，而是返回null
      return null;
    }
  }
  
  // 检查用户是否已登录
  isAuthenticated(): boolean {
    return sessionManager.validateSession();
  }
}

export const authService = new AuthService();
