import React, { useState } from 'react';
import { useTaskStore } from '@/store/taskStore';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

import { CalendarTask } from '@/features/calendar/types';

interface CalendarTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: Date;
  task?: CalendarTask;
}

export const CalendarTaskModal: React.FC<CalendarTaskModalProps> = ({
  isOpen,
  onClose,
  selectedDate,
  task
}) => {
  const { createTask, updateTask } = useTaskStore();
  
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [dueDate, setDueDate] = useState(task?.dueDate ? format(new Date(task.dueDate), 'yyyy-MM-dd') : format(selectedDate, 'yyyy-MM-dd'));
  const [dueTime, setDueTime] = useState(task?.dueDate && new Date(task.dueDate).getHours() > 0 ? format(new Date(task.dueDate), 'HH:mm') : '');
  const [priority, setPriority] = useState<'urgent' | 'high' | 'medium' | 'low'>(task?.priority || 'medium');
  const [category, setCategory] = useState(task?.category || 'work');
  const [reminderMinutes, setReminderMinutes] = useState(task?.reminderMinutes || 15);
  const [completed, setCompleted] = useState(task?.completed || false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const dueDateTime = dueTime ? new Date(`${dueDate}T${dueTime}`) : new Date(dueDate);
    
    const taskData = {
      title,
      description,
      dueDate: dueDateTime.toISOString(),
      priority,
      category,
      completed,
      updatedAt: new Date().toISOString(),
      reminders: reminderMinutes > 0 ? [{
        id: Date.now().toString(),
        minutes: reminderMinutes,
        enabled: true
      }] : []
    };

    if (task) {
      updateTask(task.id, taskData);
    } else {
      createTask({
        ...taskData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString()
      });
    }
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{task ? '编辑任务' : '创建任务'}</h3>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>标题 *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="输入任务标题"
            />
          </div>

          <div className="form-group">
            <label>描述</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="输入任务描述"
              rows={3}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>截止日期</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>截止时间（可选）</label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  checked={completed}
                  onChange={(e) => setCompleted(e.target.checked)}
                />
                已完成
              </label>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>优先级</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
              >
                <option value="urgent">紧急</option>
                <option value="high">高</option>
                <option value="medium">中</option>
                <option value="low">低</option>
              </select>
            </div>
            <div className="form-group">
              <label>分类</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="work">工作</option>
                <option value="personal">个人</option>
                <option value="health">健康</option>
                <option value="education">教育</option>
                <option value="other">其他</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>提醒时间</label>
            <select
              value={reminderMinutes}
              onChange={(e) => setReminderMinutes(Number(e.target.value))}
            >
              <option value={0}>不提醒</option>
              <option value={5}>5分钟前</option>
              <option value={15}>15分钟前</option>
              <option value={30}>30分钟前</option>
              <option value={60}>1小时前</option>
              <option value={1440}>1天前</option>
            </select>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              取消
            </button>
            <button type="submit" className="btn-primary">
              创建
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};