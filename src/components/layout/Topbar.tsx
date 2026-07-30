import { Bell, Menu, Search, X, LogOut } from 'lucide-react'
import type { ReactNode } from 'react'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../services/authService'
import { getTeacherNotifications } from '../../services/teacherNotificationService'
// 💡 THÊM IMPORT ONESIGNAL VÀO ĐÂY
import { setupOneSignal } from '../../config/oneSignal'

type TopbarProps = {
  sidebarOpen: boolean
  onSidebarToggle: () => void
}

export function Topbar({ sidebarOpen, onSidebarToggle }: TopbarProps) {
  const MenuIcon = sidebarOpen ? X : Menu
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  const navigate = useNavigate()
  const { logout, user } = useAuth()
  const abortRef = useRef<AbortController | null>(null)

  // 🚀 TỰ ĐỘNG KHỞI TẠO ONESIGNAL KHI VỪA CÓ USER (SAU LOGIN HOẶC KHI F5)
  useEffect(() => {
    // Tự động tìm ID của user (tùy cấu trúc DB của bạn)
    const currentAccountId = (user as any)?.accountId || user?.id;

    if (currentAccountId) {
      setupOneSignal(String(currentAccountId), (user as any)?.oneSignalHash)
        .catch(err => console.error("Lỗi OneSignal:", err));
    }
  }, [user]); // Bất cứ khi nào biến user có data, code này sẽ chạy

  // 📥 Tải danh sách thông báo chưa đọc
  const fetchUnreadCount = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort()
    abortRef.current = new AbortController()

    try {
      const data = await getTeacherNotifications(undefined, abortRef.current.signal)
      const count = data.filter((n: any) => !n.is_read).length
      setUnreadCount(count)
    } catch (err: any) {
      if (err?.name === 'CanceledError' || err?.name === 'AbortError' || err?.code === 'ERR_CANCELED') return
      console.error('Lỗi tải số thông báo chưa đọc:', err)
    }
  }, [])

  useEffect(() => {
    fetchUnreadCount()
    const handleNotificationChange = () => fetchUnreadCount()

    window.addEventListener('app:new-notification', handleNotificationChange)
    window.addEventListener('onesignal:notification-clicked', handleNotificationChange)
    window.addEventListener('app:read-notification', handleNotificationChange)

    return () => {
      if (abortRef.current) abortRef.current.abort()
      window.removeEventListener('app:new-notification', handleNotificationChange)
      window.removeEventListener('onesignal:notification-clicked', handleNotificationChange)
      window.removeEventListener('app:read-notification', handleNotificationChange)
    }
  }, [fetchUnreadCount])

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('Logout failed', error)
    } finally {
      navigate('/login', { replace: true })
      setShowProfileMenu(false)
    }
  }

  // Khắc phục lỗi avatar khi user name bị rỗng
  const displayString = (user as any)?.name || user?.email || 'GV';
  const userInitials = displayString.substring(0, 2).toUpperCase();

  return (
    <header className="sticky top-0 z-30 grid h-16 grid-cols-[auto_1fr_auto] items-center gap-4 bg-orange-500 px-4 text-white shadow-[0px_2px_12px_#f973162e] lg:grid-cols-[240px_minmax(280px,1fr)_auto] lg:gap-6 lg:px-11">
      {/* ... (GIỮ NGUYÊN PHẦN JSX RENDER HTML CỦA BẠN BÊN DƯỚI) ... */}
      <div className="flex items-center gap-3">
        <button
          className="rounded-lg p-2 text-white transition-all duration-150 hover:bg-white/20 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-200 lg:hidden"
          type="button"
          aria-label={sidebarOpen ? 'Đóng menu' : 'Mở menu'}
          onClick={onSidebarToggle}
        >
          <MenuIcon className="h-5 w-5" />
        </button>

        <Link
          className="inline-flex w-fit items-center gap-3 rounded-xl transition-all duration-150 hover:opacity-90 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-200"
          to="/dashboard"
          aria-label="CodeGym dashboard"
        >
          <span className="flex h-[38px] w-[38px] items-center justify-center rounded-[10px] bg-white">
            <img className="h-7 w-7 object-contain" src="/src/assets/codegym_logo.jpg" alt="CodeGym Logo" />
          </span>
          <span className="text-[17px] font-bold tracking-[-0.30px] text-white max-sm:hidden">Trang chủ</span>
        </Link>
      </div>

      <div
        className="ml-auto hidden h-10 w-full max-w-[452px] items-center gap-2.5 rounded-[20px] border border-[#ffffff47] bg-[#ffffff2e] px-4 text-white md:flex"
        role="search"
      >
        <Search size={16} aria-hidden="true" />
        <input
          className="w-full border-0 bg-transparent text-[13px] text-white outline-0 placeholder:text-[#ffffff99]"
          type="search"
          placeholder="Tìm khóa học, bài viết..."
        />
      </div>

      <div className="flex items-center justify-end gap-3">
        <Link to="/teachers/notifications" title="Thông báo Giảng viên">
          <IconBadge count={unreadCount} label="Thông báo">
            <Bell size={18} />
          </IconBadge>
        </Link>

        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="grid h-9 w-9 place-items-center rounded-[18px] border-2 border-[#ffffff80] bg-orange-200 text-[13px] font-bold text-orange-700 transition-all duration-150 hover:bg-orange-100 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-200"
            aria-label="Tài khoản"
          >
            {user?.name?.substring(0, 2).toUpperCase() || 'GV'}
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white py-2 shadow-xl ring-1 ring-black/5 z-50">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 border-t border-gray-100 mt-1"
              >
                <LogOut size={18} />
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

function IconBadge({ children, count, label }: { children: ReactNode; count: number; label: string }) {
  return (
    <div
      className="relative grid h-9 w-9 place-items-center rounded-[18px] bg-[#ffffff2e] text-white transition-all duration-150 hover:bg-white/25 active:scale-95"
      aria-label={label}
    >
      {children}
      {count > 0 && (
        <span className="absolute -right-0.5 -top-1 grid h-4 min-w-[16px] px-1 place-items-center rounded-lg border border-orange-500 bg-red-500 text-[9px] font-bold text-white">
          {count > 9 ? '9+' : count}
        </span>
      )}
    </div>
  )
}