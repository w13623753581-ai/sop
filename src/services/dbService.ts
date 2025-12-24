import { PrismaClient } from '../../generated/prisma/client';

// 创建PrismaClient实例
const prisma = new PrismaClient({});

/**
 * 数据库服务
 * 包装PrismaClient，提供统一的数据库访问接口
 */
export class DBService {
  private static instance: DBService;
  private prisma: PrismaClient;

  private constructor() {
    this.prisma = prisma;
  }

  /**
   * 获取单例实例
   */
  public static getInstance(): DBService {
    if (!DBService.instance) {
      DBService.instance = new DBService();
    }
    return DBService.instance;
  }

  /**
   * 获取PrismaClient实例
   */
  public getPrisma(): PrismaClient {
    return this.prisma;
  }

  /**
   * 关闭数据库连接
   */
  public async close(): Promise<void> {
    await this.prisma.$disconnect();
  }

  /**
   * 初始化数据库服务
   */
  public async initialize(): Promise<void> {
    try {
      // 测试数据库连接
      await this.prisma.$connect();
      console.log('✅ 数据库连接成功');
    } catch (error) {
      console.error('❌ 数据库连接失败:', error);
      throw error;
    }
  }
}

// 导出单例实例
export const dbService = DBService.getInstance();
