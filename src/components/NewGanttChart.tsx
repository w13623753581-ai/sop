import React from 'react';
import { Task } from '../core/unified/UnifiedDataModel';
import { format, parseISO, addDays } from 'date-fns';

interface GanttChartProps {
  tasks: Task[];
  onTaskClick?: (task: Task) => void;
}

const NewGanttChart: React.FC<GanttChartProps> = ({ tasks, onTaskClick }) => {
  // 确保任务有 startDate 和 endDate，否则使用 dueDate
  const ensureTaskDates = (task: Task): Task => {
    if (task.startDate && task.endDate) {
      return task;
    }
    
    const dueDate = task.dueDate ? parseISO(task.dueDate) : new Date();
    const startDate = task.startDate ? parseISO(task.startDate) : addDays(dueDate, -7);
    
    return {
      ...task,
      startDate: startDate.toISOString(),
      endDate: dueDate.toISOString()
    };
  };

  // 获取任务的颜色
  const getTaskColor = (task: Task): string => {
    switch (task.status) {
      case 'completed':
        return '#10b981'; // 绿色
      case 'in_progress':
        return '#3b82f6'; // 蓝色
      case 'pending':
        return '#f59e0b'; // 黄色
      case 'cancelled':
        return '#ef4444'; // 红色
      default:
        return '#6b7280'; // 灰色
    }
  };

  // 自定义工具提示
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const task = data.task;
      
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
          <h4 className="font-semibold text-gray-800">{task.title}</h4>
          <div className="text-sm text-gray-600 mt-1">
            <div>状态: {task.status}</div>
            <div>优先级: {task.priority}</div>
            <div>进度: {task.progress}%</div>
            <div>
              时间: {task.startDate ? format(parseISO(task.startDate), 'yyyy-MM-dd') : '无'} - 
              {task.endDate ? format(parseISO(task.endDate), 'yyyy-MM-dd') : '无'}
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  // 渲染简单的甘特图表格
  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">任务甘特图</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                任务
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                状态
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                优先级
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                进度
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                开始时间
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                结束时间
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {tasks.map((task) => {
              const taskWithDates = ensureTaskDates(task);
              return (
                <tr 
                  key={task.id} 
                  onClick={() => onTaskClick && onTaskClick(task)}
                  className="cursor-pointer hover:bg-gray-50"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {' '.repeat((task.level || 0) * 4)}{task.title}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getTaskColor(task).replace('#', '#').replace('10b981', 'bg-green-100 text-green-800').replace('3b82f6', 'bg-blue-100 text-blue-800').replace('f59e0b', 'bg-yellow-100 text-yellow-800').replace('ef4444', 'bg-red-100 text-red-800').replace('6b7280', 'bg-gray-100 text-gray-800')}`}>
                      {task.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-500">{task.priority}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-24 h-2 bg-gray-200 rounded-full mr-2">
                        <div 
                          className={`h-2 rounded-full ${getTaskColor(task)}`} 
                          style={{ width: `${task.progress || 0}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-500">{task.progress || 0}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-500">
                      {taskWithDates.startDate ? format(parseISO(taskWithDates.startDate), 'yyyy-MM-dd') : '无'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-500">
                      {taskWithDates.endDate ? format(parseISO(taskWithDates.endDate), 'yyyy-MM-dd') : '无'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default NewGanttChart;
