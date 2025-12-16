// 简单的导入导出功能测试脚本
// 用于验证修复后的导入导出功能是否正常工作

// 模拟数据
const testData = {
  tasks: [
    {
      id: '1',
      title: '测试任务1',
      description: '这是一个测试任务',
      status: 'pending',
      createdAt: Date.now(),
      updatedAt: Date.now()
    },
    {
      id: '2',
      title: '测试任务2',
      description: '这是另一个测试任务',
      status: 'completed',
      createdAt: Date.now() - 86400000,
      updatedAt: Date.now() - 3600000
    }
  ],
  habits: [
    {
      id: '1',
      name: '每日阅读',
      description: '每天阅读30分钟',
      frequency: 'daily',
      createdAt: Date.now() - 7 * 86400000
    }
  ]
};

// 测试存储服务
async function testStorageService() {
  console.log('=== 测试存储服务 ===');
  
  try {
    const { importData, exportAllData } = await import('./src/services/storageService.js');
    
    // 测试导出功能
    console.log('1. 测试导出功能...');
    const exportResult = await exportAllData();
    console.log('   导出成功:', true);
    console.log('   导出数据包含键:', Object.keys(exportResult.data).join(', '));
    
    // 测试导入功能
    console.log('2. 测试导入功能...');
    const importResult = await importData(testData, 'merge');
    console.log('   导入成功:', importResult.success);
    console.log('   导入消息:', importResult.message);
    console.log('   导入键:', importResult.importedKeys.join(', '));
    
    console.log('=== 存储服务测试完成 ===\n');
  } catch (error) {
    console.error('存储服务测试失败:', error.message);
    console.error('详细错误:', error);
    console.log('=== 存储服务测试失败 ===\n');
  }
}

// 测试文件处理器
async function testFileProcessor() {
  console.log('=== 测试文件处理器 ===');
  
  try {
    const { FileProcessor } = await import('./src/core/data/FileProcessor.js');
    
    // 测试JSON导出
    console.log('1. 测试JSON导出...');
    const jsonResult = await FileProcessor.exportData(testData, { format: 'json' });
    console.log('   JSON导出成功:', jsonResult.success);
    
    // 测试JSON导入
    console.log('2. 测试JSON导入...');
    const jsonImportResult = await FileProcessor.importData(jsonResult.data, { format: 'json' });
    console.log('   JSON导入成功:', jsonImportResult.success);
    console.log('   导入后包含键:', Object.keys(jsonImportResult.data).join(', '));
    
    // 测试CSV导出
    console.log('3. 测试CSV导出...');
    const csvResult = await FileProcessor.exportData(testData.tasks, { format: 'csv' });
    console.log('   CSV导出成功:', csvResult.success);
    console.log('   CSV内容预览:', csvResult.data.substring(0, 100) + '...');
    
    // 测试CSV导入
    console.log('4. 测试CSV导入...');
    const csvImportResult = await FileProcessor.importData(csvResult.data, { format: 'csv' });
    console.log('   CSV导入成功:', csvImportResult.success);
    console.log('   导入后数据数量:', Array.isArray(csvImportResult.data) ? csvImportResult.data.length : 0);
    
    console.log('=== 文件处理器测试完成 ===\n');
  } catch (error) {
    console.error('文件处理器测试失败:', error.message);
    console.error('详细错误:', error);
    console.log('=== 文件处理器测试失败 ===\n');
  }
}

// 运行所有测试
async function runAllTests() {
  console.log('开始测试导入导出功能...\n');
  
  await testStorageService();
  await testFileProcessor();
  
  console.log('所有测试完成!');
}

// 运行测试
runAllTests().catch(error => {
  console.error('测试运行失败:', error);
  process.exit(1);
});
