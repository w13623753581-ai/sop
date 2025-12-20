// AceBase客户端测试脚本
// 使用ES模块语法，因为package.json中指定了type: "module"

import { AceBaseClient } from 'acebase-client';

console.log('🚀 AceBase客户端测试脚本');
console.log('📋 版本信息:', AceBaseClient.version || '未知');

// 连接配置
const config = {
    host: 'localhost',
    port: 3031,
    dbname: 'sop_db',
    protocol: 'http',
    autoConnect: true,
    logLevel: 'debug',
    offlineMode: true,
    timeout: 15000
};

console.log('⚙️ 连接配置:', config);
console.log('🔄 正在创建AceBase客户端实例...');

// 创建AceBase客户端实例
const client = new AceBaseClient(config);

// 连接成功事件
client.on('connect', () => {
    console.log('✅ 连接成功！');
    console.log('📋 客户端状态:', client.status);
    
    // 测试数据操作
    testDataOperations(client);
});

// 连接错误事件
client.on('connect_error', (error) => {
    console.error('❌ 连接错误:', error);
    console.error('📋 错误详情:', error.stack);
    
    // 输出客户端状态
    console.log('📋 客户端状态:', client.status);
    console.log('📋 连接尝试次数:', client.reconnectAttempts || 0);
    
    // 5秒后退出
    setTimeout(() => {
        console.log('🔌 5秒后退出...');
        process.exit(1);
    }, 5000);
});

// 断开连接事件
client.on('disconnect', (reason) => {
    console.log('🔌 断开连接:', reason);
});

// 重连事件
client.on('reconnect', (attempt) => {
    console.log(`🔄 正在重连... 尝试次数: ${attempt}`);
});

// 重连失败事件
client.on('reconnect_failed', () => {
    console.error('❌ 重连失败');
    
    // 5秒后退出
    setTimeout(() => {
        console.log('🔌 5秒后退出...');
        process.exit(1);
    }, 5000);
});

// 连接状态变化事件
client.on('connection_state_changed', (state) => {
    console.log(`🔄 连接状态变化: ${state}`);
    
    // 输出详细状态信息
    try {
        console.log('📋 详细状态:', {
            readyState: client.readyState,
            status: client.status,
            isConnected: client.isConnected,
            reconnectAttempts: client.reconnectAttempts || 0,
            lastError: client.lastError || null
        });
    } catch (error) {
        console.error('❌ 获取详细状态失败:', error);
    }
});

// 测试数据操作
async function testDataOperations(client) {
    try {
        console.log('📋 开始测试数据操作...');
        
        // 测试读取数据
        console.log('📤 尝试读取数据...');
        const result = await client.get('/');
        console.log('✅ 读取数据成功:', result);
        
        // 测试写入数据
        console.log('📤 尝试写入数据...');
        const testData = {
            test: 'hello',
            timestamp: new Date().toISOString()
        };
        await client.set('/test', testData);
        console.log('✅ 写入数据成功');
        
        // 再次读取数据，验证写入成功
        console.log('📤 再次读取数据，验证写入成功...');
        const updatedResult = await client.get('/test');
        console.log('✅ 验证成功:', updatedResult);
        
        // 删除测试数据
        console.log('📤 尝试删除测试数据...');
        await client.remove('/test');
        console.log('✅ 删除数据成功');
        
        // 5秒后断开连接并退出
        console.log('🎉 所有测试完成，5秒后退出...');
        setTimeout(() => {
            client.disconnect();
            console.log('🔌 已断开连接');
            process.exit(0);
        }, 5000);
        
    } catch (error) {
        console.error('❌ 数据操作失败:', error);
        console.error('📋 错误详情:', error.stack);
        
        // 5秒后退出
        setTimeout(() => {
            client.disconnect();
            console.log('🔌 5秒后退出...');
            process.exit(1);
        }, 5000);
    }
}

// 1分钟后超时退出
setTimeout(() => {
    console.error('⏰ 测试超时，1分钟后退出');
    client.disconnect();
    process.exit(1);
}, 60000);

console.log('🔄 测试脚本已启动，等待连接结果...');
console.log('📋 客户端实例创建成功');
console.log('📋 客户端状态:', client.status || '未知');