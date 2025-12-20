import Redis from 'ioredis';
import { LoggerService, OperationType } from './LoggerService';
import { loggerService } from './LoggerService';

// Redis service class
export class RedisService {
  private redisClient: Redis | null = null;
  private logger: LoggerService;
  private isConnected: boolean = false;

  constructor() {
    this.logger = loggerService;
  }

  // Initialize Redis connection
  async initialize(): Promise<void> {
    try {
      // Create Redis client
      this.redisClient = new Redis({
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD,
        db: parseInt(process.env.REDIS_DB || '0'),
        retryStrategy: (times) => {
          // Retry strategy: exponentially increase delay
          const delay = Math.min(times * 50, 2000);
          return delay;
        }
      });

      // Set up event listeners
      this.setupEventListeners();
      
      this.logger.info(OperationType.UPDATE, 'Redis service initialized successfully', 'success');
    } catch (error) {
      this.logger.error(OperationType.UPDATE, `Failed to initialize Redis service: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      throw error;
    }
  }

  // Set up event listeners
  private setupEventListeners(): void {
    if (!this.redisClient) return;

    // Connect event
    this.redisClient.on('connect', () => {
      this.isConnected = true;
      this.logger.info(OperationType.READ, 'Connected to Redis', 'success');
    });

    // Error event
    this.redisClient.on('error', (error) => {
      this.logger.error(OperationType.READ, `Redis connection error: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      this.isConnected = false;
    });

    // Close event
    this.redisClient.on('close', () => {
      this.isConnected = false;
      this.logger.info(OperationType.READ, 'Redis connection closed', 'success');
    });

    // Reconnecting event
    this.redisClient.on('reconnecting', (attempt) => {
      this.logger.info(OperationType.READ, `Attempting to reconnect to Redis (attempt ${attempt})`, 'success');
    });

    // End event
    this.redisClient.on('end', () => {
      this.isConnected = false;
      this.logger.info(OperationType.READ, 'Redis connection ended', 'success');
    });
  }

  // Check if Redis is connected
  isRedisConnected(): boolean {
    return this.isConnected;
  }

  // Set a key-value pair with optional expiration
  async set(key: string, value: any, expirationSeconds?: number): Promise<boolean> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.UPDATE, 'Redis client not connected', 'failure', 'Redis client not connected');
      return false;
    }

    try {
      const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
      
      if (expirationSeconds) {
        await this.redisClient.setex(key, expirationSeconds, stringValue);
      } else {
        await this.redisClient.set(key, stringValue);
      }
      
      return true;
    } catch (error) {
      this.logger.error(OperationType.UPDATE, `Failed to set key ${key}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  // Get a value by key
  async get(key: string): Promise<any> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.READ, 'Redis client not connected', 'failure', 'Redis client not connected');
      return null;
    }

    try {
      const value = await this.redisClient.get(key);
      if (value === null) {
        return null;
      }
      
      // Try to parse as JSON, if it fails, return as string
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    } catch (error) {
      this.logger.error(OperationType.READ, `Failed to get key ${key}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return null;
    }
  }

  // Delete a key
  async delete(key: string): Promise<boolean> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.DELETE, 'Redis client not connected', 'failure', 'Redis client not connected');
      return false;
    }

    try {
      const result = await this.redisClient.del(key);
      return result > 0;
    } catch (error) {
      this.logger.error(OperationType.DELETE, `Failed to delete key ${key}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  // Check if a key exists
  async exists(key: string): Promise<boolean> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.READ, 'Redis client not connected', 'failure', 'Redis client not connected');
      return false;
    }

    try {
      const result = await this.redisClient.exists(key);
      return result > 0;
    } catch (error) {
      this.logger.error(OperationType.READ, `Failed to check existence of key ${key}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  // Set expiration for a key
  async expire(key: string, seconds: number): Promise<boolean> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.UPDATE, 'Redis client not connected', 'failure', 'Redis client not connected');
      return false;
    }

    try {
      const result = await this.redisClient.expire(key, seconds);
      return result > 0;
    } catch (error) {
      this.logger.error(OperationType.UPDATE, `Failed to set expiration for key ${key}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  // Get TTL (time to live) for a key
  async ttl(key: string): Promise<number> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.READ, 'Redis client not connected', 'failure', 'Redis client not connected');
      return -1;
    }

    try {
      return await this.redisClient.ttl(key);
    } catch (error) {
      this.logger.error(OperationType.READ, `Failed to get TTL for key ${key}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return -1;
    }
  }

  // Increment a key by a value
  async incrby(key: string, value: number = 1): Promise<number | null> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.UPDATE, 'Redis client not connected', 'failure', 'Redis client not connected');
      return null;
    }

    try {
      return await this.redisClient.incrby(key, value);
    } catch (error) {
      this.logger.error(OperationType.UPDATE, `Failed to increment key ${key}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return null;
    }
  }

  // Decrement a key by a value
  async decrby(key: string, value: number = 1): Promise<number | null> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.UPDATE, 'Redis client not connected', 'failure', 'Redis client not connected');
      return null;
    }

    try {
      return await this.redisClient.decrby(key, value);
    } catch (error) {
      this.logger.error(OperationType.UPDATE, `Failed to decrement key ${key}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return null;
    }
  }

  // Set a hash field
  async hset(key: string, field: string, value: any): Promise<boolean> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.UPDATE, 'Redis client not connected', 'failure', 'Redis client not connected');
      return false;
    }

    try {
      const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
      await this.redisClient.hset(key, field, stringValue);
      return true;
    } catch (error) {
      this.logger.error(OperationType.UPDATE, `Failed to set hash field ${field} for key ${key}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  // Get a hash field
  async hget(key: string, field: string): Promise<any> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.READ, 'Redis client not connected', 'failure', 'Redis client not connected');
      return null;
    }

    try {
      const value = await this.redisClient.hget(key, field);
      if (value === null) {
        return null;
      }
      
      // Try to parse as JSON, if it fails, return as string
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    } catch (error) {
      this.logger.error(OperationType.READ, `Failed to get hash field ${field} for key ${key}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return null;
    }
  }

  // Get all hash fields and values
  async hgetall(key: string): Promise<Record<string, any> | null> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.READ, 'Redis client not connected', 'failure', 'Redis client not connected');
      return null;
    }

    try {
      const result = await this.redisClient.hgetall(key);
      if (!result || Object.keys(result).length === 0) {
        return null;
      }
      
      // Parse all values as JSON if possible
      const parsedResult: Record<string, any> = {};
      for (const [field, value] of Object.entries(result)) {
        try {
          parsedResult[field] = JSON.parse(value);
        } catch {
          parsedResult[field] = value;
        }
      }
      
      return parsedResult;
    } catch (error) {
      this.logger.error(OperationType.READ, `Failed to get all hash fields for key ${key}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return null;
    }
  }

  // Delete a hash field
  async hdel(key: string, field: string): Promise<boolean> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.DELETE, 'Redis client not connected', 'failure', 'Redis client not connected');
      return false;
    }

    try {
      const result = await this.redisClient.hdel(key, field);
      return result > 0;
    } catch (error) {
      this.logger.error(OperationType.DELETE, `Failed to delete hash field ${field} for key ${key}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  // Add a value to a set
  async sadd(key: string, value: any): Promise<boolean> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.UPDATE, 'Redis client not connected', 'failure', 'Redis client not connected');
      return false;
    }

    try {
      const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
      const result = await this.redisClient.sadd(key, stringValue);
      return result > 0;
    } catch (error) {
      this.logger.error(OperationType.UPDATE, `Failed to add value to set ${key}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  // Get all members of a set
  async smembers(key: string): Promise<any[]> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.READ, 'Redis client not connected', 'failure', 'Redis client not connected');
      return [];
    }

    try {
      const result = await this.redisClient.smembers(key);
      
      // Parse all values as JSON if possible
      return result.map(value => {
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      });
    } catch (error) {
      this.logger.error(OperationType.READ, `Failed to get members of set ${key}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return [];
    }
  }

  // Remove a value from a set
  async srem(key: string, value: any): Promise<boolean> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.DELETE, 'Redis client not connected', 'failure', 'Redis client not connected');
      return false;
    }

    try {
      const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
      const result = await this.redisClient.srem(key, stringValue);
      return result > 0;
    } catch (error) {
      this.logger.error(OperationType.DELETE, `Failed to remove value from set ${key}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  // Push a value to a list (right)
  async rpush(key: string, value: any): Promise<number | null> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.UPDATE, 'Redis client not connected', 'failure', 'Redis client not connected');
      return null;
    }

    try {
      const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
      return await this.redisClient.rpush(key, stringValue);
    } catch (error) {
      this.logger.error(OperationType.UPDATE, `Failed to push value to list ${key}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return null;
    }
  }

  // Pop a value from a list (right)
  async rpop(key: string): Promise<any> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.READ, 'Redis client not connected', 'failure', 'Redis client not connected');
      return null;
    }

    try {
      const value = await this.redisClient.rpop(key);
      if (value === null) {
        return null;
      }
      
      // Try to parse as JSON, if it fails, return as string
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    } catch (error) {
      this.logger.error(OperationType.READ, `Failed to pop value from list ${key}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return null;
    }
  }

  // Get range of values from a list
  async lrange(key: string, start: number, stop: number): Promise<any[]> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.READ, 'Redis client not connected', 'failure', 'Redis client not connected');
      return [];
    }

    try {
      const result = await this.redisClient.lrange(key, start, stop);
      
      // Parse all values as JSON if possible
      return result.map(value => {
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      });
    } catch (error) {
      this.logger.error(OperationType.READ, `Failed to get range from list ${key}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return [];
    }
  }

  // Flush all keys in the current database
  async flushdb(): Promise<boolean> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.DELETE, 'Redis client not connected', 'failure', 'Redis client not connected');
      return false;
    }

    try {
      await this.redisClient.flushdb();
      return true;
    } catch (error) {
      this.logger.error(OperationType.DELETE, `Failed to flush database: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  // Close Redis connection
  async close(): Promise<void> {
    if (!this.redisClient || !this.isConnected) {
      return;
    }

    try {
      await this.redisClient.quit();
      this.isConnected = false;
      this.logger.info(OperationType.READ, 'Redis connection closed successfully', 'success');
    } catch (error) {
      this.logger.error(OperationType.READ, `Failed to close Redis connection: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
    }
  }

  // Session management methods
  async createSession(sessionId: string, userId: string, sessionData: any, ttl: number = 3600): Promise<boolean> {
    const sessionKey = `session:${sessionId}`;
    const sessionInfo = {
      userId,
      ...sessionData,
      createdAt: Date.now(),
      lastActivity: Date.now()
    };
    
    // Set session data
    const success = await this.set(sessionKey, sessionInfo, ttl);
    
    if (success) {
      // Add session ID to user's session list
      await this.sadd(`user:sessions:${userId}`, sessionId);
    }
    
    return success;
  }

  async getSession(sessionId: string): Promise<any> {
    const sessionKey = `session:${sessionId}`;
    return await this.get(sessionKey);
  }

  async updateSession(sessionId: string, updates: any, ttl: number = 3600): Promise<boolean> {
    const sessionKey = `session:${sessionId}`;
    const session = await this.get(sessionKey);
    
    if (!session) {
      return false;
    }
    
    const updatedSession = {
      ...session,
      ...updates,
      lastActivity: Date.now()
    };
    
    return await this.set(sessionKey, updatedSession, ttl);
  }

  async deleteSession(sessionId: string, userId?: string): Promise<boolean> {
    const sessionKey = `session:${sessionId}`;
    const success = await this.delete(sessionKey);
    
    if (success && userId) {
      // Remove session ID from user's session list
      await this.srem(`user:sessions:${userId}`, sessionId);
    }
    
    return success;
  }

  async deleteUserSessions(userId: string): Promise<boolean> {
    const sessionIds = await this.smembers(`user:sessions:${userId}`);
    
    for (const sessionId of sessionIds) {
      await this.delete(`session:${sessionId}`);
    }
    
    await this.delete(`user:sessions:${userId}`);
    return true;
  }

  // Cache management methods
  async setCache(key: string, value: any, ttl: number = 3600): Promise<boolean> {
    const cacheKey = `cache:${key}`;
    return await this.set(cacheKey, value, ttl);
  }

  async getCache(key: string): Promise<any> {
    const cacheKey = `cache:${key}`;
    return await this.get(cacheKey);
  }

  async deleteCache(key: string): Promise<boolean> {
    const cacheKey = `cache:${key}`;
    return await this.delete(cacheKey);
  }

  async clearCache(pattern: string = '*'): Promise<number> {
    if (!this.redisClient || !this.isConnected) {
      this.logger.error(OperationType.DELETE, 'Redis client not connected', 'failure', 'Redis client not connected');
      return 0;
    }

    try {
      const cachePattern = `cache:${pattern}`;
      const keys = await this.redisClient.keys(cachePattern);
      
      if (keys.length === 0) {
        return 0;
      }
      
      await this.redisClient.del(...keys);
      return keys.length;
    } catch (error) {
      this.logger.error(OperationType.DELETE, `Failed to clear cache with pattern ${pattern}: ${error instanceof Error ? error.message : String(error)}`, 'failure', error instanceof Error ? error.message : String(error));
      return 0;
    }
  }
}

// Create a singleton instance
export const redisService = new RedisService();
