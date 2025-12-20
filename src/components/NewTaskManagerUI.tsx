import React, { useState, useEffect } from 'react';
import { ProTable, ProForm, ProFormText, ProFormSelect, ProFormDatePicker, ProFormDigit, ProFormSwitch, ProFormTextArea, ProFormTreeSelect } from '@ant-design/pro-components';
import { Button, Space, Card, Row, Col, Statistic, Tag, Divider } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ExportOutlined, ImportOutlined, DownOutlined, UpOutlined, CalendarOutlined, BarChartOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { useTaskStore } from '../store/taskStore';
import { Task } from '../core/unified/UnifiedDataModel';
import GanttChart from './NewGanttChart';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { RangePicker } from 'antd/es/date-picker';

// 创建可拖拽的任务项组件
const SortableItem: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    cursor: 'grab',
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {children}
    </div>
  );
};

const NewTaskManagerUI: React.FC = () => {
  // 使用zustand状态管理
  const {
    tasks,
    filteredTasks,
    selectedTask,
    isCreating,
    isEditing,
    filter,
    sortBy,
    sortOrder,
    viewMode,
    stats,
    formData,
    setSelectedTask,
    setIsCreating,
    setIsEditing,
    setFilter,
    setSortBy,
    setSortOrder,
    setViewMode,
    setFormData,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
    addSubtask,
    updateSubtask,
    deleteSubtask,
    exportTasks,
    importTasks,
    resetFilters,
    applyFilters,
    sortTasks,
    toggleNodeExpansion,
    addChildNode,
    getChildTasks,
    buildTreeStructure
  } = useTaskStore();

  // 本地状态
  const [showGanttChart, setShowGanttChart] = useState(false);
  const [selectedGanttTaskId, setSelectedGanttTaskId] = useState<string | null>(null);
  const [showAllTasksGantt, setShowAllTasksGantt] = useState(true);
  const [importFile, setImportFile] = useState<File | null>(null);

  // DnD Kit传感器配置
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // 初始化过滤后的任务
  useEffect(() => {
    applyFilters();
  }, [tasks, filter, sortBy, sortOrder]);

  // 处理拖拽结束事件
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = filteredTasks.findIndex((task) => task.id === active.id);
      const newIndex = filteredTasks.findIndex((task) => task.id === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        // 更新任务顺序
        const newTasks = arrayMove([...tasks], oldIndex, newIndex);
        // 这里可以添加更新任务顺序的逻辑，例如更新数据库中的排序字段
        console.log('Task order changed:', newTasks);
      }
    }
  };

  // 状态选项
  const statusOptions = [
    { value: 'pending', label: '待处理' },
    { value: 'in_progress', label: '进行中' },
    { value: 'completed', label: '已完成' },
    { value: 'cancelled', label: '已取消' }
  ];

  // 优先级选项
  const priorityOptions = [
    { value: 'low', label: '低' },
    { value: 'medium', label: '中' },
    { value: 'high', label: '高' },
    { value: 'urgent', label: '紧急' }
  ];

  // 分类选项
  const categoryOptions = [
    { value: '工作', label: '工作' },
    { value: '学习', label: '学习' },
    { value: '个人', label: '个人' },
    { value: '健康', label: '健康' },
    { value: '其他', label: '其他' }
  ];

  // 构建树形结构数据
  const treeData = React.useMemo(() => {
    return buildTreeStructure ? buildTreeStructure() : [];
  }, [tasks, buildTreeStructure]);

  // 获取所有需要显示在甘特图中的任务（包括顶级任务和其子任务）
  const getGanttChartTasks = (parentTask: Task): Task[] => {
    if (!parentTask) return [];
    
    if (parentTask.id === 'virtual-top') {
      // 如果是虚拟顶级任务，返回所有任务
      return tasks;
    }
    
    const childTasks = tasks.filter(task => task.parentId === parentTask.id);
    return [parentTask, ...childTasks.flatMap(getGanttChartTasks)];
  };

  // 表单重置函数
  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      priority: 'medium',
      status: 'pending',
      category: 'general',
      dueDate: null,
      estimatedTime: 30,
      tags: [],
      parentId: null,
      isExpanded: true,
      level: 0,
      progress: 0
    });
  };

  // 处理任务提交
  const handleSubmit = (values: any) => {
    if (isCreating) {
      createTask(values);
    } else if (isEditing && selectedTask) {
      updateTask(selectedTask.id, values);
    }
    
    resetForm();
    setIsCreating(false);
    setIsEditing(false);
  };

  // 处理任务删除
  const handleDeleteClick = (id: string) => {
    deleteTask(id);
  };

  // 处理导入文件
  const handleImportChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImportFile(file);
      importTasks(e);
    }
  };

  // 渲染任务状态标签
  const renderStatusTag = (status: string) => {
    switch (status) {
      case 'pending':
        return <Tag color="default">待处理</Tag>;
      case 'in_progress':
        return <Tag color="processing">进行中</Tag>;
      case 'completed':
        return <Tag color="success">已完成</Tag>;
      case 'cancelled':
        return <Tag color="error">已取消</Tag>;
      default:
        return <Tag>{status}</Tag>;
    }
  };

  // 渲染优先级标签
  const renderPriorityTag = (priority: string) => {
    switch (priority) {
      case 'low':
        return <Tag color="default">低</Tag>;
      case 'medium':
        return <Tag color="warning">中</Tag>;
      case 'high':
        return <Tag color="processing">高</Tag>;
      case 'urgent':
        return <Tag color="error">紧急</Tag>;
      default:
        return <Tag>{priority}</Tag>;
    }
  };

  return (
    <div style={{ padding: 20 }}>
      {/* 标题和操作栏 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1>任务管理</h1>
        <Space>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setIsCreating(true);
              resetForm();
            }}
          >
            新建任务
          </Button>
          <Button
            icon={<ExportOutlined />}
            onClick={exportTasks}
          >
            导出
          </Button>
          <label>
            <Button
              icon={<ImportOutlined />}
            >
              导入
            </Button>
            <input
              type="file"
              accept=".json"
              onChange={handleImportChange}
              style={{ display: 'none' }}
            />
          </label>
          <Space>
            <Button
              type={viewMode === 'list' ? 'primary' : 'default'}
  
              icon={<UnorderedListOutlined />}
            onClick={() => setViewMode('list')}
            >
              列表
            </Button>
            <Button
              type={viewMode === 'board' ? 'primary' : 'default'}
              icon={<BarChartOutlined />}
              onClick={() => setViewMode('board')}
            >
              看板
            </Button>
            <Button
              type={viewMode === 'calendar' ? 'primary' : 'default'}
              icon={<CalendarOutlined />}
              onClick={() => setViewMode('calendar')}
            >
              日历
            </Button>
          </Space>
        </Space>
      </div>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col span={6}>
          <Card>
            <Statistic title="总任务" value={stats.total} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="已完成" value={stats.completed} suffix={`/${stats.total}`} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="进行中" value={stats.inProgress} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="已逾期" value={stats.overdue} />
          </Card>
        </Col>
      </Row>

      {/* 甘特图控制区域 */}
      <Card style={{ marginBottom: 20 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col>
            <Button
              onClick={() => setShowGanttChart(!showGanttChart)}
            >
              {showGanttChart ? '隐藏甘特图' : '显示甘特图'}
            </Button>
          </Col>
          {showGanttChart && (
            <>
              <Col>
                <Space>
                  <Button
                    type={showAllTasksGantt ? 'primary' : 'default'}
                    onClick={() => setShowAllTasksGantt(true)}
                  >
                    总甘特图
                  </Button>
                  <Button
                    type={!showAllTasksGantt ? 'primary' : 'default'}
                    onClick={() => setShowAllTasksGantt(false)}
                  >
                    单个任务
                  </Button>
                </Space>
              </Col>
              {!showAllTasksGantt && (
                <Col flex={1}>
                  <select
                    value={selectedGanttTaskId || ''}
                    onChange={(e) => setSelectedGanttTaskId(e.target.value || null)}
                    style={{
                      padding: '4px 8px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      width: '100%',
                      maxWidth: 200
                    }}
                  >
                    <option value="">选择任务</option>
                    {/* 只显示顶级任务 */}
                    {tasks.filter(task => !task.parentId).map(task => (
                      <option key={task.id} value={task.id}>
                        {task.title}
                      </option>
                    ))}
                  </select>
                </Col>
              )}
            </>
          )}
        </Row>
      </Card>

      {/* 甘特图 */}
      {showGanttChart && tasks.length > 0 && (
        <Card style={{ marginBottom: 20 }}>
          {showAllTasksGantt && (
            <div>
              <h3>所有任务甘特图</h3>
              <GanttChart 
                tasks={tasks} 
                onTaskClick={(task) => {
                  setSelectedTask(task);
                  setFormData(task);
                  setIsEditing(true);
                }}
              />
            </div>
          )}
          {!showAllTasksGantt && selectedGanttTaskId && (
            <div>
              <h3>任务甘特图: {tasks.find(task => task.id === selectedGanttTaskId)?.title}</h3>
              <GanttChart 
                tasks={getGanttChartTasks(tasks.find(task => task.id === selectedGanttTaskId) as Task)} 
                onTaskClick={(task) => {
                  setSelectedTask(task);
                  setFormData(task);
                  setIsEditing(true);
                }}
              />
            </div>
          )}
          {!showAllTasksGantt && !selectedGanttTaskId && (
            <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
              请选择一个任务查看甘特图
            </div>
          )}
        </Card>
      )}

      {/* 任务列表 - 集成拖拽功能 */}
      <Card>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={filteredTasks.filter(task => !task.parentId).map(task => task.id)}
            strategy={verticalListSortingStrategy}
          >
            <ProTable
              columns={[
                {
                  title: '拖拽',
                  dataIndex: 'drag',
                  key: 'drag',
                  width: 50,
                  render: () => (
                    <span style={{ cursor: 'grab', color: '#999' }}>☰</span>
                  ),
                },
                {
                  title: '任务标题',
                  dataIndex: 'title',
                  key: 'title',
                  render: (text: string, record: Task) => (
                    <div style={{ paddingLeft: `${record.level * 20}px` }}>
                      {getChildTasks(record.id).length > 0 && (
                        <a
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleNodeExpansion(record.id);
                          }}
                          style={{ marginRight: 8, cursor: 'pointer' }}
                        >
                          {record.isExpanded ? <DownOutlined /> : <UpOutlined />}
                        </a>
                      )}
                      {text}
                    </div>
                  ),
                  sorter: true,
                },
                {
                  title: '状态',
                  dataIndex: 'status',
                  key: 'status',
                  render: (status: string) => renderStatusTag(status),
                  filters: statusOptions,
                  onFilter: (value: string, record: Task) => record.status === value,
                  sorter: true,
                },
                {
                  title: '优先级',
                  dataIndex: 'priority',
                  key: 'priority',
                  render: (priority: string) => renderPriorityTag(priority),
                  filters: priorityOptions,
                  onFilter: (value: string, record: Task) => record.priority === value,
                  sorter: true,
                },
                {
                  title: '分类',
                  dataIndex: 'category',
                  key: 'category',
                  filters: categoryOptions,
                  onFilter: (value: string, record: Task) => record.category === value,
                  sorter: true,
                },
                {
                  title: '截止日期',
                  dataIndex: 'dueDate',
                  key: 'dueDate',
                  render: (date: string | null) => date ? new Date(date).toLocaleDateString() : '-',
                  sorter: true,
                },
                {
                  title: '预计时间(分钟)',
                  dataIndex: 'estimatedTime',
                  key: 'estimatedTime',
                  sorter: true,
                },
                {
                  title: '进度',
                  dataIndex: 'progress',
                  key: 'progress',
                  render: (progress: number) => (
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <div style={{ width: 80, height: 8, backgroundColor: '#f0f0f0', borderRadius: 4, marginRight: 8 }}>
                        <div 
                          style={{
                            width: `${progress}%`,
                            height: '100%',
                            backgroundColor: '#1890ff',
                            borderRadius: 4
                          }}
                        ></div>
                      </div>
                      <span>{progress}%</span>
                    </div>
                  ),
                  sorter: true,
                },
                {
                  title: '标签',
                  dataIndex: 'tags',
                  key: 'tags',
                  render: (tags: string[]) => (
                    <Space>
                      {tags.map(tag => (
                        <Tag key={tag}>{tag}</Tag>
                      ))}
                    </Space>
                  ),
                },
                {
                  title: '操作',
                  key: 'action',
                  render: (text: string, record: Task) => (
                    <Space>
                      <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => {
                          setSelectedTask(record);
                          setFormData(record);
                          setIsEditing(true);
                        }}
                      >
                        编辑
                      </Button>
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleDeleteClick(record.id)}
                      >
                        删除
                      </Button>
                      <Button
                        type="text"
                        onClick={() => toggleTaskStatus(record.id)}
                      >
                        {record.status === 'completed' ? '标记为未完成' : '标记为已完成'}
                      </Button>
                    </Space>
                  ),
                },
              ]}
              dataSource={filteredTasks.filter(task => !task.parentId)} // 只显示顶级任务
              rowKey="id"
              expandable={{
                expandedRowRender: (record) => {
                  const children = filteredTasks.filter(task => task.parentId === record.id);
                  return (
                    <ProTable
                      columns={[
                        {
                          title: '子任务',
                          dataIndex: 'title',
                          key: 'title',
                        },
                        {
                          title: '状态',
                          dataIndex: 'status',
                          key: 'status',
                          render: (status: string) => renderStatusTag(status),
                        },
                        {
                          title: '优先级',
                          dataIndex: 'priority',
                          key: 'priority',
                          render: (priority: string) => renderPriorityTag(priority),
                        },
                        {
                          title: '截止日期',
                          dataIndex: 'dueDate',
                          key: 'dueDate',
                          render: (date: string | null) => date ? new Date(date).toLocaleDateString() : '-',
                        },
                        {
                          title: '进度',
                          dataIndex: 'progress',
                          key: 'progress',
                          render: (progress: number) => (
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                              <div style={{ width: 60, height: 6, backgroundColor: '#f0f0f0', borderRadius: 3, marginRight: 6 }}>
                                <div 
                                  style={{
                                    width: `${progress}%`,
                                    height: '100%',
                                    backgroundColor: '#1890ff',
                                    borderRadius: 3
                                  }}
                                ></div>
                              </div>
                              <span style={{ fontSize: 12 }}>{progress}%</span>
                            </div>
                          ),
                        },
                        {
                          title: '操作',
                          key: 'action',
                          render: (text: string, subRecord: Task) => (
                            <Space>
                              <Button
                                type="text"
                                size="small"
                                icon={<EditOutlined />}
                                onClick={() => {
                                  setSelectedTask(subRecord);
                                  setFormData(subRecord);
                                  setIsEditing(true);
                                }}
                              >
                                编辑
                              </Button>
                              <Button
                                type="text"
                                danger
                                size="small"
                                icon={<DeleteOutlined />}
                                onClick={() => deleteSubtask(record.id, subRecord.id)}
                              >
                                删除
                              </Button>
                            </Space>
                          ),
                        },
                      ]}
                      dataSource={children}
                      rowKey="id"
                      pagination={false}
                    />
                  );
                },
                rowExpandable: (record) => getChildTasks(record.id).length > 0 && filteredTasks.some(task => task.parentId === record.id),
              }}
              pagination={{
                pageSize: 10,
              }}
              toolBarRender={() => [
                <Button
                  key="add"
                  type="primary"
                  onClick={() => {
                    setIsCreating(true);
                    resetForm();
                  }}
                >
                  <PlusOutlined /> 新建任务
                </Button>,
                <Button
                  key="reset"
                  onClick={resetFilters}
                >
                  重置过滤
                </Button>,
              ]}
              onRow={(record) => ({
                onClick: () => {
                  setSelectedTask(record);
                },
              })}
              // 自定义行渲染，添加拖拽功能
              rowRender={(record, recordIndex, dom) => (
                <SortableItem id={record.id}>
                  {dom}
                </SortableItem>
              )}
            />
          </SortableContext>
        </DndContext>
      </Card>

      {/* 创建/编辑任务表单 */}
      {(isCreating || isEditing) && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
        }}>
          <div style={{
            maxWidth: 600,
            width: '100%',
            maxHeight: '80vh',
            backgroundColor: 'white',
            borderRadius: 8,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            padding: 24,
            margin: 20,
            overflowY: 'auto',
          }}>
            <h3 style={{ marginBottom: 20, fontSize: 18, fontWeight: 600 }}>
              {isCreating ? '创建新任务' : '编辑任务'}
            </h3>
            <ProForm
              initialValues={formData}
              onFinish={handleSubmit}
            >
              <ProFormText
                name="title"
                label="标题"
                required
                placeholder="请输入任务标题"
              />
              <ProFormTextArea
                name="description"
                label="描述"
                placeholder="请输入任务描述"
                rows={4}
              />
              <ProFormSelect
                name="priority"
                label="优先级"
                options={priorityOptions}
                placeholder="请选择优先级"
              />
              <ProFormSelect
                name="status"
                label="状态"
                options={statusOptions}
                placeholder="请选择状态"
              />
              <ProFormSelect
                name="category"
                label="分类"
                options={categoryOptions}
                placeholder="请选择分类"
              />
              <ProFormDatePicker
                name="dueDate"
                label="截止日期"
                placeholder="请选择截止日期"
                style={{ width: '100%' }}
              />
              <ProFormDigit
                name="estimatedTime"
                label="预计时间（分钟）"
                placeholder="请输入预计时间"
                min={0}
              />
              <ProFormText
                name="tags"
                label="标签"
                placeholder="请输入标签，用逗号分隔"
                fieldProps={{
                  getValueFromEvent: (e) => e.target.value.split(',').map((tag: string) => tag.trim()).filter(Boolean),
                  getValueProps: (value: string[]) => ({ value: value.join(', ') }),
                }}
              />
              <ProFormTreeSelect
                name="parentId"
                label="父任务"
                treeData={buildTreeStructure().map(task => ({
                  title: task.title,
                  value: task.id,
                  children: task.subtasks.map(subtask => ({
                    title: subtask.title,
                    value: subtask.id,
                  })),
                }))}
                placeholder="请选择父任务"
                fieldProps={{
                  allowClear: true,
                  getPopupContainer: (trigger) => trigger.parentElement!,
                }}
              />
              <ProFormDigit
                name="progress"
                label="进度"
                placeholder="请输入进度"
                min={0}
                max={100}
                addonAfter="%"
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
                <Space>
                  <Button
                    onClick={() => {
                      setIsCreating(false);
                      setIsEditing(false);
                    }}
                  >
                    取消
                  </Button>
                  <Button type="primary" htmlType="submit">
                    {isCreating ? '创建' : '更新'}
                  </Button>
                </Space>
              </div>
            </ProForm>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewTaskManagerUI;
