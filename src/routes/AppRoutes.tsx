import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import ModuleListPage from '../feature/module/ModuleListPage'
import CourseListPage from '../feature/course/CourseListPage'
import LoginPage from '../feature/login/LoginPage'
import DashboardPage from '../feature/dashboard/DashboardPage'
import ClassListPage from '../feature/class/ClassListPage'
import TeacherDashboardPage from '../feature/teacher/TeacherDashboardPage'
import TeacherNotificationsPage from '../feature/teacher/TeacherNotificationsPage'
import TeacherClassPage from '../feature/teacher/TeacherClassPage'
import { ProtectedRoute } from '../components/auth/PrivateRoute'
import { PublicRoute } from '../components/auth/PublicRoute'

import StudentPage from '../feature/student/StudentPage'
import TopicLessonListPage from '../feature/topic/TopicLessonListPage'
import TopicLessonManagePage from '../feature/topic/TopicLessonManagePage'
import ForbiddenPage from '../pages/ForbiddenPage'
import TeacherPage from '../feature/teacher/TeacherPage'
import ReportPage from '../feature/report/ReportPage'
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
          {/* ================= ADMIN ROUTES ================= */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/classes"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <ClassListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/students"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <StudentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teachers"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <TeacherPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/modules"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <ModuleListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses"
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'TEACHER']}>
                <CourseListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <ReportPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/topics"
            element={
              <ProtectedRoute>
                <TopicLessonManagePage />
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
          {/* ================= TEACHER ROUTES ================= */}
          <Route
            path="/teachers/dashboard"
            element={
              <ProtectedRoute allowedRoles={['TEACHER']}>
                <TeacherDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teachers/classes"
            element={
              <ProtectedRoute allowedRoles={['TEACHER']}>
                <TeacherClassPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teachers/modules"
            element={
              <ProtectedRoute allowedRoles={['TEACHER']}>
                <ModuleListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teachers/notifications"
            element={
              <ProtectedRoute allowedRoles={['TEACHER']}>
                <TeacherNotificationsPage />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}