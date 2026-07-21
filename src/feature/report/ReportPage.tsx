import { useEffect, useState } from 'react'
import {
  useAbsenceReport,
  useNewStudentReport,
  useClassProgressReport,
} from '../../hooks/useReport'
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

export default function ReportPage() {
  const initial = defaultRange()
  const [from, setFrom] = useState(initial.from)
  const [to, setTo] = useState(initial.to)
  const [month, setMonth] = useState(currentYearMonth)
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

  const absenceQuery = useAbsenceReport({
    classId: absenceClassId || undefined,
    from,
    to,
  })
  const newStudentQuery = useNewStudentReport({ month })
  const progressQuery = useClassProgressReport({
    classId: progressClassId || undefined,
  })

  return (
    <section className="mx-auto w-full max-w-[1400px] space-y-6 pb-12" aria-label="Báo cáo thống kê">
      <div>
        <h1 className="text-xl font-bold text-[#1f1315] sm:text-2xl">Báo cáo & Thống kê</h1>
      </div>

      {(absenceQuery.error || newStudentQuery.error || progressQuery.error) && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          Một hoặc nhiều báo cáo tải lỗi. Kiểm tra đăng nhập / backend / khoảng ngày (from ≤ to).
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:gap-6 xl:grid-cols-2">
        <AbsenceCard
          data={absenceQuery.data}
          isLoading={absenceQuery.isLoading || absenceQuery.isFetching}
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
          month={month}
          isLoading={newStudentQuery.isLoading || newStudentQuery.isFetching}
          onMonthChange={setMonth}
        />

        <div className="xl:col-span-2">
          <ClassProgressCard
            data={progressQuery.data}
            isLoading={progressQuery.isLoading || progressQuery.isFetching}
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