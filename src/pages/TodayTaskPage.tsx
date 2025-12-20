import React, { useState } from 'react';
import { useTaskStore } from '../store/taskStore';
import { Task } from '../core/unified/UnifiedDataModel';
import ResetButton from '../components/common/ResetButton';
import ImportExportButton from '../components/import-export/ImportExportButton';
import ImportModal from '../components/import-export/ImportModal';
import ExportModal from '../components/import-export/ExportModal';
import { dataManager } from '../core/data/DataManager';
import { FileFormat } from '../components/import-export/ImportExportButton';
import { ProTable, ProForm, ProFormSelect, ProFormText, ProFormTextArea } from '@ant-design/pro-components';
import { Tag, Typography, Divider, Card, Row, Col, Statistic, Space, Button, Checkbox } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, FilterOutlined } from '@ant-design/icons';
import './TodayTaskPage.css';

const { Title, Text } = Typography;

const TodayTaskPage: React.FC = () => {
  // 使用统一的任务上下文
  const {
    tasks,
    getTodayTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
    resetState
  } = useTaskStore();
  
  // 获取今日任务
  const todayTasks = getTodayTasks();
  
  const [selectedTask, setSelectedTask] = useState<Partial<Task>>({});
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // 导入导出相关状态
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [selectedImportFormat, setSelectedImportFormat] = useState<FileFormat>('json');
  const [selectedExportFormat, setSelectedExportFormat] = useState<FileFormat>('json');
  
  // 导入导出所需的数据配置
  const dataTypes = ['tasks'];
  const dataStats = {
    tasks: todayTasks.length
  };
  const dataTypeLabels = {
    tasks: '任务数据'
  };

  // 任务类型选项
  const categoryOptions = [
    { value: 'work', label: '工作', icon: '💼', color: '#1890ff' },
    { value: 'health', label: '健康', icon: '🏥', color: '#52c41a' },
    { value: 'reading', label: '阅读', icon: '📚', color: '#fa8c16' },
    { value: 'life', label: '生活', icon: '🏠', color: '#722ed1' },
    { value: 'entertainment', label: '娱乐', icon: '🎮', color: '#eb2f96' }
  ];

  // 优先级选项
  const priorityOptions = [
    { value: 'high', label: 'P1', icon: '🚨', color: '#ff4757', description: '紧急且重要' },
    { value: 'medium', label: 'P2', icon: '⚠️', color: '#ffa502', description: '重要不紧急' },
    { value: 'medium', label: 'P3', icon: '🔔', color: '#2ed573', description: '紧急不重要' },
    { value: 'low', label: 'P4', icon: '📌', color: '#1e90ff', description: '不紧急不重要' }
  ];

  // 重置表单
  const resetForm = () => {
    setSelectedTask({
      title: '',
      priority: 'low',
      category: 'life',
      isToday: true,
      description: ''
    });
    setShowForm(false);
    setIsEditing(false);
  };

  // 保存任务
  const saveTask = (task: Partial<Task>) => {
    if (isEditing && selectedTask.id) {
      // 更新现有任务
      updateTask(selectedTask.id, {
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'low',
        category: task.category || 'life',
        status: (task as any).completed ? 'completed' : 'pending'
      });
    } else {
      // 创建新任务
      createTask({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'low',
        category: task.category || 'life',
        status: 'pending',
        isToday: true,
        estimatedTime: 30,
        dueDate: new Date().toISOString()
      });
    }
    resetForm();
  };

  // 编辑任务
  const handleEditTask = (task: Task) => {
    setSelectedTask(task);
    setIsEditing(true);
    setShowForm(true);
  };

  // 过滤任务
  const filteredTasks = todayTasks.filter(task => {
    const matchesSearch = !searchQuery || 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesFilter = activeFilter === 'all' || 
      (activeFilter === 'completed' && task.status === 'completed') ||
      (activeFilter === 'incomplete' && task.status !== 'completed');
    
    return matchesSearch && matchesFilter;
  });

  // 统计数据
  const stats = {
    total: todayTasks.length,
    completed: todayTasks.filter(t => t.status === 'completed').length,
    incomplete: todayTasks.filter(t => t.status !== 'completed').length,
    byPriority: {
      P1: todayTasks.filter(t => t.priority === 'high').length,
      P2: todayTasks.filter(t => t.priority === 'medium').length,
      P3: todayTasks.filter(t => t.priority === 'medium').length,
      P4: todayTasks.filter(t => t.priority === 'low').length
    },
    byCategory: todayTasks.reduce((acc, task) => {
      acc[task.category] = (acc[task.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  };

  // 处理导入按钮点击
  const handleImportClick = (format: FileFormat) => {
    setSelectedImportFormat(format);
    setImportModalOpen(true);
  };

  // 处理导出按钮点击
  const handleExportClick = (format: FileFormat) => {
    setSelectedExportFormat(format);
    setExportModalOpen(true);
  };

  // 处理导入完成
  const handleImportComplete = async (result: any) => {
    console.log('任务数据导入完成:', result);
    // 导入完成后刷新页面数据
    window.location.reload();
  };

  // 处理导入
  const handleImport = async (fileContent: string | ArrayBuffer, format: FileFormat, options: any) => {
    return await dataManager.importData(fileContent, format, {
      mode: options.mode,
      validate: options.validate,
      skipExisting: options.skipExisting
    });
  };

  // 处理导出
  const handleExport = async (options: any) => {
    return await dataManager.exportData({
      types: options.types,
      format: options.format,
      scope: options.scope
    });
  };

  // 定义ProTable的列配置
  const columns = [
    {
      title: '完成状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (_, record) => (
        <Checkbox
          checked={record.status === 'completed'}
          onChange={() => toggleTaskStatus(record.id)}
        />
      ),
    },
    {
      title: '任务标题',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
      render: (_, record) => (
        <Text delete={record.status === 'completed'}>{record.title}</Text>
      ),
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 100,
      render: (priority) => {
        const priorityInfo = priorityOptions.find(p => {
          if (priority === 'high') return p.value === 'high';
          if (priority === 'medium') return p.label === 'P2';
          return p.value === 'low';
        });
        return priorityInfo ? (
          <Tag color={priorityInfo.color}>{priorityInfo.label}</Tag>
        ) : null;
      },
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      render: (category) => {
        const categoryInfo = categoryOptions.find(cat => cat.value === category);
        return categoryInfo ? (
          <Tag color={categoryInfo.color}>{categoryInfo.icon} {categoryInfo.label}</Tag>
        ) : null;
      },
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (description) => <Text type="secondary">{description}</Text>,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (createdAt) => new Date(createdAt).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEditTask(record)}
          >
            编辑
          </Button>
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            onClick={() => deleteTask(record.id)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="today-task-page">
      <div className="page-content">
        {/* 页面顶部 */}
        <Card className="mb-4">
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={2} className="mb-0">今天页任务管理</Title>
              <Text type="secondary">高效管理今日任务，提升工作效率</Text>
            </Col>
            <Col>
              <Space>
                <ImportExportButton
                  operations={['import', 'export']}
                  formats={['json', 'csv', 'excel']}
                  onImport={handleImportClick}
                  onExport={handleExportClick}
                  buttonText="今日任务数据管理"
                  className=""
                />
                <ResetButton
                  onReset={resetState}
                  confirmMessage="确定要重置所有今日任务吗？"
                  successMessage="今日任务重置成功"
                  errorMessage="今日任务重置失败"
                />
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => {
                    resetForm();
                    setShowForm(true);
                  }}
                >
                  添加任务
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>
        
        {/* 统计卡片 */}
        <Row gutter={[16, 16]} className="mb-4">
          <Col span={8}>
            <Card>
              <Statistic title="总任务" value={stats.total} />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic title="已完成" value={stats.completed} prefix={<Text type="success">✓</Text>} />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic title="未完成" value={stats.incomplete} prefix={<Text type="danger">✗</Text>} />
            </Card>
          </Col>
        </Row>
        
        {/* 搜索和过滤 */}
        <Card className="mb-4">
          <Row gutter={[16, 16]} align="middle">
            <Col flex={1}>
              <div className="search-container">
                <input
                  type="text"
                  placeholder="搜索任务..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
              </div>
            </Col>
            <Col>
              <Space>
                <Button
                  type={activeFilter === 'all' ? 'primary' : 'default'}
                  icon={<FilterOutlined />}
                  onClick={() => setActiveFilter('all')}
                >
                  全部
                </Button>
                <Button
                  type={activeFilter === 'completed' ? 'primary' : 'default'}
                  onClick={() => setActiveFilter('completed')}
                >
                  已完成
                </Button>
                <Button
                  type={activeFilter === 'incomplete' ? 'primary' : 'default'}
                  onClick={() => setActiveFilter('incomplete')}
                >
                  未完成
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>

        {/* 表单部分 */}
        {showForm && (
          <Card title={isEditing ? '编辑任务' : '添加任务'} className="mb-4">
            <ProForm
              onFinish={saveTask}
              initialValues={selectedTask}
            >
              <ProFormText
                name="title"
                label="任务标题"
                placeholder="请输入任务标题"
                rules={[{ required: true, message: '请输入任务标题' }]}
              />
              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <ProFormSelect
                    name="priority"
                    label="优先级"
                    placeholder="请选择优先级"
                    options={priorityOptions.map(p => ({
                      value: p.value,
                      label: `${p.label} - ${p.description}`,
                    }))}
                  />
                </Col>
                <Col span={12}>
                  <ProFormSelect
                    name="category"
                    label="分类"
                    placeholder="请选择分类"
                    options={categoryOptions.map(cat => ({
                      value: cat.value,
                      label: `${cat.icon} ${cat.label}`,
                    }))}
                  />
                </Col>
              </Row>
              <ProFormTextArea
                name="description"
                label="描述"
                placeholder="请输入任务描述"
                rows={4}
              />
              <div style={{ textAlign: 'right' }}>
                <Space>
                  <Button onClick={resetForm}>取消</Button>
                  <Button type="primary" htmlType="submit">
                    {isEditing ? '更新' : '保存'}
                  </Button>
                </Space>
              </div>
            </ProForm>
          </Card>
        )}

        {/* 任务列表 */}
        <Card title="任务列表">
          <ProTable
            columns={columns}
            dataSource={filteredTasks}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条任务`,
            }}
            loading={false}
            bordered
          />
        </Card>

        {/* 统计图表 */}
        <Card title="统计分析" className="mt-4">
          <Row gutter={[16, 16]}>
            <Col span={12}>
              <Title level={4}>按优先级分布</Title>
              <Divider style={{ margin: '8px 0' }} />
              {priorityOptions.map(priority => {
                let count = 0;
                if (priority.label === 'P1') {
                  count = stats.byPriority.P1;
                } else if (priority.label === 'P2') {
                  count = stats.byPriority.P2;
                } else if (priority.label === 'P3') {
                  count = stats.byPriority.P3;
                } else {
                  count = stats.byPriority.P4;
                }
                const percentage = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                return (
                  <div key={priority.label} style={{ marginBottom: 16 }}>
                    <Row justify="space-between" style={{ marginBottom: 4 }}>
                      <Text>{priority.icon} {priority.label}</Text>
                      <Text type="secondary">{count} ({percentage}%)</Text>
                    </Row>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <div
                        style={{
                          flex: 1,
                          height: 8,
                          backgroundColor: '#f0f0f0',
                          borderRadius: 4,
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${percentage}%`,
                            height: '100%',
                            backgroundColor: priority.color,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </Col>
            <Col span={12}>
              <Title level={4}>按分类分布</Title>
              <Divider style={{ margin: '8px 0' }} />
              {categoryOptions.map(category => {
                const count = stats.byCategory[category.value] || 0;
                const percentage = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                return (
                  <div key={category.value} style={{ marginBottom: 16 }}>
                    <Row justify="space-between" style={{ marginBottom: 4 }}>
                      <Text>{category.icon} {category.label}</Text>
                      <Text type="secondary">{count} ({percentage}%)</Text>
                    </Row>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <div
                        style={{
                          flex: 1,
                          height: 8,
                          backgroundColor: '#f0f0f0',
                          borderRadius: 4,
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${percentage}%`,
                            height: '100%',
                            backgroundColor: category.color,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </Col>
          </Row>
        </Card>

        {/* 导入模态框 */}
        <ImportModal
          isOpen={importModalOpen}
          onClose={() => setImportModalOpen(false)}
          format={selectedImportFormat}
          onImportComplete={handleImportComplete}
          onImport={handleImport}
          dataType="tasks"
        />

        {/* 导出模态框 */}
        <ExportModal
          isOpen={exportModalOpen}
          onClose={() => setExportModalOpen(false)}
          defaultFormat={selectedExportFormat}
          dataTypes={dataTypes}
          onExport={handleExport}
          dataStats={dataStats}
          dataTypeLabels={dataTypeLabels}
        />
      </div>
    </div>
  );
};

export default TodayTaskPage;