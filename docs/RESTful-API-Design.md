# RESTful API 设计文档

## 1. 概述

本文档描述了SOP智能系统的RESTful API设计，旨在统一API架构，提高API的可维护性、可扩展性和易用性。

## 2. 设计原则

### 2.1 RESTful设计原则

- **资源导向**：API设计围绕资源展开，使用名词而非动词表示资源
- **HTTP方法**：使用合适的HTTP方法表示操作类型
- **状态码**：使用标准的HTTP状态码表示请求结果
- **统一接口**：保持API接口的一致性和简洁性
- **无状态**：API请求应该是无状态的，服务器不保存客户端状态
- **可缓存**：合理使用缓存机制提高性能

### 2.2 命名规范

- **URL命名**：使用小写字母，单词之间用连字符(-)分隔
- **资源命名**：使用复数形式表示资源集合
- **动词使用**：使用HTTP方法表示操作，避免在URL中使用动词
- **参数命名**：使用驼峰命名法表示查询参数

### 2.3 响应格式

所有API响应应该使用统一的JSON格式：

```json
{
  "success": true,
  "data": {},
  "message": "操作成功",
  "timestamp": 1700000000000,
  "requestId": "uuid-1234567890"
}
```

### 2.4 错误处理

错误响应格式：

```json
{
  "success": false,
  "error": {
    "code": "BAD_REQUEST",
    "message": "请求参数错误",
    "details": {
      "field": "username",
      "reason": "用户名不能为空"
    }
  },
  "timestamp": 1700000000000,
  "requestId": "uuid-1234567890"
}
```

## 3. API版本控制

使用URL前缀进行API版本控制：

```
/api/v1/users
/api/v1/tasks
```

## 4. 路由结构

### 4.1 核心路由

| 资源 | GET | POST | PUT | DELETE | PATCH |
|------|-----|------|-----|--------|-------|
| `/api/v1/users` | 获取用户列表 | 创建用户 | - | - | - |
| `/api/v1/users/:id` | 获取单个用户 | - | 更新用户 | 删除用户 | 部分更新用户 |
| `/api/v1/tasks` | 获取任务列表 | 创建任务 | - | - | - |
| `/api/v1/tasks/:id` | 获取单个任务 | - | 更新任务 | 删除任务 | 部分更新任务 |
| `/api/v1/tasks/:id/subtasks` | 获取子任务列表 | 创建子任务 | - | - | - |
| `/api/v1/tasks/:id/subtasks/:subtaskId` | 获取单个子任务 | - | 更新子任务 | 删除子任务 | 部分更新子任务 |
| `/api/v1/data` | 获取所有数据 | 保存数据 | - | - | - |
| `/api/v1/data/:key` | 获取单个数据项 | - | 更新数据项 | 删除数据项 | 部分更新数据项 |
| `/api/v1/data/bulk` | - | 批量保存数据 | - | - | - |

### 4.2 认证路由

| 路由 | 方法 | 描述 |
|------|------|------|
| `/api/v1/auth/register` | POST | 用户注册 |
| `/api/v1/auth/login` | POST | 用户登录 |
| `/api/v1/auth/refresh` | POST | 刷新令牌 |
| `/api/v1/auth/me` | GET | 获取当前用户信息 |
| `/api/v1/auth/logout` | POST | 用户登出 |

### 4.3 健康检查

| 路由 | 方法 | 描述 |
|------|------|------|
| `/api/v1/health` | GET | 健康检查 |
| `/api/v1/health/detailed` | GET | 详细健康检查 |

## 5. 认证与授权

### 5.1 JWT认证

使用JSON Web Token (JWT)进行认证：

- 令牌有效期：30天
- 刷新令牌有效期：90天
- 令牌包含的信息：用户ID、用户名、角色、过期时间

### 5.2 权限控制

基于角色的权限控制：

- `user`：普通用户权限
- `admin`：管理员权限
- `superadmin`：超级管理员权限

## 6. 数据格式

### 6.1 请求格式

- 使用JSON格式作为请求体
- 支持URL编码的表单数据
- 支持文件上传

### 6.2 响应格式

#### 成功响应

```json
{
  "success": true,
  "data": {
    "id": "123",
    "name": "测试资源"
  },
  "message": "操作成功",
  "timestamp": 1700000000000,
  "requestId": "uuid-1234567890"
}
```

#### 列表响应

```json
{
  "success": true,
  "data": [
    {
      "id": "123",
      "name": "测试资源1"
    },
    {
      "id": "456",
      "name": "测试资源2"
    }
  ],
  "metadata": {
    "total": 2,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  },
  "message": "操作成功",
  "timestamp": 1700000000000,
  "requestId": "uuid-1234567890"
}
```

#### 错误响应

```json
{
  "success": false,
  "error": {
    "code": "BAD_REQUEST",
    "message": "请求参数错误",
    "details": {
      "field": "username",
      "reason": "用户名不能为空"
    }
  },
  "timestamp": 1700000000000,
  "requestId": "uuid-1234567890"
}
```

## 7. 状态码

### 7.1 成功状态码

| 状态码 | 描述 |
|--------|------|
| 200 OK | 请求成功 |
| 201 Created | 资源创建成功 |
| 204 No Content | 请求成功，但没有返回内容 |

### 7.2 客户端错误状态码

| 状态码 | 描述 |
|--------|------|
| 400 Bad Request | 请求参数错误 |
| 401 Unauthorized | 未授权 |
| 403 Forbidden | 禁止访问 |
| 404 Not Found | 资源不存在 |
| 405 Method Not Allowed | HTTP方法不允许 |
| 406 Not Acceptable | 请求的内容类型不支持 |
| 409 Conflict | 资源冲突 |
| 410 Gone | 资源已删除 |
| 415 Unsupported Media Type | 不支持的媒体类型 |
| 429 Too Many Requests | 请求过于频繁 |

### 7.3 服务器错误状态码

| 状态码 | 描述 |
|--------|------|
| 500 Internal Server Error | 服务器内部错误 |
| 501 Not Implemented | 功能未实现 |
| 502 Bad Gateway | 网关错误 |
| 503 Service Unavailable | 服务不可用 |
| 504 Gateway Timeout | 网关超时 |

## 8. API端点详细设计

### 8.1 认证API

#### 8.1.1 用户注册

```
POST /api/v1/auth/register
```

**请求体**：

```json
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123"
}
```

**响应**：

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "123",
      "username": "testuser",
      "email": "test@example.com",
      "roles": ["user"],
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "注册成功",
  "timestamp": 1700000000000,
  "requestId": "uuid-1234567890"
}
```

#### 8.1.2 用户登录

```
POST /api/v1/auth/login
```

**请求体**：

```json
{
  "username": "testuser",
  "password": "password123"
}
```

**响应**：

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "123",
      "username": "testuser",
      "email": "test@example.com",
      "roles": ["user"],
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "登录成功",
  "timestamp": 1700000000000,
  "requestId": "uuid-1234567890"
}
```

#### 8.1.3 获取当前用户信息

```
GET /api/v1/auth/me
```

**响应**：

```json
{
  "success": true,
  "data": {
    "id": "123",
    "username": "testuser",
    "email": "test@example.com",
    "roles": ["user"],
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  },
  "message": "获取成功",
  "timestamp": 1700000000000,
  "requestId": "uuid-1234567890"
}
```

### 8.2 数据API

#### 8.2.1 获取所有数据

```
GET /api/v1/data
```

**响应**：

```json
{
  "success": true,
  "data": {
    "key1": "value1",
    "key2": "value2"
  },
  "message": "获取成功",
  "timestamp": 1700000000000,
  "requestId": "uuid-1234567890"
}
```

#### 8.2.2 获取单个数据项

```
GET /api/v1/data/:key
```

**响应**：

```json
{
  "success": true,
  "data": "value1",
  "message": "获取成功",
  "timestamp": 1700000000000,
  "requestId": "uuid-1234567890"
}
```

#### 8.2.3 保存数据项

```
POST /api/v1/data/:key
```

**请求体**：

```json
{
  "value": "new-value"
}
```

**响应**：

```json
{
  "success": true,
  "data": "new-value",
  "message": "保存成功",
  "timestamp": 1700000000000,
  "requestId": "uuid-1234567890"
}
```

#### 8.2.4 更新数据项

```
PUT /api/v1/data/:key
```

**请求体**：

```json
{
  "value": "updated-value"
}
```

**响应**：

```json
{
  "success": true,
  "data": "updated-value",
  "message": "更新成功",
  "timestamp": 1700000000000,
  "requestId": "uuid-1234567890"
}
```

#### 8.2.5 删除数据项

```
DELETE /api/v1/data/:key
```

**响应**：

```json
{
  "success": true,
  "data": null,
  "message": "删除成功",
  "timestamp": 1700000000000,
  "requestId": "uuid-1234567890"
}
```

#### 8.2.6 批量保存数据

```
POST /api/v1/data/bulk
```

**请求体**：

```json
{
  "data": {
    "key1": "value1",
    "key2": "value2"
  },
  "deletedKeys": ["key3", "key4"]
}
```

**响应**：

```json
{
  "success": true,
  "data": {
    "syncedItems": 2,
    "deletedItems": 2
  },
  "message": "批量保存成功",
  "timestamp": 1700000000000,
  "requestId": "uuid-1234567890"
}
```

### 8.3 健康检查

#### 8.3.1 健康检查

```
GET /api/v1/health
```

**响应**：

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "timestamp": 1700000000000,
    "version": "1.0.0"
  },
  "message": "服务正常",
  "timestamp": 1700000000000,
  "requestId": "uuid-1234567890"
}
```

## 9. 实现指南

### 9.1 中间件

- **认证中间件**：处理JWT令牌验证
- **日志中间件**：记录API请求和响应日志
- **错误处理中间件**：统一处理API错误
- **速率限制中间件**：防止请求过于频繁
- **CORS中间件**：处理跨域请求
- **请求体解析中间件**：解析请求体

### 9.2 代码结构

```
src/server/
├── middleware/          # 中间件
│   ├── auth.middleware.ts
│   ├── error.middleware.ts
│   ├── log.middleware.ts
│   └── rate-limit.middleware.ts
├── routes/             # 路由
│   ├── auth.routes.ts
│   ├── data.routes.ts
│   ├── health.routes.ts
│   └── index.ts
├── controllers/         # 控制器
│   ├── auth.controller.ts
│   ├── data.controller.ts
│   └── health.controller.ts
├── services/           # 服务
│   ├── auth.service.ts
│   └── data.service.ts
├── utils/              # 工具函数
│   ├── auth.utils.ts
│   └── response.utils.ts
└── index.ts            # 服务器入口
```

### 9.3 响应工具函数

创建统一的响应工具函数，确保响应格式一致：

```typescript
// response.utils.ts
export const successResponse = (data: any, message: string = '操作成功') => {
  return {
    success: true,
    data,
    message,
    timestamp: Date.now(),
    requestId: generateRequestId()
  };
};

export const errorResponse = (code: string, message: string, details?: any) => {
  return {
    success: false,
    error: {
      code,
      message,
      details
    },
    timestamp: Date.now(),
    requestId: generateRequestId()
  };
};
```

## 10. 迁移计划

### 10.1 现有API迁移

1. **阶段1**：创建新的API路由结构，保持与现有API的兼容性
2. **阶段2**：更新客户端代码，使用新的API路由
3. **阶段3**：逐步废弃旧的API路由
4. **阶段4**：完全移除旧的API路由

### 10.2 版本控制

- 新API使用 `/api/v1/` 前缀
- 旧API继续使用 `/api/` 前缀
- 所有新功能只在v1 API中实现
- 定期更新API版本，保持API的演进

## 11. 监控与日志

### 11.1 API监控

- 监控API的响应时间
- 监控API的错误率
- 监控API的请求量
- 监控API的资源使用情况

### 11.2 API日志

- 记录API请求的详细信息
- 记录API响应的详细信息
- 记录API错误的详细信息
- 使用结构化日志，便于分析和查询

## 12. 安全考虑

### 12.1 认证与授权

- 使用JWT令牌进行认证
- 实现基于角色的权限控制
- 定期刷新令牌
- 实现令牌黑名单机制

### 12.2 数据安全

- 使用HTTPS加密传输
- 实现数据加密存储
- 实现数据访问控制
- 实现数据备份和恢复机制

### 12.3 输入验证

- 对所有API请求进行输入验证
- 防止SQL注入、XSS攻击等
- 限制请求体大小
- 限制请求频率

## 13. 结论

本RESTful API设计文档为SOP智能系统提供了统一的API架构，旨在提高API的可维护性、可扩展性和易用性。通过遵循RESTful设计原则，使用统一的命名规范、响应格式和状态码，可以使API更加清晰、易用和一致。

## 14. 附录

### 14.1 术语表

| 术语 | 描述 |
|------|------|
| REST | Representational State Transfer，表现层状态转移 |
| API | Application Programming Interface，应用程序编程接口 |
| JWT | JSON Web Token，JSON Web令牌 |
| HTTP | Hypertext Transfer Protocol，超文本传输协议 |
| HTTPS | Hypertext Transfer Protocol Secure，安全的超文本传输协议 |
| URI | Uniform Resource Identifier，统一资源标识符 |
| URL | Uniform Resource Locator，统一资源定位符 |
| CRUD | Create, Read, Update, Delete，创建、读取、更新、删除 |

### 14.2 参考资料

- [RESTful API Design: Best Practices in a Nutshell](https://restfulapi.net/)
- [HTTP Status Codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)
- [JSON Web Tokens (JWT)](https://jwt.io/introduction/)
- [API Design Guide](https://cloud.google.com/apis/design/)
- [REST API Design Rulebook](https://www.oreilly.com/library/view/rest-api-design/9781449317904/)