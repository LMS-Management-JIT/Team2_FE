import { useQuery } from '@tanstack/react-query'
import { reportService } from '../services/reportService'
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
    staleTime: 60 * 1000,
  })
}

export function useNewStudentReport({ month }: { month: string }) {
  const { isAuthenticated, user } = useAuth()
  return useQuery({
    queryKey: ['reports', 'new-students', month],
    queryFn: () => reportService.getNewStudents(month),
    enabled: isAuthenticated && !!user && !!month,
    staleTime: 60 * 1000,
  })
}

export function useClassProgressReport({ classId }: { classId?: string }) {
  const { isAuthenticated, user } = useAuth()
  return useQuery({
    queryKey: ['reports', 'progress', classId ?? ''],
    queryFn: () => reportService.getClassProgress(classId!),
    enabled: isAuthenticated && !!user && !!classId,
    staleTime: 60 * 1000,
  })
}