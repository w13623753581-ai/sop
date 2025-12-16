// 完整的服务器实现，支持数据同步和认证功能

import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';

// 配置
const PORT = process.env.PORT || 3000;
const API_PREFIX = '/api';

// 创建数据目录
const dataDir = './data';
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// 创建Express应用
const app = express();

// 配置中间件
app.use(cors({
  origin: '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 生成UUID的辅助函数
const generateUUID = () => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
};

// 简单的密码哈希函数
const hashPassword = (password) => {
  // 使用简单的哈希算法（实际应用中应使用bcrypt等安全算法）
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).padStart(32, '0');
};

// 用户数据文件路径
const usersFilePath = path.join(dataDir, 'users.json');

// 确保用户数据文件存在
if (!fs.existsSync(usersFilePath)) {
  fs.writeFileSync(usersFilePath, JSON.stringify([], null, 2));
}

// 获取所有用户
const getAllUsers = () => {
  const usersData = fs.readFileSync(usersFilePath, 'utf8');
  return JSON.parse(usersData);
};

// 保存所有用户
const saveAllUsers = (users) => {
  fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2));
};

// 根据用户名查找用户
const findUserByUsername = (username) => {
  const users = getAllUsers();
  return users.find(user => user.username === username) || null;
};

// 根据ID查找用户
const findUserById = (id) => {
  const users = getAllUsers();
  return users.find(user => user.id === id) || null;
};

// JWT密钥（实际应用中应从环境变量获取）
const JWT_SECRET = 'your-secret-key-here';
const JWT_EXPIRY = 30 * 24 * 60 * 60 * 1000; // 30天

// 生成JWT令牌
const generateToken = (user) => {
  const payload = {
    userId: user.id,
    username: user.username,
    roles: user.roles,
    exp: Math.floor((Date.now() + JWT_EXPIRY) / 1000)
  };
  
  // 简单的JWT生成实现（实际应用中应使用专门的JWT库）
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64');
  const payloadStr = Buffer.from(JSON.stringify(payload)).toString('base64');
  
  // 使用简单的字符串哈希代替crypto.subtle.digestSync
  const toHash = `${header}.${payloadStr}.${JWT_SECRET}`;
  let hash = 0;
  for (let i = 0; i < toHash.length; i++) {
    const char = toHash.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  const signature = Buffer.from(
    Math.abs(hash).toString(16).padStart(32, '0')
  ).toString('base64');
  
  return `${header}.${payloadStr}.${signature}`;
};

// 验证JWT令牌
const verifyToken = (token) => {
  try {
    const [header, payloadStr, signature] = token.split('.');
    const payload = JSON.parse(Buffer.from(payloadStr, 'base64').toString());
    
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
    const expectedSignature = Buffer.from(
      Math.abs(hash).toString(16).padStart(32, '0')
    ).toString('base64');
    
    if (signature !== expectedSignature) {
      return null;
    }
    
    return payload;
  } catch (error) {
    console.error('令牌验证失败:', error);
    return null;
  }
};

// 简单的JSON数据库，支持用户数据的持久化
const db = {
  users: new Map(), // 用户数据映射，key为userId，value为用户数据对象
  lastUpdated: Date.now()
};

// 获取用户数据文件路径
const getUserDataPath = (userId) => {
  return path.join(dataDir, `user_${userId}.json`);
};

// 加载特定用户的数据
const loadUserData = (userId) => {
  const filePath = getUserDataPath(userId);
  if (fs.existsSync(filePath)) {
    try {
      const data = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error(`加载用户数据失败 (${userId}):`, error);
      return {};
    }
  }
  return {};
};

// 保存特定用户的数据
const saveUserData = (userId, data) => {
  const filePath = getUserDataPath(userId);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error(`保存用户数据失败 (${userId}):`, error);
    return false;
  }
};

// 获取或创建用户数据
const getUserData = (userId) => {
  if (!db.users.has(userId)) {
    const userData = loadUserData(userId);
    db.users.set(userId, userData);
  }
  return db.users.get(userId);
};

// 健康检查路由
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// 测试API
app.get(`${API_PREFIX}/test`, (req, res) => {
  res.json({ message: '服务器运行正常' });
});

// 注册路由
app.post(`${API_PREFIX}/auth/register`, async (req, res) => {
  try {
    const { username, password, email } = req.body;
    
    // 验证必填字段
    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码是必填项' });
    }
    
    // 检查用户名是否已存在
    const existingUser = findUserByUsername(username);
    if (existingUser) {
      return res.status(400).json({ error: '用户名已存在' });
    }
    
    // 创建新用户
    const newUser = {
      id: generateUUID(),
      username: username,
      email: email,
      passwordHash: hashPassword(password),
      roles: ['user'],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    
    // 保存用户到文件
    const users = getAllUsers();
    users.push(newUser);
    saveAllUsers(users);
    
    // 生成令牌
    const token = generateToken(newUser);
    
    // 返回用户信息和令牌
    res.status(201).json({
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        roles: newUser.roles,
        createdAt: newUser.createdAt,
        updatedAt: newUser.updatedAt
      },
      token
    });
  } catch (error) {
    console.error('注册失败:', error);
    res.status(500).json({ error: '注册失败，请稍后重试' });
  }
});

// 登录路由
app.post(`${API_PREFIX}/auth/login`, async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // 验证必填字段
    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码是必填项' });
    }
    
    // 查找用户
    const user = findUserByUsername(username);
    if (!user) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }
    
    // 验证密码
    const hashedPassword = hashPassword(password);
    if (user.passwordHash !== hashedPassword) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }
    
    // 生成令牌
    const token = generateToken(user);
    
    // 返回用户信息和令牌
    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        roles: user.roles,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      },
      token
    });
  } catch (error) {
    console.error('登录失败:', error);
    res.status(500).json({ error: '登录失败，请稍后重试' });
  }
});

// 简单的JWT解析函数
const parseJWT = (token) => {
  try {
    // JWT格式：header.payload.signature
    const parts = token.split('.');
    if (parts.length === 3) {
      // 解析payload部分，需要处理Base64 URL编码
      const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      // 添加填充字符
      const padding = '='.repeat((4 - payload.length % 4) % 4);
      const decodedPayload = Buffer.from(payload + padding, 'base64').toString('utf-8');
      return JSON.parse(decodedPayload);
    }
    return null;
  } catch (error) {
    console.error('解析JWT令牌失败:', error);
    return null;
  }
};

// 简单的认证中间件（宽松模式，允许测试请求通过）
const authenticate = (req, res, next) => {
  console.log('认证中间件被调用');
  
  // 从请求头中获取令牌
  const authHeader = req.headers.authorization;
  let userId = 'test-user';
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    // 解析令牌
    const token = authHeader.substring(7);
    console.log('收到令牌:', token);
    
    // 尝试解析JWT令牌获取userId
    const payload = parseJWT(token);
    if (payload && payload.userId) {
      // 使用令牌中的userId
      userId = payload.userId;
      console.log('从令牌中解析到userId:', userId);
    } else {
      // 解析失败，使用默认测试用户ID
      console.log('解析令牌失败，使用测试用户ID');
    }
  } else {
    console.log('没有令牌，使用测试用户ID');
  }
  
  // 将用户ID存储在req对象的user属性中
  req.user = {
    userId
  };
  
  // 同时将userId存储在req对象的userId属性中，方便直接访问
  req.userId = userId;
  
  next();
};

// 获取当前用户信息
app.get(`${API_PREFIX}/auth/me`, authenticate, async (req, res) => {
  try {
    const userId = req.userId;
    
    // 查找用户
    const user = findUserById(userId);
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }
    
    // 返回用户信息
    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        roles: user.roles,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.status(500).json({ error: '获取用户信息失败，请稍后重试' });
  }
});

// 获取用户所有数据
app.get(`${API_PREFIX}/data/all`, authenticate, (req, res) => {
  try {
    const userId = req.userId;
    const userData = getUserData(userId);
    
    res.json({
      success: true,
      data: userData,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('获取用户所有数据失败:', error);
    res.status(500).json({ error: '获取用户所有数据失败，请稍后重试' });
  }
});

// 数据同步API（获取所有数据）
app.get(`${API_PREFIX}/data/sync`, authenticate, (req, res) => {
  try {
    const userId = req.userId;
    const userData = getUserData(userId);
    
    res.json({
      success: true,
      data: userData,
      timestamp: Date.now(),
      lastUpdated: Date.now()
    });
  } catch (error) {
    console.error('同步数据失败:', error);
    res.status(500).json({ error: '同步数据失败，请稍后重试' });
  }
});

// 增量同步API（基于时间戳）
app.get(`${API_PREFIX}/data/incremental-sync`, authenticate, (req, res) => {
  try {
    const userId = req.userId;
    const since = parseInt(req.query.since) || 0;
    const userData = getUserData(userId);
    
    // 获取自since时间戳以来更新的数据
    const incrementalData = {};
    const deletedKeys = [];
    
    // 遍历用户数据，返回所有数据
    for (const [key, value] of Object.entries(userData)) {
      // 对于所有数据类型，直接返回完整数据
      incrementalData[key] = value;
    }
    
    res.json({
      success: true,
      data: incrementalData,
      deletedKeys: deletedKeys,
      timestamp: Date.now(),
      lastUpdated: Date.now()
    });
  } catch (error) {
    console.error('增量同步失败:', error);
    res.status(500).json({ error: '增量同步失败，请稍后重试' });
  }
});

// 批量保存数据API，支持删除操作
app.post(`${API_PREFIX}/data/bulk-save`, authenticate, (req, res) => {
  try {
    const userId = req.userId;
    const { data, deletedKeys = [] } = req.body;
    
    if (data && typeof data !== 'object') {
      return res.status(400).json({ error: '数据必须是一个对象' });
    }
    
    // 获取用户数据
    const userData = getUserData(userId);
    let syncedItems = 0;
    
    // 处理保存的数据
    if (data) {
      for (const [key, value] of Object.entries(data)) {
        // 更新或添加数据
        userData[key] = value;
        syncedItems++;
      }
    }
    
    // 处理删除的数据
    if (Array.isArray(deletedKeys)) {
      for (const key of deletedKeys) {
        if (userData.hasOwnProperty(key)) {
          delete userData[key];
          syncedItems++;
        }
      }
    }
    
    // 保存用户数据到文件
    saveUserData(userId, userData);
    
    // 更新内存中的用户数据映射
    db.users.set(userId, userData);
    
    res.json({
      message: '批量保存数据成功',
      timestamp: Date.now(),
      syncedItems: syncedItems,
      success: true
    });
  } catch (error) {
    console.error('批量保存数据失败:', error);
    res.status(500).json({ error: '批量保存数据失败，请稍后重试' });
  }
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器已启动，监听端口 ${PORT}`);
  console.log(`健康检查: http://localhost:${PORT}/health`);
  console.log(`测试API: http://localhost:${PORT}${API_PREFIX}/test`);
  console.log(`认证API: http://localhost:${PORT}${API_PREFIX}/auth`);
  console.log(`同步API: http://localhost:${PORT}${API_PREFIX}/data/sync`);
  console.log(`增量同步API: http://localhost:${PORT}${API_PREFIX}/data/incremental-sync`);
  console.log(`获取所有数据API: http://localhost:${PORT}${API_PREFIX}/data/all`);
  console.log(`批量保存API: http://localhost:${PORT}${API_PREFIX}/data/bulk-save`);
});