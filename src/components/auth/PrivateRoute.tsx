import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../services/authService'
import { LoadingScreen } from './LoadingScreen'

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading, isAdmin } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <LoadingScreen />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // If user is authenticated but not admin, redirect to 403 page
  if (!isAdmin) {
    return <Navigate to="/403" replace />
  }

  return <>{children}</>
}

export default ProtectedRoute
