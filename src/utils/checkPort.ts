// 检查AceBase服务器端口配置
console.log('🚀 检查AceBase服务器端口配置...');

import { DATABASE_CONFIG } from '../core/UnifiedConfigManager';

console.log('📋 数据库配置:');
console.log('   - 主端口:', DATABASE_CONFIG.acebase.port);
console.log('   - 存储路径:', DATABASE_CONFIG.acebase.storagePath);
console.log('   - 日志级别:', DATABASE_CONFIG.acebase.logLevel);
console.log('   - 启用状态:', DATABASE_CONFIG.acebase.enabled);

console.log('\n🔍 计算WebSocket URL:');
const wsUrl = `ws://localhost:${DATABASE_CONFIG.acebase.port}`;
const httpUrl = `http://localhost:${DATABASE_CONFIG.acebase.port}`;
console.log(`   - WebSocket URL: ${wsUrl}`);
console.log(`   - HTTP URL: ${httpUrl}`);

console.log('\n📋 配置来源:');
console.log('   - 配置文件: src/core/UnifiedConfigManager.ts');
console.log('   - 计算逻辑: ACEBASE_PORT || PORT + 1');
