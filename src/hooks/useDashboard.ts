// src/hooks/useDashboard.ts
import { useQuery } from '@tanstack/react-query'
import { getDashboardData } from '../services/dashboardService'
import { useAuth } from '../services/authService'

export function useDashboard() {
  const { user, isAuthenticated } = useAuth()

  return useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboardData,
    enabled: !!user && isAuthenticated,  // only fetch after successful /auth/me
    retry: false,
    staleTime: 5 * 60 * 1000,
  })
}