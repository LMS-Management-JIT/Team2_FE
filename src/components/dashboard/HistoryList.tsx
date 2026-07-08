import { X } from 'lucide-react'
import { useState } from 'react'
import type { HistoryChangeDetail, HistoryResponse } from '../../services/DashboardService'
import { HistoryItem } from './HistoryItem'

type HistoryListProps = {
  histories: HistoryResponse[]
}

type NormalizedChange = {
  fieldName: string
  oldValue: string
  newValue: string
}

export function HistoryList({ histories }: HistoryListProps) {
  const [selectedHistory, setSelectedHistory] = useState<HistoryResponse | null>(null)

  return (
    <section
      className="mt-6 w-full rounded-xl bg-white p-5 shadow-[0px_2px_8px_#0000000f]"
      aria-labelledby="history-title"
    >
      <h2 className="mb-2 text-[14.6px] font-bold text-[#1f1315]" id="history-title">
        Lịch sử
      </h2>
      <div className="grid">
        {histories.map((history) => (
          <HistoryItem item={history} onClick={setSelectedHistory} key={history.id} />
        ))}
      </div>

      {selectedHistory ? (
        <HistoryDetailModal item={selectedHistory} onClose={() => setSelectedHistory(null)} />
      ) : null}
    </section>
  )
}

function HistoryDetailModal({ item, onClose }: { item: HistoryResponse; onClose: () => void }) {
  const changes = normalizeChanges(item.changes)

  return (
    <div className="fixed inset-0 z-50 grid place-items-center px-4">
      <button
        className="absolute inset-0 bg-black/35 transition-colors duration-150 hover:bg-black/40"
        type="button"
        aria-label="Đóng chi tiết lịch sử"
        onClick={onClose}
      />

      <section className="relative z-10 w-full max-w-[560px] rounded-xl bg-white p-5 shadow-[0px_12px_32px_#00000026]">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-[16px] font-bold text-[#1f1315]">Chi tiết lịch sử</h3>
            <p className="mt-1 text-[12.8px] leading-5 text-[#5f5e5a]">
              {item.actorName} {getActionVerb(item.action)} {item.entityType} {item.entityName} lúc {formatHistoryTime(item.createdAt)}
            </p>
          </div>

          <button
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-orange-50 text-orange-600 transition-all duration-150 hover:bg-orange-100 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300"
            type="button"
            aria-label="Đóng popup"
            onClick={onClose}
          >
            <X size={17} />
          </button>
        </div>

        <div>
          <p className="mb-2 text-[12.8px] font-bold text-[#1f1315]">Nội dung thay đổi</p>

          {changes.length > 0 ? (
            <div className="grid gap-2">
              {changes.map((change) => (
                <div className="rounded-lg border border-[#f0f0f0] bg-neutral-50 p-3" key={change.fieldName}>
                  <p className="mb-1 text-[12.8px] font-bold text-[#1f1315]">{formatFieldName(change.fieldName)}</p>
                  <p className="break-words text-[12.8px] leading-5 text-[#5f5e5a]">
                    <span>{change.oldValue || '(trống)'}</span>
                    <span className="px-2 text-orange-500">→</span>
                    <span className="text-[#1f1315]">{change.newValue || '(trống)'}</span>
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-lg bg-neutral-50 p-3 text-[12.8px] text-[#5f5e5a]">
              Không có nội dung thay đổi cụ thể.
            </p>
          )}
        </div>
      </section>
    </div>
  )
}

function normalizeChanges(changes: HistoryResponse['changes']): NormalizedChange[] {
  return Object.entries(changes ?? {})
    .map(([fieldName, change]) => ({
      fieldName,
      oldValue: readChangeValue(change, 'old'),
      newValue: readChangeValue(change, 'new'),
    }))
    .filter((change) => change.oldValue !== '' || change.newValue !== '')
}

function readChangeValue(change: HistoryChangeDetail, type: 'old' | 'new') {
  const value = type === 'old' ? change.old ?? change.oldValue : change.new ?? change.newValue

  return value?.trim() ?? ''
}

function formatFieldName(fieldName: string) {
  return fieldName
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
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
