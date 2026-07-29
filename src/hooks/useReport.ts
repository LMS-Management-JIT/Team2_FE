import { useQuery } from '@tanstack/react-query'
import { reportService } from '../services/reportService'
import type { NewStudentReportParams } from '../services/reportService'
import { useAuth } from '../services/authService'

export function useAbsenceReport({
  classId,
  from,
  to,
}: {
  classId?: string
  from: string
  to: string
}) {
  const { isAuthenticated, user } = useAuth()

  return useQuery({
    queryKey: ['reports', 'absences', classId ?? '', from, to],
    queryFn: () => reportService.getClassAbsences(classId!, from, to),
    enabled: isAuthenticated && !!user && !!classId && !!from && !!to && from <= to,
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    refetchInterval: 5000,
    refetchIntervalInBackground: false,
  })
}

export function useNewStudentReport(params: NewStudentReportParams) {
  const { isAuthenticated, user } = useAuth()
  const { periodType, current, compareMode, comparePeriod } = params
  return useQuery({
    queryKey: ['reports', 'new-students', periodType, current, compareMode, comparePeriod ?? ''],
    queryFn: () => reportService.getNewStudents(params),
    enabled:
      isAuthenticated &&
      !!user &&
      !!current &&
      (compareMode !== 'CUSTOM' || !!comparePeriod),
    staleTime: 60 * 1000,
  })
}

export function useClassProgressReport({ classId }: { classId?: string }) {
  const { isAuthenticated, user } = useAuth()

  return useQuery({
    queryKey: ['reports', 'progress', classId ?? ''],
    queryFn: () => reportService.getClassProgress(classId!),
    enabled: isAuthenticated && !!user && !!classId,

    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    refetchInterval: 5000,
    refetchIntervalInBackground: false,
  })
}