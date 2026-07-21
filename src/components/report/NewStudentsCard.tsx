import { useMemo } from 'react'
import { Users, Loader2, Calendar } from 'lucide-react'
import type { NewStudentReportResponse } from '../../services/reportService'

type Props = {
  data: NewStudentReportResponse | null | undefined
  month: string
  isLoading?: boolean
  onMonthChange: (v: string) => void
}

export function NewStudentsCard({ data, month, isLoading, onMonthChange }: Props) {
  const maxCount = useMemo(() => {
    const weeks = data?.weeks || []
    return Math.max(1, ...weeks.map((w) => w.count))
  }, [data?.weeks])

  const monthLabel = month ? `${month.slice(5)}/${month.slice(0, 4)}` : ''

  return (
    <div className="flex h-full min-h-[480px] flex-col overflow-hidden rounded-2xl border border-[#ededed] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-[#1f1315] sm:text-lg">Học sinh đăng ký mới</h2>
          <p className="mt-0.5 text-xs text-[#5f5e5a] sm:text-sm">Theo tuần · tháng {monthLabel}</p>
        </div>
        <Users className="shrink-0 text-orange-400" size={20} />
      </div>

      <label className="mb-4 flex max-w-xs flex-col gap-1 text-xs text-[#5f5e5a]">
        Tháng xem báo cáo
        <div className="flex items-center gap-2 rounded-lg border border-[#ededed] px-3 py-2">
          <Calendar size={16} className="shrink-0 text-[#5f5e5a]" />
          <input
            type="month"
            value={month}
            onChange={(e) => onMonthChange(e.target.value)}
            className="w-full min-w-0 bg-transparent text-sm font-medium text-[#1f1315] focus:outline-none"
          />
        </div>
      </label>

      {isLoading ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-[#5f5e5a]">
          <Loader2 className="animate-spin text-orange-500" size={24} />
          <span className="text-sm">Đang tải...</span>
        </div>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs text-[#5f5e5a]">Tổng tháng</p>
              <p className="text-3xl font-bold text-[#1f1315]">{data?.total ?? 0}</p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-[#5f5e5a]">So cùng tháng năm trước</p>
              <p
                className={`text-base font-semibold ${
                  (data?.growthComparedLastYearPercent ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {(data?.growthComparedLastYearPercent ?? 0) >= 0 ? '+' : ''}
                {data?.growthComparedLastYearPercent ?? 0}%
              </p>
            </div>
          </div>

          {!data?.weeks?.length ? (
            <p className="flex flex-1 items-center justify-center text-sm text-[#5f5e5a]">Không có dữ liệu</p>
          ) : (
            <div className="flex min-h-[200px] flex-1 items-end gap-2 overflow-x-auto sm:gap-3">
              {data.weeks.map((w) => {
                const h = Math.round((w.count / maxCount) * 100)
                return (
                  <div
                    key={w.weekLabel}
                    className="flex h-full min-w-[48px] flex-1 flex-col items-center justify-end gap-2"
                  >
                    <span className="text-xs font-semibold text-[#1f1315]">{w.count}</span>
                    <div className="flex w-full flex-1 items-end rounded-t-lg bg-orange-50">
                      <div
                        className="w-full rounded-t-lg bg-orange-500 transition-all"
                        style={{ height: `${Math.max(h, w.count > 0 ? 10 : 0)}%` }}
                        title={`${w.weekLabel}: ${w.count}`}
                      />
                    </div>
                    <span className="whitespace-nowrap text-[10px] text-[#5f5e5a] sm:text-[11px]">
                      {w.weekLabel}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default NewStudentsCard