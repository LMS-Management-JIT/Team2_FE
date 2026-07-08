import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router-dom'

export type NavItem = {
  label: string
  href: string
  icon: LucideIcon
}

type SidebarProps = {
  items: NavItem[]
  collapsed: boolean
  setCollapsed: (isCollapsed: boolean) => void
  sidebarOpen: boolean
  setSidebarOpen: (isOpen: boolean) => void
}

export function Sidebar({ collapsed, items, setCollapsed, sidebarOpen, setSidebarOpen }: SidebarProps) {
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose

  return (
    <>
      {sidebarOpen ? (
        <button
          className="fixed inset-x-0 bottom-0 top-16 z-10 bg-black/30 lg:hidden"
          type="button"
          aria-label="Đóng menu"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <aside
        className={[
          'fixed left-0 top-16 z-20 flex h-[calc(100vh-4rem)] w-60 flex-col border-r border-[#ededed] bg-orange-50/40 px-4 py-6 transition-all duration-300 ease-in-out lg:sticky lg:z-auto lg:translate-x-0 overflow-hidden',
          collapsed ? 'lg:w-[60px] lg:px-2' : 'lg:w-60',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
        aria-label="Điều hướng quản lý"
      >
        <div className={['mb-3 flex items-center', collapsed ? 'lg:justify-center' : 'justify-between gap-3'].join(' ')}>
          <p
            className={[
              'px-2 text-[11px] font-bold uppercase tracking-[0.50px] text-[#b4b2a9]',
              collapsed ? 'lg:hidden' : '',
            ].join(' ')}
          >
            QUẢN LÝ
          </p>

          <button
            className="hidden h-8 w-8 items-center justify-center rounded-lg text-[#b4b2a9] transition-all duration-200 hover:bg-orange-50 hover:text-orange-500 lg:flex"
            type="button"
            title={collapsed ? 'Mở rộng' : 'Thu gọn'}
            aria-label={collapsed ? 'Mở rộng sidebar' : 'Thu gọn sidebar'}
            onClick={() => setCollapsed(!collapsed)}
          >
            <ToggleIcon className="h-5 w-5" />
          </button>
        </div>

        <nav className={['grid gap-2', collapsed ? 'lg:justify-items-center' : ''].join(' ')}>
          {items.map((item) =>
            collapsed ? (
              <CollapsedNavItem item={item} key={item.href} />
            ) : (
              <ExpandedNavItem item={item} key={item.href} />
            ),
          )}
        </nav>

        <div className="mt-auto border-t border-[#ededed]" />
      </aside>
    </>
  )
}

function ExpandedNavItem({ item }: { item: NavItem }) {
  const Icon = item.icon

  return (
    <NavLink
      className={({ isActive }) =>
        [
          'group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-[13.8px] font-medium transition-all duration-150',
          isActive
            ? 'bg-orange-500 text-white shadow-[0px_2px_8px_#f9731666] hover:bg-orange-600 active:scale-[0.98]'
            : 'bg-transparent text-[#1f1315] hover:bg-orange-50 hover:text-orange-500 active:scale-[0.98]',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300',
        ].join(' ')
      }
      to={item.href}
    >
      {({ isActive }) => (
        <>
          <Icon
            className={[
              'h-5 w-5 shrink-0 transition-colors duration-150',
              isActive ? 'text-white' : 'text-[#1f1315] group-hover:text-orange-500',
            ].join(' ')}
            aria-hidden="true"
          />
          <span className={isActive ? 'text-white' : 'text-[#1f1315] group-hover:text-orange-500'}>{item.label}</span>
        </>
      )}
    </NavLink>
  )
}

function CollapsedNavItem({ item }: { item: NavItem }) {
  const Icon = item.icon

  return (
    <>
      <div className="lg:hidden">
        <ExpandedNavItem item={item} />
      </div>
      <NavLink
        className={({ isActive }) =>
          [
            'hidden h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150 lg:flex',
            isActive
              ? 'bg-orange-500 text-white shadow-[0px_2px_8px_#f9731666] hover:bg-orange-600 active:scale-95'
              : 'bg-transparent text-[#1f1315] hover:bg-orange-50 hover:text-orange-500 active:scale-95',
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300',
          ].join(' ')
        }
        to={item.href}
        title={item.label}
        aria-label={item.label}
      >
        {({ isActive }) => (
          <Icon className={['h-5 w-5 shrink-0', isActive ? 'text-white' : 'text-current'].join(' ')} aria-hidden="true" />
        )}
      </NavLink>
    </>
  )
}
