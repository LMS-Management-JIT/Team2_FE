import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import DashboardPage from '../feature/dashboard/DashboardPage'
import MainLayout from '../layouts/MainLayout'
import ClassListPage from '../feature/class/ClassListPage'
import ModuleListPage from '../feature/module/ModuleListPage'

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/classes" element={<ClassListPage />} />
          <Route path="/modules" element={<ModuleListPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
