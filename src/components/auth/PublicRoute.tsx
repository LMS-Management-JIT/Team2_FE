import { Navigate } from 'react-router-dom'
import { useAuth } from '../../services/authService'
import { LoadingScreen } from './LoadingScreen';

export const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading, isTeacher, isAdmin } = useAuth()

  if (isLoading) {
    return <LoadingScreen />
  }

  if (isAuthenticated) {
    if (isTeacher) {
      return <Navigate to="/teachers/dashboard" replace />
    }
    if (isAdmin) {
      return <Navigate to="/dashboard" replace />
    }
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}

export default PublicRoute