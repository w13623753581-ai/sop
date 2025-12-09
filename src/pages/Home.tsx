import React from 'react';
import { useNavigate } from 'react-router-dom';
import SmartReminderCard from '../components/SmartReminderCard';

const Home: React.FC = () => {
  const navigate = useNavigate();

  const handleCardClick = (path: string) => {
    navigate(path);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>欢迎来到SOP智能系统</h1>
        <p>您的个人智能助手，帮助管理生活、提高效率</p>
      </div>
      <SmartReminderCard />
      <div className="page-divider"></div>
      <div className="page-content">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="card-container cursor-pointer hover:shadow-lg transition-shadow" onClick={() => handleCardClick('/tasks')}>
            <div className="card-header">
              <h3 className="card-title">任务管理</h3>
            </div>
            <div className="card-body">
              <p>高效管理您的日常任务，提高工作效率</p>
            </div>
          </div>
          <div className="card-container cursor-pointer hover:shadow-lg transition-shadow" onClick={() => handleCardClick('/pomodoro')}>
            <div className="card-header">
              <h3 className="card-title">番茄钟</h3>
            </div>
            <div className="card-body">
              <p>使用番茄工作法提高专注力和工作效率</p>
            </div>
          </div>
          <div className="card-container cursor-pointer hover:shadow-lg transition-shadow" onClick={() => handleCardClick('/emotions')}>
            <div className="card-header">
              <h3 className="card-title">情绪监测</h3>
            </div>
            <div className="card-body">
              <p>记录和分析您的情绪变化，提升情绪健康</p>
            </div>
          </div>
          <div className="card-container cursor-pointer hover:shadow-lg transition-shadow" onClick={() => handleCardClick('/life-map')}>
            <div className="card-header">
              <h3 className="card-title">人生地图</h3>
            </div>
            <div className="card-body">
              <p>规划和追踪您的人生目标和成长轨迹</p>
            </div>
          </div>
          <div className="card-container cursor-pointer hover:shadow-lg transition-shadow" onClick={() => handleCardClick('/social')}>
            <div className="card-header">
              <h3 className="card-title">社交网络</h3>
            </div>
            <div className="card-body">
              <p>管理和维护您的社交关系网络</p>
            </div>
          </div>
          <div className="card-container cursor-pointer hover:shadow-lg transition-shadow" onClick={() => handleCardClick('/ai-assistant')}>
            <div className="card-header">
              <h3 className="card-title">AI助手</h3>
            </div>
            <div className="card-body">
              <p>与智能助手对话，获取建议和帮助</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;