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

export type BucketCount = {
  bucketLabel: string
  count: number
}

export type NewStudentPeriodType = 'MONTH' | 'YEAR'
export type NewStudentCompareMode = 'PREVIOUS' | 'CUSTOM'

export type NewStudentReportResponse = {
  periodType: NewStudentPeriodType
  currentLabel: string
  compareLabel: string
  currentBuckets: BucketCount[]
  compareBuckets: BucketCount[]
  currentTotal: number
  compareTotal: number
  growthPercent: number
}

export type NewStudentReportParams = {
  periodType: NewStudentPeriodType
  current: string
  compareMode: NewStudentCompareMode
  comparePeriod?: string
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

  getNewStudents: async (params: NewStudentReportParams) => {
    const { data } = await apiClient.get<NewStudentReportResponse>('/reports/new-students', {
      params,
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