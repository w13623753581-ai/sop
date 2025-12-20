import React, { useState } from 'react';
import { Timeline, TimelineItem } from '@melfore/konva-timeline';

const TestKonvaTimeline: React.FC = () => {
  // 模拟人生事件数据
  const [items, setItems] = useState<TimelineItem[]>([
    {
      id: '1',
      startDate: new Date('2020-01-01').getTime(),
      endDate: new Date('2020-06-30').getTime(),
      title: '学习React',
      category: 'education',
      color: '#3b82f6',
      description: '完成React基础课程',
    },
    {
      id: '2',
      startDate: new Date('2020-07-01').getTime(),
      endDate: new Date('2020-12-31').getTime(),
      title: '找到第一份工作',
      category: 'career',
      color: '#10b981',
      description: '加入一家科技公司',
    },
    {
      id: '3',
      startDate: new Date('2021-01-01').getTime(),
      endDate: new Date('2021-03-31').getTime(),
      title: '学习TypeScript',
      category: 'education',
      color: '#3b82f6',
      description: '掌握TypeScript高级特性',
    },
    {
      id: '4',
      startDate: new Date('2021-04-01').getTime(),
      endDate: new Date('2021-12-31').getTime(),
      title: '晋升为前端工程师',
      category: 'career',
      color: '#10b981',
      description: '在工作中表现出色，获得晋升',
    },
    {
      id: '5',
      startDate: new Date('2022-01-01').getTime(),
      endDate: new Date('2022-06-30').getTime(),
      title: '学习Node.js',
      category: 'education',
      color: '#3b82f6',
      description: '学习后端开发技术',
    },
  ]);

  // 处理项目点击
  const handleItemClick = (item: TimelineItem) => {
    console.log('点击了项目:', item);
  };

  // 处理项目拖拽
  const handleItemDragEnd = (item: TimelineItem) => {
    console.log('项目拖拽结束:', item);
    // 更新项目数据
    setItems(prev => prev.map(i => 
      i.id === item.id ? item : i
    ));
  };

  return (
    <div className="test-konva-timeline" style={{ width: '100%', height: '600px' }}>
      <h2>Konva Timeline 测试组件</h2>
      <div style={{ height: '500px', border: '1px solid #ccc', borderRadius: '8px' }}>
        <Timeline
          items={items}
          onItemClick={handleItemClick}
          onItemDragEnd={handleItemDragEnd}
          initialStartDate={new Date('2019-12-01').getTime()}
          initialEndDate={new Date('2023-01-01').getTime()}
          // 配置选项
          config={{
            itemHeight: 40,
            rowHeight: 60,
            headerHeight: 60,
            showZoomControls: true,
            showTimeAxis: true,
            showGrid: true,
          }}
        />
      </div>
      <div style={{ marginTop: '20px' }}>
        <h3>测试说明：</h3>
        <ul>
          <li>点击项目查看详情</li>
          <li>拖拽项目调整时间范围</li>
          <li>使用缩放控件调整视图</li>
          <li>滚动鼠标滚轮缩放时间轴</li>
        </ul>
      </div>
    </div>
  );
};

export default TestKonvaTimeline;
