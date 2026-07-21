import { apiClient } from './apiClient'

export type AbsenceDetail = {
  sessionId: string
  sessionTitle: string
  sessionDate: string
  status: string
  note: string
}

export type StudentAbsence = {
  studentId: string
  fullName: string
  absenceCount: number
  details: AbsenceDetail[]
}

export type ClassAbsenceReportResponse = {
  classId: string
  className: string
  from: string
  to: string
  totalAbsences: number
  totalStudentsAbsent: number
  students: StudentAbsence[]
}

export type WeekCount = {
  weekLabel: string
  count: number
}

export type NewStudentReportResponse = {
  weeks: WeekCount[]
  total: number
  growthComparedLastYearPercent: number
}

export type StudentProgress = {
  studentId: string
  fullName: string
  progressPercent: number
}

export type ClassProgressReportResponse = {
  classId: string
  className: string
  totalStudents: number
  goodCount: number
  needsAttentionCount: number
  perfectCount: number
  students: StudentProgress[]
}

export const reportService = {
  getClassAbsences: async (classId: string, from: string, to: string) => {
    const { data } = await apiClient.get<ClassAbsenceReportResponse>(
      `/reports/classes/${classId}/absences`,
      { params: { from, to } },
    )
    return data
  },

  getNewStudents: async (month: string) => {
    const { data } = await apiClient.get<NewStudentReportResponse>('/reports/new-students', {
      params: { month },
    })
    return data
  },

  getClassProgress: async (classId: string) => {
    const { data } = await apiClient.get<ClassProgressReportResponse>(
      `/reports/classes/${classId}/progress`,
    )
    return data
  },
}