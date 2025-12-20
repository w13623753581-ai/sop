import React from 'react';

export type Course = {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  bannerImage?: string;
  thumbnail?: string;
  price: number;
  author?: string;
  progress?: number; // 0-100
  rating?: number;
  reviews?: number;
  level?: string;
  enrollmentCount?: number;
};

export default function CourseCard({ course, onClick }: { course: Course; onClick?: (id: string) => void }) {
  const imageUrl = course.bannerImage || course.imageUrl || course.thumbnail || '/default-course-image.png';
  
  const handleClick = () => {
    if (onClick) {
      onClick(course.id);
    }
  };
  
  // Map LMS course status to our existing status system
  const getStatus = () => {
    if (course.progress === 100) return 'completed';
    if (course.progress && course.progress > 0) return 'in-progress';
    return 'not-started';
  };
  
  return (
    <div className="course-card" onClick={handleClick}>
      <div className="course-header">
        <h3>{course.title}</h3>
        <span className={`status-badge ${getStatus()}`}>
          {getStatus() === 'not-started' && '未开始'}
          {getStatus() === 'in-progress' && '进行中'}
          {getStatus() === 'completed' && '已完成'}
        </span>
      </div>
      
      <div className="course-info">
        <div className="info-row">
          <span className="label">总课时:</span>
          <span className="value">{course.progress ? `${Math.ceil(course.progress / 10)} 小时` : '0 小时'}</span>
        </div>
        <div className="info-row">
          <span className="label">已用课时:</span>
          <span className="value">{course.progress ? `${course.progress / 10} 小时` : '0 小时'}</span>
        </div>
        <div className="info-row">
          <span className="label">价格:</span>
          <span className="value">¥ {course.price.toLocaleString()}</span>
        </div>
        
        {/* Progress Bar (if applicable) */}
        {typeof course.progress === "number" && (
          <div className="progress-container">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${Math.max(0, Math.min(100, course.progress))}%` }}
              />
            </div>
            <p className="progress-text">{course.progress}% 已完成</p>
          </div>
        )}
        
        {/* Course description */}
        <div className="course-description">
          <p>{course.description}</p>
        </div>
      </div>
    </div>
  );
}
