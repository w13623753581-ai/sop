import React from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';

// Import page components
import Home from './pages/Home';
import TasksPage from './pages/TasksPage';
import EmotionsPage from './pages/EmotionsPage';
import PomodoroPage from './pages/PomodoroPage';
import AIAssistantPage from './pages/AIAssistantPage';
import FutureLetterPage from './pages/FutureLetterPage';
import LifeMapPage from './pages/LifeMapPage';
import SocialNetworkPage from './pages/SocialNetworkPage';
import CreativeIdeaPage from './pages/CreativeIdeaPage';
import HappyThingsPage from './pages/HappyThingsPage';
import ReadingManagementPage from './pages/ReadingManagementPage';
import MultiYearDiaryPage from './pages/MultiYearDiaryPage';
import WorkersTaskListPage from './pages/WorkersTaskListPage';
import AssetManagementPage from './pages/AssetManagementPage';
import YORecipePage from './pages/YORecipePage';
import LearningPartnerPage from './pages/LearningPartnerPage';
import HistoricalArchivePage from './pages/HistoricalArchivePage';
import RelationshipManagementPage from './pages/RelationshipManagementPage';
import CourseManagementPage from './pages/CourseManagementPage';
import HabitTrackingPage from './pages/HabitTrackingPage';
import InBoxFreePage from './pages/InBoxFreePage';
import SettingPlannerPage from './pages/SettingPlannerPage';
import UnifiedCourseManagementPage from './pages/UnifiedCourseManagementPage';
import TodayTaskPage from './pages/TodayTaskPage';
import WishlistPage from './pages/WishlistPage';
import CreativeProjectPage from './pages/CreativeProjectPage';
import HabitGoalPage from './pages/HabitGoalPage';
import FinancialManagementPage from './pages/FinancialManagementPage';
import FinanceHubPage from './pages/FinanceHubPage';
import FitnessCenterPage from './pages/FitnessCenterPage';
import HabitManagementPage from './pages/HabitManagementPage';
import IntegratedViewPage from './pages/IntegratedViewPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CalendarPage from './pages/CalendarPage';

// Import auth components
import { AuthGuard } from './auth/AuthGuard';

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      
      {/* 移除AuthGuard包裹，允许所有用户访问所有页面 */}
      <Route path="/" element={<Outlet />}>
        <Route index element={<Home />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="emotions" element={<EmotionsPage />} />
        <Route path="pomodoro" element={<PomodoroPage />} />
        <Route path="ai-assistant" element={<AIAssistantPage />} />
        <Route path="future-letter" element={<FutureLetterPage />} />
        <Route path="life-map" element={<LifeMapPage />} />
        <Route path="social-network" element={<SocialNetworkPage />} />
        <Route path="creative-idea" element={<CreativeIdeaPage />} />
        <Route path="happy-things" element={<HappyThingsPage />} />
        <Route path="reading-management" element={<ReadingManagementPage />} />
        <Route path="multi-year-diary" element={<MultiYearDiaryPage />} />
        <Route path="workers-task-list" element={<WorkersTaskListPage />} />
        <Route path="asset-management" element={<AssetManagementPage />} />
        <Route path="yo-recipe" element={<YORecipePage />} />
        <Route path="learning-partner" element={<LearningPartnerPage />} />
        <Route path="historical-archive" element={<HistoricalArchivePage />} />
        <Route path="relationship-management" element={<RelationshipManagementPage />} />
        <Route path="course-management" element={<CourseManagementPage />} />
        <Route path="habit-tracking" element={<HabitTrackingPage />} />
        <Route path="inbox-free" element={<InBoxFreePage />} />
        <Route path="setting-planner" element={<SettingPlannerPage />} />
        <Route path="unified-course-management" element={<UnifiedCourseManagementPage />} />
        <Route path="today-task" element={<TodayTaskPage />} />
        <Route path="wishlist" element={<WishlistPage />} />
        <Route path="creative-project" element={<CreativeProjectPage />} />
        <Route path="habit-goal" element={<HabitGoalPage />} />
        <Route path="financial-management" element={<FinancialManagementPage />} />
        <Route path="finance-hub" element={<FinanceHubPage />} />
        <Route path="fitness-center" element={<FitnessCenterPage />} />
        <Route path="habit-management" element={<HabitManagementPage />} />
        <Route path="integrated-view" element={<IntegratedViewPage />} />
        <Route path="calendar" element={<CalendarPage />} />
      </Route>
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;