import type { LucideIcon } from 'lucide-react'

type StatCardProps = {
  id?: string
  label: string
  value: number
  icon: LucideIcon
}

export function StatCard({ id, label, value, icon: Icon }: StatCardProps) {
  return (
    <article id={id} className="flex h-[120px] items-center gap-3.5 rounded-xl bg-white px-5 shadow-[0px_2px_8px_#0000000f]">
      <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-orange-100 text-orange-500" aria-hidden="true">
        <Icon size={21} strokeWidth={2.2} />
      </span>
      <div>
        <p className="mb-1 text-[12.8px] font-normal text-[#5f5e5a]">{label}</p>
        <strong className="block text-[24px] font-bold leading-none text-[#1f1315]">
          {value.toLocaleString('vi-VN')}
        </strong>
      </div>
    </article>
  )
}
