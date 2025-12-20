import React from 'react';
import CourseCard, { Course } from './CourseCard';

interface CourseListProps {
  courses: Course[];
  onEdit: (course: Course) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
}

export default function CourseList({ courses, onEdit, onDelete, onAdd }: CourseListProps) {
  return (
    <div className="courses-section">
      <div className="section-header">
        <h2>课程列表</h2>
        <button className="primary-button" onClick={onAdd}>
          添加课程
        </button>
      </div>
      
      {courses.length === 0 ? (
        <div className="empty-state">
          <p>暂无课程数据</p>
        </div>
      ) : (
        <div className="courses-grid">
          {courses.map(course => (
            <div key={course.id} className="course-item">
              <CourseCard 
                course={course} 
                onClick={() => onEdit(course)} 
              />
              <div className="course-actions">
                <button 
                  className="edit-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(course);
                  }}
                >
                  编辑
                </button>
                <button 
                  className="delete-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(course.id);
                  }}
                >
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
