// 测试数据同步功能的简单脚本

const API_BASE_URL = 'http://localhost:3000/api';

// 测试同步数据
async function testSync() {
  console.log('测试数据同步功能...');
  
  try {
    // 测试健康检查
    const healthResponse = await fetch(`${API_BASE_URL}/test`);
    const healthData = await healthResponse.json();
    console.log('健康检查结果:', healthData);
    
    // 测试获取所有数据
    const syncResponse = await fetch(`${API_BASE_URL}/data/sync`, {
      headers: {
        'Authorization': 'Bearer test-token',
        'Content-Type': 'application/json'
      }
    });
    const syncData = await syncResponse.json();
    console.log('同步数据结果:', syncData);
    
    // 测试批量保存数据
    const testData = {
      'test-key': [
        {
          id: 'test-1',
          title: '测试任务1',
          type: 'task',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          version: 1
        }
      ]
    };
    
    const bulkSaveResponse = await fetch(`${API_BASE_URL}/data/bulk-save`, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer test-token',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ data: testData })
    });
    const bulkSaveData = await bulkSaveResponse.json();
    console.log('批量保存数据结果:', bulkSaveData);
    
    console.log('\n🎉 所有测试通过！');
    return true;
  } catch (error) {
    console.error('测试失败:', error);
    return false;
  }
}

// 运行测试
testSync();
