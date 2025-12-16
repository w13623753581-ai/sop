// 测试带有JWT令牌的数据同步功能

const API_BASE_URL = 'http://localhost:3000/api';

// 创建一个简单的JWT令牌
function createJWT(userId) {
  // 简单的JWT结构，不使用真实签名
  const header = JSON.stringify({ alg: 'HS256', typ: 'JWT' });
  const payload = JSON.stringify({ userId, username: 'test', roles: ['user'], exp: Date.now() + 3600 * 1000 });
  
  // Base64 URL编码
  const base64url = (str) => {
    return Buffer.from(str)
      .toString('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
  };
  
  // 不使用真实签名，只使用三个部分连接
  return `${base64url(header)}.${base64url(payload)}.fake-signature`;
}

// 测试同步数据
async function testSync() {
  console.log('测试带有JWT令牌的数据同步功能...');
  
  try {
    // 创建测试用户ID
    const testUserId = 'test-user-123';
    // 创建JWT令牌
    const token = createJWT(testUserId);
    console.log('创建的JWT令牌:', token);
    
    // 测试健康检查
    const healthResponse = await fetch(`${API_BASE_URL}/test`);
    const healthData = await healthResponse.json();
    console.log('健康检查结果:', healthData);
    
    // 测试批量保存数据
    const testData = {
      'test-jwt-key': [
        {
          id: 'test-jwt-1',
          title: 'JWT测试任务1',
          type: 'task',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          version: 1
        }
      ]
    };
    
    console.log('\n1. 测试批量保存数据...');
    const bulkSaveResponse = await fetch(`${API_BASE_URL}/data/bulk-save`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ data: testData })
    });
    const bulkSaveData = await bulkSaveResponse.json();
    console.log('批量保存数据结果:', bulkSaveData);
    
    console.log('\n2. 测试增量同步...');
    // 测试增量同步
    const incrementalSyncResponse = await fetch(`${API_BASE_URL}/data/incremental-sync?since=0`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    const incrementalSyncData = await incrementalSyncResponse.json();
    console.log('增量同步数据结果:', incrementalSyncData);
    
    // 检查返回的数据是否包含我们保存的数据
    if (incrementalSyncData.data && incrementalSyncData.data['test-jwt-key']) {
      console.log('\n✅ 测试通过！返回的数据包含了我们保存的数据');
      console.log('返回的数据内容:', incrementalSyncData.data);
    } else {
      console.log('\n❌ 测试失败！返回的数据不包含我们保存的数据');
      console.log('返回的数据:', incrementalSyncData);
    }
    
    // 使用不同的令牌测试（相同的userId）
    console.log('\n3. 测试使用不同令牌访问相同用户数据...');
    const token2 = createJWT(testUserId);
    const incrementalSyncResponse2 = await fetch(`${API_BASE_URL}/data/incremental-sync?since=0`, {
      headers: {
        'Authorization': `Bearer ${token2}`,
        'Content-Type': 'application/json'
      }
    });
    const incrementalSyncData2 = await incrementalSyncResponse2.json();
    console.log('使用不同令牌的增量同步结果:', incrementalSyncData2);
    
    if (incrementalSyncData2.data && incrementalSyncData2.data['test-jwt-key']) {
      console.log('\n✅ 测试通过！使用不同令牌也能访问到相同的用户数据');
    } else {
      console.log('\n❌ 测试失败！使用不同令牌无法访问到相同的用户数据');
    }
    
    console.log('\n🎉 所有测试完成！');
    return true;
  } catch (error) {
    console.error('测试失败:', error);
    return false;
  }
}

// 运行测试
testSync();
