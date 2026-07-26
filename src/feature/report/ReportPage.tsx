import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, BarChart3, Loader2, TrendingUp, UserPlus, UserX } from 'lucide-react'
import {
  useAbsenceReport,
  useNewStudentReport,
  useClassProgressReport,
} from '../../hooks/useReport'
import type { NewStudentCompareMode, NewStudentPeriodType } from '../../services/reportService'
import { classService, type ClassItem } from '../../services/ClassService'
import { AbsenceCard } from '../../components/report/AbsenceCard'
import { NewStudentsCard } from '../../components/report/NewStudentsCard'
import { ClassProgressCard } from '../../components/report/ClassProgressCard'

function pad(n: number) {
  return String(n).padStart(2, '0')
}

function currentYearMonth() {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

function defaultRange() {
  const d = new Date()
  const y = d.getFullYear()
  const m = d.getMonth()
  const from = `${y}-${pad(m + 1)}-01`
  const last = new Date(y, m + 1, 0).getDate()
  const to = `${y}-${pad(m + 1)}-${pad(last)}`
  return { from, to }
}

/** Ô tổng quan nhỏ ở đầu trang, chỉ hiển thị lại dữ liệu đã tải từ 3 báo cáo bên dưới. */
function OverviewTile({
  label,
  value,
  hint,
  icon: Icon,
  accent,
  loading,
}: {
  label: string
  value: string | number
  hint?: string
  icon: typeof UserX
  accent: 'red' | 'orange' | 'green'
  loading?: boolean
}) {
  const accents = {
    red: 'bg-red-100 text-red-600',
    orange: 'bg-orange-100 text-orange-600',
    green: 'bg-green-100 text-green-600',
  } as const

  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-[#ececec] bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(16,15,14,0.04)]">
      <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${accents[accent]}`}>
        <Icon size={20} />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[11px] font-medium uppercase tracking-wide text-[#8a8880]">{label}</p>
        {loading ? (
          <Loader2 className="mt-1.5 animate-spin text-[#c9c7c1]" size={18} />
        ) : (
          <p className="mt-0.5 text-2xl font-bold leading-none text-[#1f1315]">{value}</p>
        )}
        {hint && !loading ? <p className="mt-1 truncate text-[11px] text-[#a8a6a0]">{hint}</p> : null}
      </div>
    </div>
  )
}

export default function ReportPage() {
  const initial = defaultRange()
  const [from, setFrom] = useState(initial.from)
  const [to, setTo] = useState(initial.to)
  const [newStudentPeriodType, setNewStudentPeriodType] = useState<NewStudentPeriodType>('MONTH')
  const [newStudentCurrent, setNewStudentCurrent] = useState(currentYearMonth)
  const [newStudentCompareMode, setNewStudentCompareMode] = useState<NewStudentCompareMode>('PREVIOUS')
  const [newStudentComparePeriod, setNewStudentComparePeriod] = useState('')
  const [absenceClassId, setAbsenceClassId] = useState('')
  const [progressClassId, setProgressClassId] = useState('')
  const [classes, setClasses] = useState<ClassItem[]>([])
  const [classesLoading, setClassesLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setClassesLoading(true)
      try {
        const res = await classService.getAllClasses({ page: 1, size: 100, status: 'ACTIVE' })
        if (cancelled) return
        const items = res.items || []
        setClasses(items)
        if (items.length > 0) {
          setAbsenceClassId((prev) => prev || items[0].id)
          setProgressClassId((prev) => prev || items[0].id)
        }
      } catch (e) {
        console.error('Lỗi tải danh sách lớp:', e)
        if (!cancelled) setClasses([])
      } finally {
        if (!cancelled) setClassesLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const handleFromChange = (v: string) => {
    setFrom(v)
    if (v && to && v > to) setTo(v)
  }

  const handleNewStudentPeriodTypeChange = (v: NewStudentPeriodType) => {
    setNewStudentPeriodType(v)
    setNewStudentCurrent(v === 'MONTH' ? currentYearMonth() : String(new Date().getFullYear()))
    setNewStudentComparePeriod('')
  }

  const absenceQuery = useAbsenceReport({
    classId: absenceClassId || undefined,
    from,
    to,
  })
  const newStudentQuery = useNewStudentReport({
    periodType: newStudentPeriodType,
    current: newStudentCurrent,
    compareMode: newStudentCompareMode,
    comparePeriod: newStudentComparePeriod || undefined,
  })
  const progressQuery = useClassProgressReport({
    classId: progressClassId || undefined,
  })

  const absenceLoading = absenceQuery.isLoading || absenceQuery.isFetching
  const newStudentLoading = newStudentQuery.isLoading || newStudentQuery.isFetching
  const progressLoading = progressQuery.isLoading || progressQuery.isFetching

  const averageProgress = useMemo(() => {
    const students = progressQuery.data?.students ?? []
    if (students.length === 0) return 0
    const sum = students.reduce((acc, s) => acc + s.progressPercent, 0)
    return Math.round(sum / students.length)
  }, [progressQuery.data])

  const growth = newStudentQuery.data?.growthPercent ?? 0

  return (
    <section className="mx-auto w-full max-w-[1400px] space-y-5 pb-12" aria-label="Báo cáo thống kê">
      <header className="flex flex-wrap items-center gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
          <BarChart3 size={22} />
        </span>
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-[#1f1315] sm:text-2xl">Báo cáo &amp; Thống kê</h1>
          <p className="mt-0.5 text-xs text-[#8a8880] sm:text-sm">
            Theo dõi tình hình chuyên cần, tuyển sinh và tiến độ học tập theo từng lớp.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <OverviewTile
          label="Tổng lượt vắng"
          value={absenceQuery.data?.totalAbsences ?? 0}
          hint={absenceQuery.data ? `${absenceQuery.data.className} · ${from} → ${to}` : undefined}
          icon={UserX}
          accent="red"
          loading={absenceLoading}
        />
        <OverviewTile
          label="Học viên đăng ký mới"
          value={newStudentQuery.data?.currentTotal ?? 0}
          hint={
            newStudentQuery.data
              ? `${newStudentQuery.data.currentLabel} · ${growth >= 0 ? '+' : ''}${growth}% so với kỳ trước`
              : undefined
          }
          icon={UserPlus}
          accent="orange"
          loading={newStudentLoading}
        />
        <OverviewTile
          label="Tiến độ trung bình"
          value={`${averageProgress}%`}
          hint={
            progressQuery.data
              ? `${progressQuery.data.className} · ${progressQuery.data.totalStudents} học viên`
              : undefined
          }
          icon={TrendingUp}
          accent="green"
          loading={progressLoading}
        />
      </div>

      {(absenceQuery.error || newStudentQuery.error || progressQuery.error) && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-500" />
          <div>
            <p className="font-semibold">Một hoặc nhiều báo cáo tải lỗi</p>
            <p className="mt-0.5 text-red-600">
              Kiểm tra đăng nhập / backend / khoảng ngày (từ ngày ≤ đến ngày).
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:gap-5 xl:grid-cols-2">
        <AbsenceCard
          data={absenceQuery.data}
          isLoading={absenceLoading}
          classes={classes}
          classesLoading={classesLoading}
          classId={absenceClassId}
          from={from}
          to={to}
          onClassIdChange={setAbsenceClassId}
          onFromChange={handleFromChange}
          onToChange={setTo}
        />

        <NewStudentsCard
          data={newStudentQuery.data}
          periodType={newStudentPeriodType}
          current={newStudentCurrent}
          compareMode={newStudentCompareMode}
          comparePeriod={newStudentComparePeriod}
          isLoading={newStudentLoading}
          onPeriodTypeChange={handleNewStudentPeriodTypeChange}
          onCurrentChange={setNewStudentCurrent}
          onCompareModeChange={setNewStudentCompareMode}
          onComparePeriodChange={setNewStudentComparePeriod}
        />

        <div className="xl:col-span-2">
          <ClassProgressCard
            data={progressQuery.data}
            isLoading={progressLoading}
            classes={classes}
            classesLoading={classesLoading}
            classId={progressClassId}
            onClassIdChange={setProgressClassId}
          />
        </div>
      </div>
    </section>
  )
}
