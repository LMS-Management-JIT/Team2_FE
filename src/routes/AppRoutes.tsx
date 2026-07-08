import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import DashboardPage from '../feature/dashboard/DashboardPage'
import StudentPage from '../feature/student/StudentPage'
import MainLayout from '../layouts/MainLayout'


export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/students" element={<StudentPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
