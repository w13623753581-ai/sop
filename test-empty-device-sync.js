// 测试脚本：空设备同步功能
// 测试当一个没有数据的设备同步时，不会删除服务器上的现有数据

import axios from 'axios';

// API基础URL
const API_BASE_URL = 'http://localhost:3000/api';

// 模拟客户端1的数据（有数据）
const client1Data = {
  'sop-test-items': [
    { id: 'item1', title: '测试项1', content: '内容1', updatedAt: new Date().toISOString() },
    { id: 'item2', title: '测试项2', content: '内容2', updatedAt: new Date().toISOString() },
    { id: 'item3', title: '测试项3', content: '内容3', updatedAt: new Date().toISOString() }
  ]
};

// 模拟客户端2的数据（空数据）
const client2Data = {};

async function testEmptyDeviceSync() {
  console.log('=== 开始空设备同步测试 ===');
  
  try {
    // 1. 客户端1向服务器同步数据
    console.log('1. 客户端1向服务器同步数据...');
    const client1SyncResponse = await axios.post(`${API_BASE_URL}/data/bulk-save`, 
      { data: client1Data },
      { headers: { Authorization: 'Bearer test-token' } }
    );
    console.log('客户端1同步结果:', client1SyncResponse.data.message);
    
    // 2. 验证服务器上的数据是否正确
    console.log('\n2. 验证服务器上的数据...');
    const serverDataBefore = await axios.get(`${API_BASE_URL}/data/all`, 
      { headers: { Authorization: 'Bearer test-token' } }
    );
    const itemCountBefore = serverDataBefore.data.data['sop-test-items']?.length || 0;
    console.log(`服务器上的数据项数量: ${itemCountBefore}`);
    
    // 3. 客户端2（空数据）向服务器同步数据
    console.log('\n3. 客户端2（空数据）向服务器同步数据...');
    const client2SyncResponse = await axios.post(`${API_BASE_URL}/data/bulk-save`, 
      { data: client2Data },
      { headers: { Authorization: 'Bearer test-token' } }
    );
    console.log('客户端2同步结果:', client2SyncResponse.data.message);
    
    // 4. 验证服务器上的数据没有被删除
    console.log('\n4. 验证服务器上的数据没有被删除...');
    const serverDataAfter = await axios.get(`${API_BASE_URL}/data/all`, 
      { headers: { Authorization: 'Bearer test-token' } }
    );
    const itemCountAfter = serverDataAfter.data.data['sop-test-items']?.length || 0;
    console.log(`服务器上的数据项数量: ${itemCountAfter}`);
    
    // 5. 验证测试结果
    if (itemCountAfter === itemCountBefore) {
      console.log('\n✅ 测试通过：空设备同步没有删除服务器上的现有数据');
      console.log('✅ 数据项数量保持一致：', itemCountAfter);
    } else {
      console.log('\n❌ 测试失败：空设备同步删除了服务器上的现有数据');
      console.log('❌ 数据项数量从', itemCountBefore, '减少到', itemCountAfter);
    }
    
    console.log('\n=== 空设备同步测试完成 ===');
    
  } catch (error) {
    console.error('测试失败:', error.message);
    if (error.response) {
      console.error('响应数据:', error.response.data);
    }
  }
}

// 运行测试
testEmptyDeviceSync();
