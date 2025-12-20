import React from 'react';
import PomodoroTimerUI from '../features/pomodoro/PomodoroTimerUI';
import { PomodoroProvider } from '../features/pomodoro/PomodoroContext';

const PomodoroPage: React.FC = () => {
  return (
    <PomodoroProvider>
      <div className="page-container">
        <div className="page-header">
          <div className="flex justify-between items-center">
            <div>
              <h1>番茄钟</h1>
              <p>使用番茄工作法提高专注力和效率</p>
            </div>
          </div>
        </div>
        <div className="page-divider"></div>
        <div className="page-content">
          <PomodoroTimerUI />
        </div>
      </div>
    </PomodoroProvider>
  );
};

export default PomodoroPage;