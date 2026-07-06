import axios from 'axios'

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

const dashboardClient = axios.create({
  baseURL: 'http://localhost:1010/api',
  timeout: 8000,
  headers: {
    Authorization:
      'Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJhZG1pbkBsbXMuY29tIiwiaWF0IjoxNzgzMzA4MDAyLCJleHAiOjE3ODMzMTE2MDJ9.W25vhwZWCctq7v82SKszxr3LWoXpaMkdQQhMSnj2CIt-Y-SIlOnxrPaMGlWLmT53_iP-Fb5qePL6isTllPwa0Q',
  },
})

export async function getDashboardData(): Promise<DashboardResponse> {
  const response = await dashboardClient.get<DashboardResponse>('/dashboard')

  return response.data
}
