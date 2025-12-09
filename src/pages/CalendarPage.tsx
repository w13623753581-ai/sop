import React from 'react';
import { CalendarUI } from '../components/CalendarUI';
import './CalendarPage.css';

const CalendarPage: React.FC = () => {
  return (
    <div className="calendar-page">
      <div className="page-header">
        <h1>日历</h1>
        <p>管理您的事件和任务，让时间管理更高效</p>
      </div>
      <CalendarUI />
    </div>
  );
};

export default CalendarPage;