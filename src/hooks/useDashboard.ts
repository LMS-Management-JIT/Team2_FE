import { useQuery } from '@tanstack/react-query'
import { getDashboardData } from '../services/DashboardService'

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboardData,
    retry: false,
    staleTime: 5 * 60 * 1000,
  })
}
