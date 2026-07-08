import { authClient, getAuthConfig } from './authService'

export type DashboardResponse = {
  totalModules: number
  totalClasses: number
  totalStudents: number
  totalTeachers: number
  recentHistories: HistoryResponse[]
}

export type HistoryAction = 'ADD' | 'UPDATE' | 'DELETE'

export type HistoryEntityType = 'CLASS' | 'MODULE' | 'STUDENT' | 'TEACHER'

export type HistoryChangeDetail = {
  old?: string | null
  new?: string | null
  oldValue?: string | null
  newValue?: string | null
}

export type HistoryResponse = {
  id: string
  action: HistoryAction
  actorId: string
  actorName: string
  changes: Record<string, HistoryChangeDetail>
  createdAt: string
  entityId: string
  entityName: string
  entityType: HistoryEntityType
}


export async function getDashboardData(): Promise<DashboardResponse> {
    const config = getAuthConfig();
  const response = await authClient.get<DashboardResponse>('/dashboard', config)
  return response.data
}
