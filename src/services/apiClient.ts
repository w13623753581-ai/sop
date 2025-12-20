// 统一API客户端，支持动态URL

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { useConnectionStore } from '../store/connectionStore';
import { sessionManager } from '../auth/SessionManager';

// API客户端配置
interface ApiClientConfig {
  timeout: number;
  retryAttempts: number;
  retryDelay: number;
}

// 默认配置
const DEFAULT_CONFIG: ApiClientConfig = {
  timeout: 10000, // 10秒超时
  retryAttempts: 3,
  retryDelay: 1000 // 1秒初始重试延迟
};

// API请求选项
interface ApiRequestOptions extends AxiosRequestConfig {
  retry?: boolean;
  retryAttempts?: number;
  retryDelay?: number;
}

// API响应类型
interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message: string;
  status: number;
}

// 错误类型
class ApiError extends Error {
  status: number;
  data: any;

  constructor(message: string, status: number, data?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

// API客户端类
export class ApiClient {
  private config: ApiClientConfig;
  private basePath: string;
  private axiosInstance: AxiosInstance;

  constructor(basePath: string = '/api', config: Partial<ApiClientConfig> = {}) {
    this.basePath = basePath;
    this.config = { ...DEFAULT_CONFIG, ...config };
    
    // 创建axios实例
    this.axiosInstance = axios.create({
      timeout: this.config.timeout,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    // 添加请求拦截器
    this.axiosInstance.interceptors.request.use(
      async (config) => {
        // 获取认证令牌
        const token = await this.getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        
        // 动态设置baseURL
        const baseUrl = this.getBaseUrl();
        config.baseURL = baseUrl;
        config.url = `${this.basePath}${config.url}`;
        
        console.log(`[ApiClient] 发送请求: ${baseUrl}${config.url}`);
        console.log(`[ApiClient] 请求配置:`, config);
        
        return config;
      },
      (error) => {
        console.error(`[ApiClient] 请求配置错误:`, error);
        return Promise.reject(error);
      }
    );
    
    // 添加响应拦截器
    this.axiosInstance.interceptors.response.use(
      (response) => {
        console.log(`[ApiClient] 收到响应: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        console.error(`[ApiClient] 请求失败:`, error);
        if (error.response) {
          console.error(`[ApiClient] 响应错误: ${error.response.status} ${error.response.config.url}`);
          console.error(`[ApiClient] 错误数据:`, error.response.data);
        } else if (error.request) {
          console.error(`[ApiClient] 无响应错误: 请求已发送但未收到响应`);
        } else {
          console.error(`[ApiClient] 请求配置错误:`, error.message);
        }
        return Promise.reject(error);
      }
    );
  }

  // 获取基础URL
  private getBaseUrl(): string {
    // 从connectionStore获取当前服务器配置
    const connectionState = useConnectionStore.getState();
    const { protocol, serverUrl, httpPort } = connectionState;
    const baseUrl = `${protocol}://${serverUrl}:${httpPort}`;
    console.log(`[ApiClient] 获取到的基础URL: ${baseUrl}`);
    return baseUrl;
  }

  // 获取认证令牌
  private async getAuthToken(): Promise<string | null> {
    const session = sessionManager.getSession();
    if (!session || Date.now() > session.expiresAt) {
      // 尝试刷新令牌
      try {
        const currentSession = sessionManager.getSession();
        if (currentSession) {
          const refreshedSession = sessionManager.refreshToken(currentSession);
          return refreshedSession?.token || null;
        }
        return null;
      } catch (error) {
        console.error('刷新令牌失败:', error);
        return null;
      }
    }
    return session.token;
  }

  // 发送请求，支持重试
  private async sendRequest<T>(
    method: string,
    endpoint: string,
    options: ApiRequestOptions = {}
  ): Promise<ApiResponse<T>> {
    const {
      retry = true,
      retryAttempts = this.config.retryAttempts,
      retryDelay = this.config.retryDelay,
      ...axiosOptions
    } = options;

    // 确保endpoint以/开头
    const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

    let lastError: any;
    
    for (let attempt = 0; attempt <= retryAttempts; attempt++) {
      try {
        const response: AxiosResponse = await this.axiosInstance({
          method,
          url: normalizedEndpoint,
          ...axiosOptions
        });

        const data = response.data || {};

        return {
          success: true,
          data: data as T,
          message: data.message || 'Success',
          status: response.status
        };
      } catch (error) {
        lastError = error;

        if (!retry || attempt >= retryAttempts) {
          break;
        }

        // 只重试网络错误或服务器错误
        if (error.name === 'AbortError' || 
            error.response?.status < 500) {
          break;
        }

        // 指数退避延迟
        const delay = retryDelay * Math.pow(2, attempt) + Math.random() * 1000; // 毫秒
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    // 处理错误
    if (lastError.response) {
      // 服务器返回了错误状态码
      const data = lastError.response.data || {};
      throw new ApiError(
        data.message || `HTTP error! status: ${lastError.response.status}`,
        lastError.response.status,
        data
      );
    } else if (lastError.request) {
      // 请求已发送但没有收到响应
      throw new ApiError(
        'Network error: No response received',
        0,
        { error: lastError.message }
      );
    } else {
      // 请求配置错误
      throw new ApiError(
        lastError.message || 'Network error',
        0,
        { error: lastError }
      );
    }
  }

  // GET请求
  async get<T>(endpoint: string, options: ApiRequestOptions = {}): Promise<ApiResponse<T>> {
    return this.sendRequest<T>('GET', endpoint, options);
  }

  // POST请求
  async post<T>(endpoint: string, data?: any, options: ApiRequestOptions = {}): Promise<ApiResponse<T>> {
    return this.sendRequest<T>('POST', endpoint, {
      ...options,
      data
    });
  }

  // PUT请求
  async put<T>(endpoint: string, data?: any, options: ApiRequestOptions = {}): Promise<ApiResponse<T>> {
    return this.sendRequest<T>('PUT', endpoint, {
      ...options,
      data
    });
  }

  // DELETE请求
  async delete<T>(endpoint: string, options: ApiRequestOptions = {}): Promise<ApiResponse<T>> {
    return this.sendRequest<T>('DELETE', endpoint, options);
  }

  // PATCH请求
  async patch<T>(endpoint: string, data?: any, options: ApiRequestOptions = {}): Promise<ApiResponse<T>> {
    return this.sendRequest<T>('PATCH', endpoint, {
      ...options,
      data
    });
  }

  // HEAD请求
  async head(endpoint: string, options: ApiRequestOptions = {}): Promise<ApiResponse<void>> {
    return this.sendRequest<void>('HEAD', endpoint, options);
  }

  // OPTIONS请求
  async options(endpoint: string, options: ApiRequestOptions = {}): Promise<ApiResponse<void>> {
    return this.sendRequest<void>('OPTIONS', endpoint, options);
  }

  // 测试与后端服务器的连接
  async testConnection(): Promise<boolean> {
    try {
      const response = await this.get('/health');
      return response.success;
    } catch (error) {
      console.error(`[ApiClient] 连接测试失败:`, error);
      return false;
    }
  }
}

// 创建全局API客户端实例
export const apiClient = new ApiClient();
