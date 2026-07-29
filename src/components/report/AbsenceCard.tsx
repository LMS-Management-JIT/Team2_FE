import { useEffect, useState } from 'react'
import { UserX, X, Loader2, ChevronRight, CalendarDays, Inbox, StickyNote } from 'lucide-react'
import type { ClassAbsenceReportResponse, StudentAbsence } from '../../services/reportService'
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

const controlClass =
  'w-full min-w-0 rounded-lg border border-[#e5e5e5] bg-white px-3 py-2 text-sm text-[#1f1315] transition-colors hover:border-[#d6d6d6] focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-400/25'

function statusBadge(status: string) {
  if (status === 'Vắng phép') return 'bg-blue-50 text-blue-700 border-blue-200'
  return 'bg-red-50 text-red-700 border-red-200'
}

/** Tô đậm dần theo số buổi vắng để dễ nhận ra trường hợp cần chú ý. */
function severity(count: number) {
  if (count >= 5) return { chip: 'bg-red-100 text-red-700', avatar: 'bg-red-100 text-red-600' }
  if (count >= 3) return { chip: 'bg-orange-100 text-orange-700', avatar: 'bg-orange-100 text-orange-600' }
  return { chip: 'bg-gray-100 text-gray-600', avatar: 'bg-gray-100 text-gray-500' }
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

function StudentAbsenceModal({ student, onClose }: { student: StudentAbsence; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const s = severity(student.absenceCount)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Chi tiết vắng của ${student.fullName}`}
        className="relative flex max-h-[80vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#f2f2f2] px-5 py-4 sm:px-6">
          <span
            className={`flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${s.avatar}`}
          >
            {initials(student.fullName)}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-base font-bold text-[#1f1315] sm:text-lg">{student.fullName}</h3>
            <p className="mt-0.5 text-xs text-[#8a8880] sm:text-sm">
              {student.absenceCount} buổi vắng · {student.details.length} bản ghi
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-[#8a8880] transition-colors hover:bg-[#f5f5f4] hover:text-red-500"
          >
            <X size={18} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-5 py-4 sm:px-6">
          {student.details.map((d, idx) => (
            <div
              key={`${d.sessionId}-${idx}`}
              className="rounded-xl border border-[#f0f0f0] bg-[#fbfbfb] px-3.5 py-3 text-xs transition-colors hover:border-[#e5e5e5] sm:px-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusBadge(d.status)}`}
                >
                  {d.status}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-[#8a8880]">
                  <CalendarDays size={12} />
                  {d.sessionDate}
                </span>
              </div>
              <p className="mt-1.5 break-words text-sm font-medium text-[#1f1315]">{d.sessionTitle}</p>
              {d.note ? (
                <p className="mt-1.5 flex items-start gap-1.5 break-words text-[#5f5e5a]">
                  <StickyNote size={12} className="mt-0.5 shrink-0 text-[#a8a6a0]" />
                  <span>{d.note}</span>
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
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
  const [selectedStudent, setSelectedStudent] = useState<StudentAbsence | null>(null)

  return (
    <div className="flex h-[600px] flex-col overflow-hidden rounded-2xl border border-[#ececec] bg-white shadow-[0_1px_2px_rgba(16,15,14,0.04),0_8px_24px_-16px_rgba(16,15,14,0.18)]">
      <div className="flex items-center gap-3 border-b border-[#f2f2f2] px-5 py-4 sm:px-6 sm:py-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
          <UserX size={20} />
        </span>
        <div className="min-w-0">
          <h2 className="truncate text-base font-bold text-[#1f1315] sm:text-[17px]">
            Học viên vắng / vắng phép
          </h2>
          <p className="mt-0.5 truncate text-xs text-[#8a8880] sm:text-sm">
            {data ? data.className : 'Chọn lớp và khoảng ngày'}
          </p>
        </div>
      </div>

      <div className="border-b border-[#f2f2f2] bg-[#fcfcfc] px-5 py-4 sm:px-6">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wide text-[#8a8880]">Từ ngày</span>
            <input
              type="date"
              value={from}
              onChange={(e) => onFromChange(e.target.value)}
              className={controlClass}
            />
          </label>
          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wide text-[#8a8880]">Đến ngày</span>
            <input
              type="date"
              value={to}
              min={from}
              onChange={(e) => onToChange(e.target.value)}
              className={controlClass}
            />
          </label>
          <label className="flex min-w-0 flex-col gap-1.5">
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
              <UserX size={22} />
            </span>
            <p className="text-sm font-medium text-[#5f5e5a]">Chọn lớp để xem</p>
            <p className="max-w-xs text-xs text-[#8a8880]">
              Chọn một lớp ở thanh bộ lọc phía trên để hiển thị danh sách vắng.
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
            <div className="mb-4 grid grid-cols-1 gap-3">
              <div className="rounded-xl border border-red-100 bg-red-50 px-3.5 py-3">
                <p className="text-[11px] font-medium text-red-600">Tổng lượt vắng</p>
                <p className="mt-1 text-xl font-bold leading-none text-red-700 sm:text-2xl">
                  {data.totalAbsences}
                </p>
              </div>
              <div className="hidden rounded-xl border border-orange-100 bg-orange-50 px-3.5 py-3">
                <p className="text-[11px] font-medium text-orange-600">Số HS nghỉ</p>
                <p className="mt-1 text-xl font-bold leading-none text-orange-700 sm:text-2xl">
                  {data.totalStudentsAbsent}
                </p>
              </div>
            </div>

            {data.students.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2.5 text-center">
                <span className="flex size-11 items-center justify-center rounded-full bg-green-50 text-green-500">
                  <Inbox size={22} />
                </span>
                <p className="text-sm font-medium text-[#5f5e5a]">
                  Không có học viên vắng trong khoảng thời gian này
                </p>
              </div>
            ) : (
              <>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-[#8a8880]">
                    Danh sách học viên
                  </p>
                  <p className="text-[11px] text-[#a8a6a0]">Bấm để xem chi tiết</p>
                </div>
                <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
                  {data.students.map((s) => {
                    const sv = severity(s.absenceCount)
                    return (
                      <li key={s.studentId}>
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(s)}
                          className="group flex w-full items-center gap-3 rounded-xl border border-[#f0f0f0] px-3 py-2.5 text-left transition-all hover:border-orange-200 hover:bg-orange-50/50 sm:px-3.5"
                        >
                          <span
                            className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${sv.avatar}`}
                          >
                            {initials(s.fullName)}
                          </span>
                          <p className="min-w-0 flex-1 truncate text-sm font-medium text-[#1f1315]">
                            {s.fullName}
                          </p>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${sv.chip}`}
                          >
                            {s.absenceCount} buổi
                          </span>
                          <ChevronRight
                            size={16}
                            className="shrink-0 text-[#c9c7c1] transition-colors group-hover:text-orange-500"
                          />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </>
            )}
          </>
        )}
      </div>

      {selectedStudent && (
        <StudentAbsenceModal student={selectedStudent} onClose={() => setSelectedStudent(null)} />
      )}
    </div>
  )
}

export default AbsenceCard
