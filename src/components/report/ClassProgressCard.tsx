import { TrendingUp, Loader2, Users, Inbox } from 'lucide-react'
import type { ClassProgressReportResponse } from '../../services/reportService'
import type { ClassItem } from '../../services/ClassService'

type Props = {
  data: ClassProgressReportResponse | null | undefined
  isLoading?: boolean
  classes: ClassItem[]
  classesLoading?: boolean
  classId: string
  onClassIdChange: (v: string) => void
}

const controlClass =
  'w-full min-w-0 rounded-lg border border-[#e5e5e5] bg-white px-3 py-2 text-sm text-[#1f1315] transition-colors hover:border-[#d6d6d6] focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-400/25'

function progressColor(p: number) {
  if (p >= 80) return 'bg-green-500'
  if (p >= 50) return 'bg-yellow-500'
  return 'bg-red-500'
}

function progressAvatar(p: number) {
  if (p >= 80) return 'bg-green-100 text-green-600'
  if (p >= 50) return 'bg-yellow-100 text-yellow-700'
  return 'bg-red-100 text-red-600'
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return (
    parts
      .slice(-2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || '?'
  )
}

export function ClassProgressCard({
  data,
  isLoading,
  classes,
  classesLoading,
  classId,
  onClassIdChange,
}: Props) {
  return (
    <div className="flex h-full min-h-[460px] flex-col overflow-hidden rounded-2xl border border-[#ececec] bg-white shadow-[0_1px_2px_rgba(16,15,14,0.04),0_8px_24px_-16px_rgba(16,15,14,0.18)]">
      <div className="flex flex-col gap-3 border-b border-[#f2f2f2] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-600">
            <TrendingUp size={20} />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-[#1f1315] sm:text-[17px]">
              Tiến độ hoàn thành khóa học
            </h2>
            <p className="mt-0.5 truncate text-xs text-[#8a8880] sm:text-sm">
              {data ? data.className : 'Chọn lớp để xem'}
            </p>
          </div>
        </div>

        <label className="flex min-w-0 flex-col gap-1.5 sm:w-[260px]">
          <span className="text-[11px] font-medium uppercase tracking-wide text-[#8a8880]">Lớp</span>
          <select
            value={classId}
            onChange={(e) => onClassIdChange(e.target.value)}
            disabled={classesLoading}
            className={`${controlClass} disabled:cursor-not-allowed disabled:bg-[#f5f5f4] disabled:text-[#a8a6a0]`}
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

      <div className="flex min-h-0 flex-1 flex-col p-5 sm:p-6">
        {isLoading ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2.5 text-[#5f5e5a]">
            <Loader2 className="animate-spin text-orange-500" size={26} />
            <span className="text-sm">Đang tải...</span>
          </div>
        ) : !classId ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2.5 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-[#f5f5f4] text-[#a8a6a0]">
              <TrendingUp size={22} />
            </span>
            <p className="text-sm font-medium text-[#5f5e5a]">Chọn lớp tiến độ</p>
            <p className="max-w-xs text-xs text-[#8a8880]">
              Chọn một lớp để xem tiến độ hoàn thành của từng học viên.
            </p>
          </div>
        ) : !data ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2.5 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-[#f5f5f4] text-[#a8a6a0]">
              <Inbox size={22} />
            </span>
            <p className="text-sm font-medium text-[#5f5e5a]">Không có dữ liệu</p>
          </div>
        ) : (
          <>
            <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-xl border border-green-100 bg-green-50 px-3.5 py-3">
                <p className="text-[11px] font-medium text-green-600">Tốt (≥80%)</p>
                <p className="mt-1 text-xl font-bold leading-none text-green-700 sm:text-2xl">
                  {data.goodCount}
                </p>
              </div>
              <div className="rounded-xl border border-red-100 bg-red-50 px-3.5 py-3">
                <p className="text-[11px] font-medium text-red-600">Cần quan tâm (&lt;50%)</p>
                <p className="mt-1 text-xl font-bold leading-none text-red-700 sm:text-2xl">
                  {data.needsAttentionCount}
                </p>
              </div>
              <div className="rounded-xl border border-blue-100 bg-blue-50 px-3.5 py-3">
                <p className="text-[11px] font-medium text-blue-600">Hoàn thành 100%</p>
                <p className="mt-1 text-xl font-bold leading-none text-blue-700 sm:text-2xl">
                  {data.perfectCount}
                </p>
              </div>
              <div className="rounded-xl border border-[#ececec] bg-[#fafafa] px-3.5 py-3">
                <p className="text-[11px] font-medium text-[#8a8880]">Tổng học viên</p>
                <p className="mt-1 text-xl font-bold leading-none text-[#1f1315] sm:text-2xl">
                  {data.totalStudents}
                </p>
              </div>
            </div>

            {data.students.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2.5 text-center">
                <span className="flex size-11 items-center justify-center rounded-full bg-[#f5f5f4] text-[#a8a6a0]">
                  <Users size={22} />
                </span>
                <p className="text-sm font-medium text-[#5f5e5a]">Lớp chưa có học viên</p>
              </div>
            ) : (
              <>
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-[#8a8880]">
                    Tiến độ từng học viên
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#8a8880]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-green-500" /> ≥80%
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-yellow-500" /> 50–79%
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-red-500" /> &lt;50%
                    </span>
                  </div>
                </div>

                <ul className="grid min-h-0 flex-1 auto-rows-min grid-cols-1 gap-x-6 gap-y-3 overflow-y-auto pr-1 lg:grid-cols-2 2xl:grid-cols-3">
                  {data.students.map((s) => (
                    <li
                      key={s.studentId}
                      className="flex min-w-0 items-center gap-3 rounded-xl border border-[#f0f0f0] px-3 py-2.5 transition-colors hover:border-[#e2e2e2] hover:bg-[#fbfbfb]"
                    >
                      <span
                        className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${progressAvatar(
                          s.progressPercent,
                        )}`}
                      >
                        {initials(s.fullName)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                          <span className="truncate font-medium text-[#1f1315]">{s.fullName}</span>
                          <span className="shrink-0 text-xs font-semibold tabular-nums text-[#5f5e5a]">
                            {s.progressPercent}%
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-[#f0efed]">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${progressColor(
                              s.progressPercent,
                            )}`}
                            style={{ width: `${Math.min(100, Math.max(0, s.progressPercent))}%` }}
                          />
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default ClassProgressCard
