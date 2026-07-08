import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import ClassListPage from '../feature/class/ClassListPage'
import ModuleListPage from '../feature/module/ModuleListPage'
import LoginPage from '../feature/login/LoginPage'
import DashboardPage from '../feature/dashboard/DashboardPage'
import ClassListPage from '../feature/class/ClassListPage'
import { ProtectedRoute } from '../components/auth/PrivateRoute'
import { PublicRoute } from '../components/auth/PublicRoute'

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

          <Route path="/classes" element={<ClassListPage />} />
          <Route path="/modules" element={<ModuleListPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
