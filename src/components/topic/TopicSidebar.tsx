import React from 'react';
import { BookOpen, Clock, Plus, Search } from 'lucide-react';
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
  onPageChange,
}) => (
  <aside className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm lg:w-[280px] lg:shrink-0">
    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
      <h2 className="text-base font-semibold tracking-tight text-slate-900">Topics</h2>
      <button
        type="button"
        onClick={onCreate}
        className="inline-flex items-center gap-1 rounded-xl bg-[#F97316] px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-orange-600 active:scale-[0.98]"
      >
        <Plus size={14} strokeWidth={2.5} />
        New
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
          placeholder="Search topics..."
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
          <p className="text-sm font-medium text-slate-600">No topics found</p>
          <p className="mt-1 text-xs text-slate-400">Create a topic to get started</p>
        </div>
      )}

      {!isLoading &&
        topics.map((topic) => {
          const selected = topic.id === selectedTopicId;
          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => onSelect(topic)}
              className={cn(
                'group w-full rounded-2xl border px-3.5 py-3 text-left transition-all duration-200',
                selected
                  ? 'border-l-4 border-orange-200 border-l-[#F97316] bg-orange-50 pl-3 shadow-sm ring-1 ring-orange-200/60'
                  : 'border-slate-200/80 bg-white hover:border-orange-200 hover:bg-slate-50/80 hover:shadow-sm',
              )}
            >
              <p
                className={cn(
                  'truncate text-sm font-semibold',
                  selected ? 'text-orange-900' : 'text-slate-900',
                )}
              >
                {topic.name}
              </p>
              <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <BookOpen size={12} className="text-slate-400" />
                  {topic.lessonCount} lessons
                </span>
                <span className="text-slate-300">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock size={12} className="text-slate-400" />
                  {formatDuration(topic.totalDurationMinutes)}
                </span>
              </div>
              <span
                className={cn(
                  'mt-2 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
                  topic.status === 'PUBLISHED'
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100'
                    : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200/80',
                )}
              >
                {topic.status === 'PUBLISHED' ? 'Published' : 'Draft'}
              </span>
            </button>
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
