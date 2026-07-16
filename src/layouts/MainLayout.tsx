import { useEffect, useState } from 'react'
import { BarChart2, BookOpen, GraduationCap, LayoutDashboard, Library, School, Users } from 'lucide-react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from '../components/layout/Sidebar'
import type { NavItem } from '../components/layout/Sidebar'
import { Topbar } from '../components/layout/Topbar'

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Lớp học', href: '/classes', icon: School },
  { label: 'Giảng viên', href: '/teachers', icon: Users },
  { label: 'Module', href: '/modules', icon: BookOpen },
  { label: 'Topics', href: '/topics', icon: Library },
  { label: 'Học viên', href: '/students', icon: GraduationCap },
  { label: 'Báo Cáo', href: '/reports', icon: BarChart2 },
]

export function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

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
          items={navItems}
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
