// 认证工具函数

import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { JWT_CONFIG } from '../config';

// 生成UUID
const generateUUID = (): string => {
  return uuidv4();
};

// 哈希密码
const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
};

// 验证密码
const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return await bcrypt.compare(password, hash);
};

// 生成JWT令牌
const generateToken = (userId: string, username: string, roles: string[]): string => {
  const payload = {
    userId,
    username,
    roles
  };
  
  return jwt.sign(payload, JWT_CONFIG.secret as any, {
    expiresIn: JWT_CONFIG.expiresIn as any
  });
};

// 验证JWT令牌
const verifyToken = (token: string): any | null => {
  try {
    return jwt.verify(token, JWT_CONFIG.secret) as any;
  } catch (error) {
    console.error('令牌验证失败:', error);
    return null;
  }
};

export {
  generateUUID,
  hashPassword,
  verifyPassword,
  generateToken,
  verifyToken
};
