import { BookOpen, GraduationCap, School, Users } from 'lucide-react'
import { HistoryList } from '../../components/dashboard/HistoryList'
import { StatCard } from '../../components/dashboard/StatCard'
import { useDashboard } from '../../hooks/useDashboard'
import type { DashboardResponse } from '../../services/dashboardService'

const fallbackDashboard: DashboardResponse = {
  totalClasses: 24,
  totalTeachers: 12,
  totalModules: 38,
  totalStudents: 512,
  recentHistories: [
    {
      id: 'class-created',
      action: 'ADD',
      actorId: 'teacher-1',
      actorName: 'Nguyễn Văn A',
      changes: {},
      createdAt: new Date().toISOString(),
      entityId: 'class-1',
      entityName: 'Lớp Toán 10A1',
      entityType: 'CLASS',
    },
    {
      id: 'module-updated',
      action: 'UPDATE',
      actorId: 'teacher-2',
      actorName: 'Nguyễn A',
      changes: {
        moduleName: { oldValue: 'React Basic', newValue: 'React Router' },
      },
      createdAt: new Date().toISOString(),
      entityId: 'module-1',
      entityName: 'React Basic',
      entityType: 'MODULE',
    },
    {
      id: 'students-registered',
      action: 'ADD',
      actorId: 'system',
      actorName: 'Hệ thống',
      changes: {},
      createdAt: new Date().toISOString(),
      entityId: 'class-english',
      entityName: 'lớp Anh văn',
      entityType: 'STUDENT',
    },
    {
      id: 'teacher-deleted',
      action: 'DELETE',
      actorId: 'admin',
      actorName: 'Admin',
      changes: {},
      createdAt: new Date().toISOString(),
      entityId: 'teacher-1',
      entityName: 'Giảng viên cũ',
      entityType: 'TEACHER',
    },
  ],
}

export function DashboardPage() {
  const { data, error, isLoading } = useDashboard()

  if (isLoading) {
    return <p className="grid min-h-80 place-items-center text-[#5f5e5a]">Đang tải dữ liệu...</p>
  }

  if (error) {
    return <p className="grid min-h-80 place-items-center text-red-500">Không thể tải dữ liệu dashboard (401 Unauthorized)</p>
  }

  const dashboard = data ?? fallbackDashboard
  const summaryCards = createSummaryCards(dashboard)

  return (
    <section aria-label="Dashboard">
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-label="Thống kê tổng quan">
        {summaryCards.map((card) => (
          <StatCard icon={card.icon} label={card.label} value={card.value} key={card.id} />
        ))}
      </div>

      <HistoryList histories={dashboard.recentHistories} />
    </section>
  )
}

function createSummaryCards(dashboard: DashboardResponse) {
  return [
    { id: 'classes', label: 'Tổng lớp học', value: dashboard.totalClasses, icon: School },
    { id: 'teachers', label: 'Giảng viên', value: dashboard.totalTeachers, icon: Users },
    { id: 'modules', label: 'Module', value: dashboard.totalModules, icon: BookOpen },
    { id: 'students', label: 'Học viên', value: dashboard.totalStudents, icon: GraduationCap },
  ]
}

export default DashboardPage
