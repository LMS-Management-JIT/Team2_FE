import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import ModuleListPage from '../feature/module/ModuleListPage'
import LoginPage from '../feature/login/LoginPage'
import DashboardPage from '../feature/dashboard/DashboardPage'
import ClassListPage from '../feature/class/ClassListPage'
import { ProtectedRoute } from '../components/auth/PrivateRoute'
import { PublicRoute } from '../components/auth/PublicRoute'

import StudentPage from '../feature/student/StudentPage'
import TopicListPage from '../feature/topic/TopicListPage'
import TopicLessonListPage from '../feature/topic/TopicLessonListPage'
import TopicLessonManagePage from '../feature/topic/TopicLessonManagePage'
import ForbiddenPage from '../pages/ForbiddenPage'

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />

        <Route path="/403" element={<ForbiddenPage />} />

        <Route element={<MainLayout />}>
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/classes"
            element={
              <ProtectedRoute>
                <ClassListPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/students"
            element={
              <ProtectedRoute>
                <StudentPage />
              </ProtectedRoute>
            }
          />

          <Route path="/modules" element={<ModuleListPage />} />

          <Route
            path="/topics"
            element={
              <ProtectedRoute>
                <TopicLessonManagePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/topics/list"
            element={
              <ProtectedRoute>
                <TopicListPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/topics/:topicId/lessons"
            element={
              <ProtectedRoute>
                <TopicLessonListPage />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
