import { Calendar, UserX, TrendingUp, Users } from 'lucide-react'
import type { ClassItem } from '../../services/ClassService'

type Props = {
  from: string
  to: string
  month: string
  absenceClassId: string
  progressClassId: string
  classes: ClassItem[]
  classesLoading: boolean
  onFromChange: (v: string) => void
  onToChange: (v: string) => void
  onMonthChange: (v: string) => void
  onAbsenceClassChange: (v: string) => void
  onProgressClassChange: (v: string) => void
}

export function ReportFilters({
  from,
  to,
  month,
  absenceClassId,
  progressClassId,
  classes,
  classesLoading,
  onFromChange,
  onToChange,
  onMonthChange,
  onAbsenceClassChange,
  onProgressClassChange,
}: Props) {
  return (
    <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
      <div className="rounded-2xl border border-[#ededed] bg-white p-4">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#1f1315]">
          <UserX size={16} className="text-red-500" />
          Bộ lọc vắng học
        </p>
        <div className="flex flex-col gap-2">
          <label className="flex flex-col gap-1 text-xs text-[#5f5e5a]">
            Từ ngày
            <input
              type="date"
              value={from}
              onChange={(e) => onFromChange(e.target.value)}
              className="rounded-lg border border-[#ededed] px-3 py-2 text-sm font-medium text-[#1f1315] focus:outline-none focus:ring-1 focus:ring-orange-400"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-[#5f5e5a]">
            Đến ngày
            <input
              type="date"
              value={to}
              min={from}
              onChange={(e) => onToChange(e.target.value)}
              className="rounded-lg border border-[#ededed] px-3 py-2 text-sm font-medium text-[#1f1315] focus:outline-none focus:ring-1 focus:ring-orange-400"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-[#5f5e5a]">
            Lớp
            <select
              value={absenceClassId}
              onChange={(e) => onAbsenceClassChange(e.target.value)}
              disabled={classesLoading}
              className="rounded-lg border border-[#ededed] px-3 py-2 text-sm font-medium text-[#1f1315] focus:outline-none focus:ring-1 focus:ring-orange-400"
            >
              <option value="">— Chọn lớp —</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-[#ededed] bg-white p-4">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#1f1315]">
          <Users size={16} className="text-orange-500" />
          Bộ lọc đăng ký mới
        </p>
        <label className="flex flex-col gap-1 text-xs text-[#5f5e5a]">
          Tháng xem báo cáo
          <div className="flex items-center gap-2 rounded-lg border border-[#ededed] px-3 py-2">
            <Calendar size={16} className="text-[#5f5e5a]" />
            <input
              type="month"
              value={month}
              onChange={(e) => onMonthChange(e.target.value)}
              className="w-full bg-transparent text-sm font-medium text-[#1f1315] focus:outline-none"
            />
          </div>
        </label>
        <p className="mt-3 text-xs leading-relaxed text-[#8a8880]">
          Số liệu theo từng tuần trong tháng; % so với cùng tháng năm trước.
        </p>
      </div>

      <div className="rounded-2xl border border-[#ededed] bg-white p-4 md:col-span-2 xl:col-span-1">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#1f1315]">
          <TrendingUp size={16} className="text-green-500" />
          Bộ lọc tiến độ lớp
        </p>
        <label className="flex flex-col gap-1 text-xs text-[#5f5e5a]">
          Lớp
          <select
            value={progressClassId}
            onChange={(e) => onProgressClassChange(e.target.value)}
            disabled={classesLoading}
            className="rounded-lg border border-[#ededed] px-3 py-2 text-sm font-medium text-[#1f1315] focus:outline-none focus:ring-1 focus:ring-orange-400"
          >
            <option value="">— Chọn lớp —</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  )
}
export default ReportFilters