import { useMemo } from 'react'
import { Users, Loader2, Calendar, TrendingUp, TrendingDown, BarChart3 } from 'lucide-react'
import type {
  NewStudentReportResponse,
  NewStudentCompareMode,
  NewStudentPeriodType,
} from '../../services/reportService'

type Props = {
  data: NewStudentReportResponse | null | undefined
  periodType: NewStudentPeriodType
  current: string
  compareMode: NewStudentCompareMode
  comparePeriod: string
  isLoading?: boolean
  onPeriodTypeChange: (v: NewStudentPeriodType) => void
  onCurrentChange: (v: string) => void
  onCompareModeChange: (v: NewStudentCompareMode) => void
  onComparePeriodChange: (v: string) => void
}

const controlClass =
  'w-full min-w-0 rounded-lg border border-[#e5e5e5] bg-white px-3 py-2 text-sm font-medium text-[#1f1315] transition-colors hover:border-[#d6d6d6] focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-400/25'

export function NewStudentsCard({
  data,
  periodType,
  current,
  compareMode,
  comparePeriod,
  isLoading,
  onPeriodTypeChange,
  onCurrentChange,
  onCompareModeChange,
  onComparePeriodChange,
}: Props) {
  const maxCount = useMemo(() => {
    const buckets = data?.currentBuckets || []
    return Math.max(1, ...buckets.map((b) => b.count))
  }, [data?.currentBuckets])

  const maxComparePeriod = useMemo(() => {
    if (periodType === 'YEAR') {
      const year = Number(current)
      return Number.isFinite(year) ? String(year - 1) : undefined
    }
    const match = /^(\d{4})-(\d{2})$/.exec(current)
    if (!match) return undefined
    const year = Number(match[1])
    const monthIndex = Number(match[2]) - 1
    const prev = new Date(year, monthIndex - 1, 1)
    return `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`
  }, [periodType, current])

  const growth = data?.growthPercent ?? 0
  const isUp = growth >= 0
  const compareLabel =
    compareMode === 'PREVIOUS'
      ? periodType === 'MONTH'
        ? 'So với tháng trước'
        : 'So với năm trước'
      : `So với ${data?.compareLabel ?? ''}`

  return (
    <div className="flex h-full min-h-[520px] flex-col overflow-hidden rounded-2xl border border-[#ececec] bg-white shadow-[0_1px_2px_rgba(16,15,14,0.04),0_8px_24px_-16px_rgba(16,15,14,0.18)]">
      <div className="flex items-center gap-3 border-b border-[#f2f2f2] px-5 py-4 sm:px-6 sm:py-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
          <Users size={20} />
        </span>
        <div className="min-w-0">
          <h2 className="truncate text-base font-bold text-[#1f1315] sm:text-[17px]">
            Học sinh đăng ký mới
          </h2>
          <p className="mt-0.5 truncate text-xs text-[#8a8880] sm:text-sm">
            {periodType === 'MONTH' ? 'Theo tuần' : 'Theo tháng'} · {data?.currentLabel ?? ''}
          </p>
        </div>
      </div>

      <div className="border-b border-[#f2f2f2] bg-[#fcfcfc] px-5 py-4 sm:px-6">
        <div
          className={`grid grid-cols-1 gap-2.5 sm:grid-cols-3 ${
            compareMode === 'CUSTOM' ? 'lg:grid-cols-4' : ''
          }`}
        >
          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wide text-[#8a8880]">
              Đơn vị thời gian
            </span>
            <select
              value={periodType}
              onChange={(e) => onPeriodTypeChange(e.target.value as NewStudentPeriodType)}
              className={controlClass}
            >
              <option value="MONTH">Tháng</option>
              <option value="YEAR">Năm</option>
            </select>
          </label>

          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wide text-[#8a8880]">
              {periodType === 'MONTH' ? 'Tháng xem báo cáo' : 'Năm xem báo cáo'}
            </span>
            <div className={`flex items-center gap-2 ${controlClass} focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-400/25`}>
              <Calendar size={15} className="shrink-0 text-[#a8a6a0]" />
              {periodType === 'MONTH' ? (
                <input
                  type="month"
                  value={current}
                  onChange={(e) => onCurrentChange(e.target.value)}
                  className="w-full min-w-0 bg-transparent text-sm font-medium text-[#1f1315] focus:outline-none"
                />
              ) : (
                <input
                  type="number"
                  value={current}
                  onChange={(e) => onCurrentChange(e.target.value)}
                  className="w-full min-w-0 bg-transparent text-sm font-medium text-[#1f1315] focus:outline-none"
                />
              )}
            </div>
          </label>

          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wide text-[#8a8880]">
              So sánh với
            </span>
            <select
              value={compareMode}
              onChange={(e) => onCompareModeChange(e.target.value as NewStudentCompareMode)}
              className={controlClass}
            >
              <option value="PREVIOUS">{periodType === 'MONTH' ? 'Tháng trước' : 'Năm trước'}</option>
              <option value="CUSTOM">Tùy chọn</option>
            </select>
          </label>

          {compareMode === 'CUSTOM' && (
            <label className="flex min-w-0 flex-col gap-1.5">
              <span
                className="truncate text-[11px] font-medium uppercase tracking-wide text-[#8a8880]"
                title={
                  periodType === 'MONTH'
                    ? 'Chọn tháng so sánh (trước tháng hiện tại)'
                    : 'Chọn năm so sánh (trước năm hiện tại)'
                }
              >
                {periodType === 'MONTH' ? 'Tháng so sánh' : 'Năm so sánh'}
              </span>
              <div className={`flex items-center gap-2 ${controlClass} focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-400/25`}>
                <Calendar size={15} className="shrink-0 text-[#a8a6a0]" />
                {periodType === 'MONTH' ? (
                  <input
                    type="month"
                    value={comparePeriod}
                    max={maxComparePeriod}
                    onChange={(e) => onComparePeriodChange(e.target.value)}
                    className="w-full min-w-0 bg-transparent text-sm font-medium text-[#1f1315] focus:outline-none"
                  />
                ) : (
                  <input
                    type="number"
                    value={comparePeriod}
                    max={maxComparePeriod}
                    onChange={(e) => onComparePeriodChange(e.target.value)}
                    className="w-full min-w-0 bg-transparent text-sm font-medium text-[#1f1315] focus:outline-none"
                  />
                )}
              </div>
            </label>
          )}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col p-5 sm:p-6">
        {isLoading ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2.5 text-[#5f5e5a]">
            <Loader2 className="animate-spin text-orange-500" size={26} />
            <span className="text-sm">Đang tải...</span>
          </div>
        ) : (
          <>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f0f0f0] bg-[#fbfbfb] px-4 py-3.5">
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wide text-[#8a8880]">
                  Tổng {data?.currentLabel ?? ''}
                </p>
                <p className="mt-1 text-3xl font-bold leading-none text-[#1f1315]">
                  {data?.currentTotal ?? 0}
                </p>
              </div>
              <div className="min-w-0 text-left sm:text-right">
                <p className="truncate text-[11px] font-medium uppercase tracking-wide text-[#8a8880]">
                  {compareLabel}
                </p>
                <div className="mt-1 flex items-center gap-2 sm:justify-end">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-semibold ${
                      isUp ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {isUp ? '+' : ''}
                    {growth}%
                  </span>
                  <span className="text-sm text-[#8a8880]">({data?.compareTotal ?? 0})</span>
                </div>
              </div>
            </div>

            {!data?.currentBuckets?.length ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2.5 text-center">
                <span className="flex size-11 items-center justify-center rounded-full bg-[#f5f5f4] text-[#a8a6a0]">
                  <BarChart3 size={22} />
                </span>
                <p className="text-sm font-medium text-[#5f5e5a]">Không có dữ liệu</p>
              </div>
            ) : (
              <div className="flex min-h-[220px] flex-1 gap-3">
                {/* Trục giá trị */}
                <div className="flex w-8 shrink-0 flex-col justify-between pb-6 text-right text-[10px] text-[#a8a6a0]">
                  <span>{maxCount}</span>
                  <span>{Math.round(maxCount / 2)}</span>
                  <span>0</span>
                </div>

                {/* Vùng vẽ với đường lưới ngang */}
                <div className="relative min-w-0 flex-1">
                  <div className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between">
                    <div className="border-t border-dashed border-[#efeeec]" />
                    <div className="border-t border-dashed border-[#efeeec]" />
                    <div className="border-t border-[#e8e7e4]" />
                  </div>

                  <div className="relative flex h-full items-end gap-2 overflow-x-auto sm:gap-3">
                    {data.currentBuckets.map((b) => {
                      const h = Math.round((b.count / maxCount) * 100)
                      const isPeak = b.count === maxCount && b.count > 0
                      return (
                        <div
                          key={b.bucketLabel}
                          className="group flex h-full min-w-[44px] flex-1 flex-col items-center justify-end gap-1.5"
                          title={`${b.bucketLabel}: ${b.count}`}
                        >
                          <span
                            className={`text-xs font-semibold transition-colors ${
                              isPeak ? 'text-orange-600' : 'text-[#5f5e5a]'
                            }`}
                          >
                            {b.count}
                          </span>
                          <div className="flex w-full flex-1 items-end">
                            <div
                              className={`w-full rounded-t-md transition-all duration-300 group-hover:opacity-90 ${
                                isPeak ? 'bg-orange-500' : 'bg-orange-300'
                              }`}
                              style={{ height: `${Math.max(h, b.count > 0 ? 10 : 0)}%` }}
                            />
                          </div>
                          <span className="h-6 whitespace-nowrap pt-1 text-[10px] text-[#8a8880] sm:text-[11px]">
                            {b.bucketLabel}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default NewStudentsCard
