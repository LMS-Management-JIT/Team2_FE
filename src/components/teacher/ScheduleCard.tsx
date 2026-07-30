import { Package, Presentation, MapPin } from 'lucide-react'

interface ScheduleCardProps {
  time: string
  day: string
  title: string
  desc: string
  footerText: string
  isAnnouncement?: boolean
  onActionClick?: () => void
}

export function ScheduleCard({
  time,
  day,
  title,
  desc,
  footerText,
  isAnnouncement = false,
  // onActionClick
}: ScheduleCardProps) {
  return (
    <div
      onClick={onActionClick}
      className={[
        'relative rounded-xl border border-amber-400/60 bg-white p-5 shadow-sm transition-shadow',
        onActionClick ? 'cursor-pointer hover:shadow-md' : 'hover:shadow-md',
      ].join(' ')}
    >
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-medium text-gray-400">
          <Package size={16} className="text-orange-400" />
          <span>{time}</span>
          <span className="text-gray-300">|</span>
          <span>{day}</span>
        </div>
      </div>

      {/* Body */}
      <div className="mb-4">
        <h3 className="mb-1 text-lg font-bold text-gray-800">{title}</h3>
        <p className="line-clamp-2 text-sm text-gray-500">{desc}</p>
      </div>

      {/* Footer */}
      <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
        {isAnnouncement ? <Presentation size={16} /> : <MapPin size={16} />}
        <span className="truncate">{footerText}</span>
      </div>
    </div>
  )
}