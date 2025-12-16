// 测试脚本：多设备同步功能
// 模拟两个客户端同时使用系统，测试删除操作的同步

import axios from 'axios';

// API基础URL
const API_BASE_URL = 'http://localhost:3000/api';

// 模拟两个客户端的数据
const client1Data = {
  'sop-test-items': [
    { id: 'item1', title: '测试项1', content: '内容1', updatedAt: new Date().toISOString() },
    { id: 'item2', title: '测试项2', content: '内容2', updatedAt: new Date().toISOString() },
    { id: 'item3', title: '测试项3', content: '内容3', updatedAt: new Date().toISOString() }
  ]
};

const client2Data = {
  'sop-test-items': [
    { id: 'item1', title: '测试项1', content: '内容1', updatedAt: new Date().toISOString() },
    { id: 'item2', title: '测试项2', content: '内容2', updatedAt: new Date().toISOString() }
  ]
};

async function testMultiDeviceSync() {
  console.log('=== 开始多设备同步测试 ===');
  
  try {
    // 1. 客户端1向服务器同步数据
    console.log('\n1. 客户端1向服务器同步数据...');
    const client1SyncResponse = await axios.post(`${API_BASE_URL}/data/bulk-save`, 
      { data: client1Data },
      { headers: { Authorization: 'Bearer test-token' } }
    );
    console.log('客户端1同步结果:', client1SyncResponse.data);
    
    // 2. 客户端2从服务器拉取数据
    console.log('\n2. 客户端2从服务器拉取数据...');
    const client2PullResponse = await axios.get(`${API_BASE_URL}/data/all`, 
      { headers: { Authorization: 'Bearer test-token' } }
    );
    console.log('客户端2拉取结果:', client2PullResponse.data.data);
    
    // 3. 客户端1删除一个项目
    console.log('\n3. 客户端1删除项目item3...');
    const client1DataAfterDelete = {
      'sop-test-items': client1Data['sop-test-items'].filter(item => item.id !== 'item3')
    };
    await axios.post(`${API_BASE_URL}/data/bulk-save`, 
      { data: client1DataAfterDelete },
      { headers: { Authorization: 'Bearer test-token' } }
    );
    console.log('客户端1删除后的数据:', client1DataAfterDelete);
    
    // 4. 客户端2再次从服务器拉取数据，验证是否删除了item3
    console.log('\n4. 客户端2再次从服务器拉取数据...');
    const client2PullResponse2 = await axios.get(`${API_BASE_URL}/data/all`, 
      { headers: { Authorization: 'Bearer test-token' } }
    );
    const client2Items = client2PullResponse2.data.data['sop-test-items'];
    console.log('客户端2拉取的最新数据:', client2Items);
    
    // 5. 验证删除操作是否同步成功
    const item3Exists = client2Items.some(item => item.id === 'item3');
    if (!item3Exists) {
      console.log('\n✅ 测试通过：客户端2成功同步了客户端1的删除操作，item3已被删除');
    } else {
      console.log('\n❌ 测试失败：客户端2未同步客户端1的删除操作，item3仍然存在');
    }
    
    // 6. 客户端2向服务器添加一个新项目
    console.log('\n5. 客户端2向服务器添加新项目item4...');
    const client2DataAfterAdd = {
      'sop-test-items': [...client2Items, {
        id: 'item4', 
        title: '测试项4', 
        content: '内容4', 
        updatedAt: new Date().toISOString() 
      }]
    };
    await axios.post(`${API_BASE_URL}/data/bulk-save`, 
      { data: client2DataAfterAdd },
      { headers: { Authorization: 'Bearer test-token' } }
    );
    console.log('客户端2添加后的的数据:', client2DataAfterAdd);
    
    // 7. 客户端1从服务器拉取数据，验证是否添加了item4
    console.log('\n6. 客户端1从服务器拉取数据...');
    const client1PullResponse = await axios.get(`${API_BASE_URL}/data/all`, 
      { headers: { Authorization: 'Bearer test-token' } }
    );
    const client1Items = client1PullResponse.data.data['sop-test-items'];
    console.log('客户端1拉取的最新数据:', client1Items);
    
    // 8. 验证添加操作是否同步成功
    const item4Exists = client1Items.some(item => item.id === 'item4');
    if (item4Exists) {
      console.log('\n✅ 测试通过：客户端1成功同步了客户端2的添加操作，item4已被添加');
    } else {
      console.log('\n❌ 测试失败：客户端1未同步客户端2的添加操作，item4不存在');
    }
    
    console.log('\n=== 多设备同步测试完成 ===');
    
  } catch (error) {
    console.error('测试失败:', error.message);
    if (error.response) {
      console.error('响应数据:', error.response.data);
    }
  }
}

// 运行测试
testMultiDeviceSync();
