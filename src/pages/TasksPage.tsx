import React, { useState, useEffect } from 'react';
import TaskManagerUI from '../components/TaskManagerUI';
import PageAIAssistant from '../components/PageAIAssistant';
import { useTaskContext } from '../core/tasks/TaskContext';
import { LocalDataService } from '../services/localDataService';

const TasksPage: React.FC = () => {
  const { tasks, stats } = useTaskContext();
  const [pageData, setPageData] = useState<any>({});
  const [hierarchyStats, setHierarchyStats] = useState<any>({});

  // 准备页面数据供AI使用
  useEffect(() => {
    const dataForAI = {
      tasks: tasks.map(task => ({
        id: task.id,
        title: task.title,
        priority: task.priority,
        status: task.status,
        dueDate: task.dueDate,
        category: task.category,
        parentId: task.parentId,
        level: task.level,
        progress: task.progress,
        isExpanded: task.isExpanded
      })),
      stats: {
        total: stats?.total || 0,
        completed: stats?.completed || 0,
        pending: stats?.pending || 0,
        inProgress: stats?.inProgress || 0,
        completionRate: stats?.completionRate || 0,
        maxLevel: stats?.maxLevel || 0,
        tasksWithChildren: stats?.tasksWithChildren || 0,
        avgChildCount: stats?.avgChildCount || 0
      },
      hierarchyStats
    };
    setPageData(dataForAI);
  }, [tasks, stats, hierarchyStats]);

  // 获取层级统计信息
  useEffect(() => {
    const fetchHierarchyStats = async () => {
      try {
        const dataService = LocalDataService.getInstance();
        const statsResult = await dataService.getTaskStatsWithHierarchy();
        if (statsResult.success) {
          setHierarchyStats(statsResult.data);
        }
      } catch (error) {
        console.error('获取层级统计信息失败:', error);
      }
    };

    fetchHierarchyStats();
  }, [tasks]);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>任务管理</h1>
        <p>管理您的日常任务，提高工作效率</p>
      </div>
      <div className="page-divider"></div>
      <div className="page-content">
        <TaskManagerUI />
      </div>
      <PageAIAssistant 
        pageType="tasks" 
        pageData={pageData}
        userContext={{
          goals: ['提高工作效率', '完成重要任务'],
          recentActivities: ['查看任务列表', '更新任务状态']
        }}
      />
    </div>
  );
};

export default TasksPage;