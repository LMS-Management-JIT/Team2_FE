import { TrendingUp, Loader2 } from 'lucide-react'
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

function progressColor(p: number) {
  if (p >= 80) return 'bg-green-500'
  if (p >= 50) return 'bg-yellow-500'
  return 'bg-red-500'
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
    <div className="flex h-full min-h-[420px] flex-col overflow-hidden rounded-2xl border border-[#ededed] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-[#1f1315] sm:text-lg">Tiến độ hoàn thành khóa học</h2>
          <p className="mt-0.5 truncate text-xs text-[#5f5e5a] sm:text-sm">
            {data ? data.className : 'Chọn lớp để xem'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs text-[#5f5e5a] sm:min-w-[240px]">
            Lớp
            <select
              value={classId}
              onChange={(e) => onClassIdChange(e.target.value)}
              disabled={classesLoading}
              className="w-full min-w-0 rounded-lg border border-[#ededed] px-3 py-2 text-sm text-[#1f1315] focus:outline-none focus:ring-1 focus:ring-orange-400"
            >
              <option value="">— Chọn lớp —</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <TrendingUp className="mt-5 shrink-0 text-green-500" size={20} />
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-[#5f5e5a]">
          <Loader2 className="animate-spin text-orange-500" size={24} />
          <span className="text-sm">Đang tải...</span>
        </div>
      ) : !classId ? (
        <p className="flex flex-1 items-center justify-center text-sm text-[#5f5e5a]">Chọn lớp tiến độ</p>
      ) : !data ? (
        <p className="flex flex-1 items-center justify-center text-sm text-[#5f5e5a]">Không có dữ liệu</p>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-green-50 px-3 py-1.5 font-medium text-green-700">
              Tốt (≥80%): {data.goodCount}
            </span>
            <span className="rounded-full bg-red-50 px-3 py-1.5 font-medium text-red-700">
              Cần quan tâm (&lt;50%): {data.needsAttentionCount}
            </span>
            <span className="rounded-full bg-blue-50 px-3 py-1.5 font-medium text-blue-700">
              100%: {data.perfectCount}
            </span>
            <span className="rounded-full bg-gray-50 px-3 py-1.5 font-medium text-gray-600">
              Tổng HS: {data.totalStudents}
            </span>
          </div>

          {data.students.length === 0 ? (
            <p className="flex flex-1 items-center justify-center text-sm text-[#5f5e5a]">Lớp chưa có học viên</p>
          ) : (
            <ul className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
              {data.students.map((s) => (
                <li key={s.studentId} className="min-w-0">
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                    <span className="truncate font-medium text-[#1f1315]">{s.fullName}</span>
                    <span className="shrink-0 font-semibold text-[#1f1315]">{s.progressPercent}%</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full ${progressColor(s.progressPercent)}`}
                      style={{ width: `${Math.min(100, Math.max(0, s.progressPercent))}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}

export default ClassProgressCard