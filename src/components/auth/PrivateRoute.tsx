import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../services/authService'
import { LoadingScreen } from './LoadingScreen'

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const { isAuthenticated, isLoading, user } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <LoadingScreen />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Nếu route có yêu cầu phân quyền cụ thể
  if (allowedRoles && allowedRoles.length > 0 && user) {
    const userRole = user.role || user.roleId || '';
    if (!allowedRoles.includes(userRole)) {
      return <Navigate to="/403" replace />
    }
  }

  return <>{children}</>
}

export default ProtectedRoute