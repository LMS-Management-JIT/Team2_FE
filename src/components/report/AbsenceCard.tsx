import { useState } from 'react'
import { UserX, ChevronDown, ChevronUp, Loader2 } from 'lucide-react'
import type { ClassAbsenceReportResponse } from '../../services/reportService'
import type { ClassItem } from '../../services/ClassService'

type Props = {
  data: ClassAbsenceReportResponse | null | undefined
  isLoading?: boolean
  classes: ClassItem[]
  classesLoading?: boolean
  classId: string
  from: string
  to: string
  onClassIdChange: (v: string) => void
  onFromChange: (v: string) => void
  onToChange: (v: string) => void
}

function statusBadge(status: string) {
  if (status === 'Vắng phép') return 'bg-blue-100 text-blue-700 border-blue-200'
  return 'bg-red-100 text-red-700 border-red-200'
}

export function AbsenceCard({
  data,
  isLoading,
  classes,
  classesLoading,
  classId,
  from,
  to,
  onClassIdChange,
  onFromChange,
  onToChange,
}: Props) {
  const [expandedStudent, setExpandedStudent] = useState<string | null>(null)

  return (
    <div className="flex h-full min-h-[480px] flex-col overflow-hidden rounded-2xl border border-[#ededed] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-[#1f1315] sm:text-lg">Học viên vắng / vắng phép</h2>
          <p className="mt-0.5 truncate text-xs text-[#5f5e5a] sm:text-sm">
            {data ? data.className : 'Chọn lớp và khoảng ngày'}
          </p>
        </div>
        <UserX className="shrink-0 text-red-400" size={20} />
      </div>

      <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <label className="flex min-w-0 flex-col gap-1 text-xs text-[#5f5e5a]">
          Từ ngày
          <input type="date" value={from} onChange={(e) => onFromChange(e.target.value)}
            className="w-full min-w-0 rounded-lg border border-[#ededed] px-2 py-2 text-sm text-[#1f1315] focus:outline-none focus:ring-1 focus:ring-orange-400" />
        </label>
        <label className="flex min-w-0 flex-col gap-1 text-xs text-[#5f5e5a]">
          Đến ngày
          <input type="date" value={to} min={from} onChange={(e) => onToChange(e.target.value)}
            className="w-full min-w-0 rounded-lg border border-[#ededed] px-2 py-2 text-sm text-[#1f1315] focus:outline-none focus:ring-1 focus:ring-orange-400" />
        </label>
        <label className="flex min-w-0 flex-col gap-1 text-xs text-[#5f5e5a]">
          Lớp
          <select value={classId} onChange={(e) => onClassIdChange(e.target.value)} disabled={classesLoading}
            className="w-full min-w-0 rounded-lg border border-[#ededed] px-2 py-2 text-sm text-[#1f1315] focus:outline-none focus:ring-1 focus:ring-orange-400">
            <option value="">— Chọn lớp —</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
      </div>

      {isLoading ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-[#5f5e5a]">
          <Loader2 className="animate-spin text-orange-500" size={24} />
          <span className="text-sm">Đang tải...</span>
        </div>
      ) : !classId ? (
        <p className="flex flex-1 items-center justify-center text-sm text-[#5f5e5a]">Chọn lớp để xem</p>
      ) : !data ? (
        <p className="flex flex-1 items-center justify-center text-sm text-[#5f5e5a]">Không có dữ liệu</p>
      ) : (
        <>
          <div className="mb-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-red-50 px-3 py-3 sm:px-4">
              <p className="text-xs text-red-600">Tổng lượt vắng</p>
              <p className="mt-1 text-xl font-bold text-red-700 sm:text-2xl">{data.totalAbsences}</p>
            </div>
            <div className="rounded-xl bg-orange-50 px-3 py-3 sm:px-4">
              <p className="text-xs text-orange-600">Số HS nghỉ</p>
              <p className="mt-1 text-xl font-bold text-orange-700 sm:text-2xl">{data.totalStudentsAbsent}</p>
            </div>
          </div>
          {data.students.length === 0 ? (
            <p className="flex flex-1 items-center justify-center text-sm text-[#5f5e5a]">
              Không có học viên vắng trong khoảng thời gian này
            </p>
          ) : (
            <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
              {data.students.map((s) => {
                const open = expandedStudent === s.studentId
                return (
                  <li key={s.studentId} className="rounded-xl border border-[#f0f0f0]">
                    <button type="button" onClick={() => setExpandedStudent(open ? null : s.studentId)}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left hover:bg-orange-50/60 sm:px-4 sm:py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#1f1315]">{s.fullName}</p>
                        <p className="text-xs text-[#5f5e5a]">{s.absenceCount} buổi</p>
                      </div>
                      {open ? <ChevronUp size={16} className="shrink-0" /> : <ChevronDown size={16} className="shrink-0" />}
                    </button>
                    {open && (
                      <div className="space-y-2 border-t border-[#f0f0f0] bg-[#fafafa] px-3 py-2 sm:px-4 sm:py-3">
                        {s.details.map((d, idx) => (
                          <div key={`${d.sessionId}-${idx}`} className="text-xs">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`rounded-full border px-2 py-0.5 font-medium ${statusBadge(d.status)}`}>{d.status}</span>
                              <span className="break-all text-[#5f5e5a]">{d.sessionTitle} · {d.sessionDate}</span>
                            </div>
                            {d.note ? <p className="mt-1 break-words text-[#5f5e5a]">Ghi chú: {d.note}</p> : null}
                          </div>
                        ))}
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}
    </div>
  )
}

export default AbsenceCard