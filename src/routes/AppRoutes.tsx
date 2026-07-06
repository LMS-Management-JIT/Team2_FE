import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import LoginPage from '../feature/login/LoginPage'

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />

        <Route element={<MainLayout />}>
{/*
          <Route path="/dashboard" element={<DashboardPage />} />
*/}
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
