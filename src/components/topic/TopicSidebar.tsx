import React from 'react';
import { BookOpen, Clock, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { TopicResponse } from '../../services/topicService';
import { cn } from '../../utils/cn';
import { formatDuration } from '../../utils/formatDuration';
import MiniPagination from '../common/MiniPagination';

interface TopicSidebarProps {
  topics: TopicResponse[];
  selectedTopicId: string | null;
  search: string;
  isLoading: boolean;
  currentPage: number;
  totalPages: number;
  onSearchChange: (value: string) => void;
  onSelect: (topic: TopicResponse) => void;
  onCreate: () => void;
  onEdit: (topic: TopicResponse) => void;
  onDelete: (topic: TopicResponse) => void;
  onPageChange: (page: number) => void;
}

const SkeletonCard = () => (
  <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-3.5">
    <div className="mb-2 h-4 w-3/4 rounded bg-slate-200" />
    <div className="mb-2 h-3 w-1/2 rounded bg-slate-100" />
    <div className="h-5 w-16 rounded-full bg-slate-100" />
  </div>
);

const TopicSidebar: React.FC<TopicSidebarProps> = ({
  topics,
  selectedTopicId,
  search,
  isLoading,
  currentPage,
  totalPages,
  onSearchChange,
  onSelect,
  onCreate,
  onEdit,
  onDelete,
  onPageChange,
}) => (
  <aside className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm lg:w-[280px] lg:shrink-0">
    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
      <h2 className="text-base font-semibold tracking-tight text-slate-900">Chủ đề</h2>
      <button
        type="button"
        onClick={onCreate}
        className="inline-flex items-center gap-1 rounded-xl bg-[#F97316] px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-orange-600 active:scale-[0.98]"
      >
        <Plus size={14} strokeWidth={2.5} />
        Tạo mới
      </button>
    </div>

    <div className="border-b border-slate-100 p-3">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          size={15}
        />
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm kiếm chủ đề..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-300 focus:bg-white focus:ring-2 focus:ring-orange-100"
        />
      </div>
    </div>

    <div className="flex-1 space-y-2 overflow-y-auto p-3">
      {isLoading &&
        Array.from({ length: 4 }, (_, i) => <SkeletonCard key={i} />)}

      {!isLoading && topics.length === 0 && (
        <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <BookOpen size={22} />
          </div>
          <p className="text-sm font-medium text-slate-600">Không tìm thấy chủ đề nào</p>
          <p className="mt-1 text-xs text-slate-400">Tạo một chủ đề để bắt đầu</p>
        </div>
      )}

      {!isLoading &&
        topics.map((topic) => {
          const selected = topic.id === selectedTopicId;
          return (
            <div
              key={topic.id}
              className={cn(
                'group relative rounded-2xl border transition-all duration-200',
                selected
                  ? 'border-l-4 border-orange-200 border-l-[#F97316] bg-orange-50 shadow-sm ring-1 ring-orange-200/60'
                  : 'border-slate-200/80 bg-white hover:border-orange-200 hover:bg-slate-50/80 hover:shadow-sm',
              )}
            >
              <div className="absolute right-2 top-2 z-10 flex items-center gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => onEdit(topic)}
                  aria-label={`Edit ${topic.topicName}`}
                  title="Sửa chủ đề"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 text-slate-400 shadow-sm ring-1 ring-slate-200 transition hover:bg-sky-50 hover:text-sky-600"
                >
                  <Pencil size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(topic)}
                  aria-label={`Delete ${topic.topicName}`}
                  title="Xóa chủ đề"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 text-slate-400 shadow-sm ring-1 ring-slate-200 transition hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={13} />
                </button>
              </div>

                <button
                  type="button"
                  onClick={() => onSelect(topic)}
                  className={cn('w-full px-3.5 py-3 text-left', selected && 'pl-3')}
                >
                  <p
                    className={cn(
                      'truncate pr-14 text-sm font-semibold',
                      selected ? 'text-orange-900' : 'text-slate-900',
                    )}
                  >
                    {topic.topicName}
                  </p>
                  {topic.description && (
                    <p className="mt-1.5 truncate text-xs text-slate-500">{topic.description}</p>
                  )}
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen size={12} className="text-slate-400" />
                      {topic.lessonCount} bài học
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} className="text-slate-400" />
                      {formatDuration(topic.totalDurationMinutes)}
                    </span>
                  </div>
                </button>
            </div>
          );
        })}
    </div>

    <MiniPagination
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={onPageChange}
    />
  </aside>
);

export default TopicSidebar;
