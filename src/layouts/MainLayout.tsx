import { useEffect, useState } from 'react'
import { BarChart2, BookOpen, GraduationCap, LayoutDashboard, Library, School, Users } from 'lucide-react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from '../components/layout/Sidebar'
import type { NavItem } from '../components/layout/Sidebar'
import { Topbar } from '../components/layout/Topbar'
import { useAuth } from "../services/authService";
// 1. MENU DÀNH CHO ADMIN
const adminNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Lớp học', href: '/classes', icon: School },
  { label: 'Giảng viên', href: '/teachers', icon: Users },
  { label: 'Module', href: '/modules', icon: BookOpen },
  { label: 'Khóa học', href: '/courses', icon: GraduationCap },
  { label: 'Topics', href: '/topics', icon: Library },
  { label: 'Học viên', href: '/students', icon: GraduationCap },
  { label: 'Báo Cáo', href: '/reports', icon: BarChart2 },
]

// 2. MENU DÀNH CHO TEACHER
const teacherNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/teachers/dashboard', icon: LayoutDashboard },
  { label: 'Lớp học', href: '/teachers/classes', icon: School },
  { label: 'Module', href: '/teachers/modules', icon: BookOpen },
  { label: 'Khóa học', href: '/courses', icon: GraduationCap },
]

export function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()

  const { isAdmin, isTeacher
    // , isStudent 
  } = useAuth()

  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  let currentNavItems: NavItem[] = []
  if (isAdmin) {
    currentNavItems = adminNavItems
  } else if (isTeacher) {
    currentNavItems = teacherNavItems}
  // } else if (isStudent) {
   // currentNavItems = studentNavItems
  // }

  return (
    <div className="h-screen overflow-hidden bg-neutral-100 font-[Inter,Helvetica,sans-serif] text-[#1f1315]">
      <Topbar sidebarOpen={sidebarOpen} onSidebarToggle={() => setSidebarOpen((isOpen) => !isOpen)} />

      <div
        className={[
          'grid h-[calc(100vh-4rem)] overflow-hidden transition-all duration-300',
          collapsed ? 'lg:grid-cols-[60px_1fr]' : 'lg:grid-cols-[240px_1fr]',
        ].join(' ')}
      >
        <Sidebar
          collapsed={collapsed}
          items={currentNavItems}
          setCollapsed={setCollapsed}
          setSidebarOpen={setSidebarOpen}
          sidebarOpen={sidebarOpen}
        />
        <main className="bg-neutral-50 p-3 transition-all duration-300 sm:p-6 overflow-y-auto relative h-full">
            <Outlet />
        </main>
      </div>
    </div>
  )
}

export default MainLayout