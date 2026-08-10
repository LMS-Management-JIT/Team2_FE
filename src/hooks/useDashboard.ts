// src/hooks/useDashboard.ts
import { useQuery } from '@tanstack/react-query'
import { getDashboardData } from '../services/dashboardService'
import { useAuth } from '../services/authService'

export function useDashboard() {
  const { user, isAuthenticated } = useAuth()

  return useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboardData,
    enabled: !!user && isAuthenticated,
    retry: false,
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    refetchInterval: 5000,
    refetchIntervalInBackground: false,
  })
}