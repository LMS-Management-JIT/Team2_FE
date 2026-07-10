import { BookOpen, ClipboardList, GraduationCap, School, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { HistoryResponse } from '../../services/dashboardService'

type HistoryItemProps = {
  item: HistoryResponse
  onClick: (item: HistoryResponse) => void
}

export function HistoryItem({ item, onClick }: HistoryItemProps) {
  const Icon = getHistoryIcon(item.entityType)

  return (
    <button
      className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-[#f0f0f0] px-0 py-4 text-left transition-all duration-150 last:border-b-0 hover:bg-orange-50/60 active:scale-[0.995] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300 max-sm:grid-cols-[auto_1fr]"
      type="button"
      onClick={() => onClick(item)}
    >
      <span className="grid h-9 w-9 place-items-center rounded-[18px] bg-orange-100 text-orange-500 transition-colors duration-150" aria-hidden="true">
        <Icon size={16} />
      </span>

      <span className="min-w-0 whitespace-normal break-words text-[12.8px] font-normal leading-5 text-[#1f1315]">
        {item.actorName} {getActionVerb(item.action)} {item.entityType} {item.entityName}
      </span>

      <time
        className="text-right text-[11.4px] font-normal text-[#b4b2a9] max-sm:col-start-2 max-sm:text-left"
        dateTime={item.createdAt}
      >
        {formatHistoryTime(item.createdAt)}
      </time>
    </button>
  )
}

function getHistoryIcon(entityType: HistoryResponse['entityType']): LucideIcon {
  const icons: Record<HistoryResponse['entityType'], LucideIcon> = {
    CLASS: School,
    MODULE: BookOpen,
    STUDENT: GraduationCap,
    TEACHER: Users,
  }

  return icons[entityType] ?? ClipboardList
}

function getActionVerb(action: HistoryResponse['action']) {
  const actionVerbs: Record<HistoryResponse['action'], string> = {
    ADD: 'đã tạo',
    UPDATE: 'đã cập nhật',
    DELETE: 'đã xóa',
  }

  return actionVerbs[action]
}

function formatHistoryTime(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '--:--'
  }

  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}
