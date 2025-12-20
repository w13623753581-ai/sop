import React, { useRef } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import multiMonthPlugin from '@fullcalendar/multimonth';
import rrulePlugin from '@fullcalendar/rrule';
import googleCalendarPlugin from '@fullcalendar/google-calendar';
import iCalendarPlugin from '@fullcalendar/icalendar';
import { CalendarEvent, CalendarTask } from '../features/calendar/types';
import './FullCalendarWrapper.css';

interface FullCalendarWrapperProps {
  events: CalendarEvent[];
  tasks: CalendarTask[];
  view: 'month' | 'week' | 'day' | 'list' | 'multimonth';
  selectedDate: Date;
  onDateClick: (date: Date) => void;
  onEventClick: (event: CalendarEvent) => void;
  onTaskClick: (task: CalendarTask) => void;
  onViewChange: (view: 'month' | 'week' | 'day' | 'list' | 'multimonth') => void;
  showTasks: boolean;
  showEvents: boolean;
  searchTerm?: string;
}

const FullCalendarWrapper: React.FC<FullCalendarWrapperProps> = ({
  events,
  tasks,
  view,
  selectedDate,
  onDateClick,
  onEventClick,
  onTaskClick,
  onViewChange,
  showTasks,
  showEvents,
  searchTerm = ''
}) => {
  // 视图类型映射，将内部视图类型转换为FullCalendar支持的视图类型
  const mapViewType = (viewType: string): string => {
    const viewMap: Record<string, string> = {
      'month': 'dayGridMonth',
      'week': 'timeGridWeek',
      'day': 'timeGridDay',
      'list': 'listWeek',
      'multimonth': 'multiMonthYear'
    };
    return viewMap[viewType] || 'dayGridMonth';
  };

  // FullCalendar实例引用，用于管理组件生命周期
  const calendarRef = useRef<any>(null);

  // 转换现有事件数据为FullCalendar格式
  const fullCalendarEvents = React.useMemo(() => {
    const convertedEvents: any[] = [];
    const searchLower = searchTerm.toLowerCase();

    // 转换日历事件
    if (showEvents) {
      events.forEach(event => {
        // 搜索过滤
        const matchesSearch = !searchTerm || 
          event.title.toLowerCase().includes(searchLower) ||
          (event.description && event.description.toLowerCase().includes(searchLower)) ||
          (event.category && event.category.toLowerCase().includes(searchLower));
        
        if (matchesSearch) {
          convertedEvents.push({
            id: event.id,
            title: event.title,
            start: event.startDate,
            end: event.endDate,
            allDay: event.allDay,
            backgroundColor: event.color,
            borderColor: event.color,
            extendedProps: {
              type: 'event',
              ...event
            }
          });
        }
      });
    }

    // 转换任务为FullCalendar事件
    if (showTasks) {
      tasks.forEach(task => {
        if (task.dueDate) {
          // 搜索过滤
          const matchesSearch = !searchTerm || 
            task.title.toLowerCase().includes(searchLower) ||
            (task.description && task.description.toLowerCase().includes(searchLower)) ||
            (task.category && task.category.toLowerCase().includes(searchLower));
          
          if (matchesSearch) {
            convertedEvents.push({
              id: `task-${task.id}`,
              title: task.title,
              start: task.dueDate,
              end: task.dueDate,
              allDay: task.allDay || !task.startTime,
              backgroundColor: task.color,
              borderColor: task.color,
              textColor: '#000',
              className: `task-event priority-${task.priority}`,
              extendedProps: {
                type: 'task',
                ...task
              }
            });
          }
        }
      });
    }

    return convertedEvents;
  }, [events, tasks, showEvents, showTasks, searchTerm]);

  // 处理视图切换
  const handleViewSkeletonRender = (info: any) => {
    // 将FullCalendar视图类型转换为内部视图类型
    const viewTypeMap: Record<string, 'month' | 'week' | 'day' | 'list' | 'multimonth'> = {
      'dayGridMonth': 'month',
      'timeGridWeek': 'week',
      'timeGridDay': 'day',
      'listWeek': 'list',
      'listMonth': 'list',
      'listDay': 'list',
      'multiMonthYear': 'multimonth',
      'multiMonth': 'multimonth'
    };
    const newView = viewTypeMap[info.view.type] || 'month';
    if (newView !== view) {
      onViewChange(newView);
    }
  };

  // 处理日期点击
  const handleDateClick = (info: any) => {
    onDateClick(info.date);
  };

  // 处理事件点击
  const handleEventClick = (info: any) => {
    if (info.event.extendedProps.type === 'event') {
      onEventClick(info.event.extendedProps);
    } else if (info.event.extendedProps.type === 'task') {
      onTaskClick(info.event.extendedProps);
    }
  };

  // 处理selectedDate变化
  React.useEffect(() => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      if (calendarApi) {
        calendarApi.gotoDate(selectedDate);
      }
    }
  }, [selectedDate]);

  // 处理view变化
  React.useEffect(() => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      if (calendarApi) {
        calendarApi.changeView(mapViewType(view));
      }
    }
  }, [view]);

  // 添加组件卸载时的清理逻辑，防止内存泄漏
  React.useEffect(() => {
    return () => {
      // 确保在组件卸载时正确清理资源
      if (calendarRef.current) {
        try {
          // 获取FullCalendar实例的内部API
          const calendarApi = calendarRef.current.getApi();
          if (calendarApi && typeof calendarApi.destroy === 'function') {
            // 调用销毁方法清理资源
            calendarApi.destroy();
          }
        } catch (error) {
          // 忽略销毁过程中的错误，防止影响组件卸载
          console.warn('Error while destroying FullCalendar instance:', error);
        }
      }
    };
  }, []);

  return (
    <div className="full-calendar-wrapper">
      <FullCalendar
        ref={calendarRef}
        plugins={[
          dayGridPlugin, 
          timeGridPlugin, 
          interactionPlugin,
          listPlugin,
          multiMonthPlugin,
          rrulePlugin,
          googleCalendarPlugin,
          iCalendarPlugin
        ]}
        initialView={mapViewType(view)}
        initialDate={selectedDate}
        events={fullCalendarEvents}
        headerToolbar={false}
        views={{
          dayGridMonth: {
            titleFormat: { year: 'numeric', month: 'long' },
            dayHeaderFormat: { weekday: 'short' }
          },
          timeGridWeek: {
            titleFormat: { year: 'numeric', month: 'short', day: 'numeric' },
            allDayText: '全天',
            slotMinTime: '08:00:00',
            slotMaxTime: '22:00:00'
          },
          timeGridDay: {
            titleFormat: { year: 'numeric', month: 'long', day: 'numeric' },
            allDayText: '全天',
            slotMinTime: '08:00:00',
            slotMaxTime: '22:00:00'
          },
          listWeek: {
            titleFormat: { year: 'numeric', month: 'short', day: 'numeric' },
            allDayText: '全天'
          },
          listMonth: {
            titleFormat: { year: 'numeric', month: 'long' },
            allDayText: '全天'
          },
          listDay: {
            titleFormat: { year: 'numeric', month: 'long', day: 'numeric' },
            allDayText: '全天'
          },
          multiMonthYear: {
            titleFormat: { year: 'numeric' },
            dayHeaderFormat: { weekday: 'short' }
          }
        }}
        buttonText={{
          today: '今天',
          month: '月',
          week: '周',
          day: '日',
          list: '列表',
          multiMonthYear: '多月'
        }}
        locale="zh-cn"
        dateClick={handleDateClick}
        eventClick={handleEventClick}
        viewDidMount={handleViewSkeletonRender}
        height="auto"
        contentHeight="auto"
        aspectRatio={2}
        nowIndicator
        selectable
        editable
        droppable
        // 谷歌日历配置（需要时添加API密钥）
        // googleCalendarApiKey="YOUR_API_KEY"
        // googleCalendarSources={[
        //   { googleCalendarId: 'primary' }
        // ]}
        // iCalendar配置
        // eventSources={[
        //   { url: 'https://example.com/calendar.ics' }
        // ]}
      />
    </div>
  );
};

export default FullCalendarWrapper;