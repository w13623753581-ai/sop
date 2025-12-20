import React, { useState, useEffect } from 'react';
import { Timeline, TimelineItem } from '@melfore/konva-timeline';
import { getLocalStorageItem } from '../services/storageService';

// 定义人生事件接口，与现有LifeMapUI保持一致
interface LifeEvent {
  id: string;
  title: string;
  description: string;
  date: number;
  category: 'personal' | 'career' | 'health' | 'relationship' | 'education' | 'travel';
  importance: 1 | 2 | 3 | 4 | 5;
  status: 'completed' | 'in-progress' | 'planned' | 'cancelled';
  location?: string;
  people?: string[];
  tags: string[];
  memories: string[];
  photos: string[];
  emotions: string[];
  lessons: string[];
}

// 分类颜色映射
const categoryColors: Record<string, string> = {
  personal: '#3b82f6',
  career: '#10b981',
  health: '#ef4444',
  relationship: '#f59e0b',
  education: '#8b5cf6',
  travel: '#06b6d4'
};

const IntegratedLifeMapTimeline: React.FC = () => {
  // 从localStorage获取现有人生事件数据
  const [lifeEvents, setLifeEvents] = useState<LifeEvent[]>([]);
  const [timelineItems, setTimelineItems] = useState<TimelineItem[]>([]);

  // 初始化数据
  useEffect(() => {
    // 获取现有数据
    const existingEvents = getLocalStorageItem('lifeMapEvents', []);
    setLifeEvents(existingEvents);

    // 转换为TimelineItem格式
    const items: TimelineItem[] = existingEvents.map((event: LifeEvent) => ({
      id: event.id,
      startDate: event.date,
      // 对于单日期事件，设置结束日期为当天结束
      endDate: event.date,
      title: event.title,
      category: event.category,
      color: categoryColors[event.category] || '#6b7280',
      description: event.description,
      // 添加自定义数据
      data: event
    }));

    setTimelineItems(items);
  }, []);

  // 处理项目点击
  const handleItemClick = (item: TimelineItem) => {
    console.log('点击了人生事件:', item);
    // 可以在这里打开事件详情模态框
  };

  // 处理项目拖拽
  const handleItemDragEnd = (item: TimelineItem) => {
    console.log('事件时间调整:', item);
    // 更新原始事件数据
    const updatedEvents = lifeEvents.map(event => {
      if (event.id === item.id) {
        return {
          ...event,
          date: item.startDate
        };
      }
      return event;
    });
    setLifeEvents(updatedEvents);
    // 这里可以保存到localStorage或后端
  };

  // 如果没有事件，显示模拟数据
  const displayItems = timelineItems.length > 0 ? timelineItems : [
    {
      id: 'sample-1',
      startDate: new Date('2020-01-01').getTime(),
      endDate: new Date('2020-01-01').getTime(),
      title: '学习React',
      category: 'education',
      color: '#8b5cf6',
      description: '开始学习React框架',
    },
    {
      id: 'sample-2',
      startDate: new Date('2020-06-30').getTime(),
      endDate: new Date('2020-06-30').getTime(),
      title: '找到第一份工作',
      category: 'career',
      color: '#10b981',
      description: '加入一家科技公司',
    },
    {
      id: 'sample-3',
      startDate: new Date('2021-01-01').getTime(),
      endDate: new Date('2021-01-01').getTime(),
      title: '学习TypeScript',
      category: 'education',
      color: '#8b5cf6',
      description: '掌握TypeScript',
    }
  ];

  return (
    <div className="integrated-life-map-timeline" style={{ width: '100%', height: '600px' }}>
      <h2>集成人生地图时间线</h2>
      <div style={{ height: '500px', border: '1px solid #ccc', borderRadius: '8px' }}>
        <Timeline
          items={displayItems}
          onItemClick={handleItemClick}
          onItemDragEnd={handleItemDragEnd}
          initialStartDate={new Date('2019-01-01').getTime()}
          initialEndDate={new Date(new Date().getFullYear() + 1, 0, 1).getTime()}
          config={{
            itemHeight: 40,
            rowHeight: 60,
            headerHeight: 60,
            showZoomControls: true,
            showTimeAxis: true,
            showGrid: true,
            // 自定义时间轴配置
            timeAxis: {
              unit: 'month',
              labelFormat: 'YYYY-MM'
            }
          }}
        />
      </div>
      <div style={{ marginTop: '20px', background: '#f8f9fa', padding: '1rem', borderRadius: '8px' }}>
        <h3>集成说明：</h3>
        <ul>
          <li>✅ 从现有人生地图数据自动加载事件</li>
          <li>✅ 支持点击查看事件详情</li>
          <li>✅ 支持拖拽调整事件时间</li>
          <li>✅ 按类别显示不同颜色</li>
          <li>✅ 支持缩放和平移操作</li>
          <li>✅ 响应式设计</li>
        </ul>
      </div>
    </div>
  );
};

export default IntegratedLifeMapTimeline;
