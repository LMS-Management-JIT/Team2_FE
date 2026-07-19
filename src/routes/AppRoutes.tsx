import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import ModuleListPage from '../feature/module/ModuleListPage'
import LoginPage from '../feature/login/LoginPage'
import DashboardPage from '../feature/dashboard/DashboardPage'
import ClassListPage from '../feature/class/ClassListPage'
import TeacherDashboardPage from '../feature/teacher/TeacherDashboardPage'
import TeacherClassPage from '../feature/teacher/TeacherClassPage'
import { ProtectedRoute } from '../components/auth/PrivateRoute'
import { PublicRoute } from '../components/auth/PublicRoute'

import StudentPage from '../feature/student/StudentPage'
import ForbiddenPage from '../pages/ForbiddenPage'
import TeacherPage from '../feature/teacher/TeacherPage'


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
            path="/teachers/dashboard"
            element={
              <ProtectedRoute>
                <TeacherDashboardPage />
              </ProtectedRoute>
            }
          />
                    <Route
                      path="/teachers/classes"
                      element={
                        <ProtectedRoute>
                          <TeacherClassPage />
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
          <Route
            path="/teachers"
            element={
              <ProtectedRoute>
                <TeacherPage />
              </ProtectedRoute>
            }
          />

          <Route path="/modules" element={<ModuleListPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
