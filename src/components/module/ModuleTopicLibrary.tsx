import React from 'react';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { BookOpen, GripVertical, Plus, Search } from 'lucide-react';
import { TOPIC_LIBRARY_DROP_ZONE_ID } from '../../constants/moduleTopicUi';
import type { TopicResponse } from '../../services/topicService';
import { cn } from '../../utils/cn';
import MiniPagination from '../common/MiniPagination';

interface ModuleTopicLibraryProps {
  topics: TopicResponse[];
  search: string;
  isLoading: boolean;
  isOverDropZone?: boolean;
  currentPage: number;
  totalPages: number;
  onSearchChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onCreateTopic: () => void;
  onAdd: (topic: TopicResponse) => void;
}

const SkeletonCard = () => (
  <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-3">
    <div className="mb-2 h-4 w-4/5 rounded bg-slate-200" />
    <div className="h-3 w-2/5 rounded bg-slate-100" />
  </div>
);

function LibraryTopicCard({
  topic,
  onAdd,
}: {
  topic: TopicResponse;
  onAdd: (topic: TopicResponse) => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `library-${topic.id}`,
    data: { source: 'library', topic },
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'group relative w-full rounded-2xl border px-3 py-2.5 text-left transition-all duration-200',
        isDragging
          ? 'z-50 opacity-40 shadow-lg ring-2 ring-orange-300'
          : 'cursor-grab border-slate-200/80 bg-white hover:border-orange-200 hover:bg-orange-50/40 hover:shadow-sm active:cursor-grabbing',
      )}
    >
      <button type="button" onClick={() => onAdd(topic)} className="w-full text-left" {...listeners} {...attributes}>
        <div className="flex items-start gap-2">
          <GripVertical
            size={15}
            className="mt-0.5 shrink-0 text-slate-300 group-hover:text-slate-400"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">{topic.topicName}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-500">{topic.lessonCount} lesson</span>
            </div>
          </div>
        </div>
      </button>
      <span className="pointer-events-none absolute right-2.5 top-2.5 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-slate-50 text-slate-400 opacity-0 transition group-hover:opacity-100">
        <Plus size={14} />
      </span>
    </div>
  );
}

const ModuleTopicLibrary: React.FC<ModuleTopicLibraryProps> = ({
  topics,
  search,
  isLoading,
  isOverDropZone,
  currentPage,
  totalPages,
  onSearchChange,
  onPageChange,
  onCreateTopic,
  onAdd,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: TOPIC_LIBRARY_DROP_ZONE_ID,
    data: { accepts: ['module'] },
  });

  const highlight = isOver || isOverDropZone;

  return (
    <aside
      ref={setNodeRef}
      className={cn(
        'flex h-full w-full flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-200 lg:w-80 lg:shrink-0',
        highlight ? 'border-rose-300 ring-2 ring-rose-200/70' : 'border-slate-200/80',
      )}
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
        <h3 className="text-base font-semibold tracking-tight text-slate-900">Thư viện Topic</h3>
        <button
          type="button"
          onClick={onCreateTopic}
          className="inline-flex items-center gap-1 rounded-xl bg-[#F97316] px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-orange-600 active:scale-[0.98]"
        >
          <Plus size={14} strokeWidth={2.5} />
          Topic
        </button>
      </div>

      <div className="space-y-2.5 border-b border-slate-100 p-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={15}
          />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm topic..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-300 focus:bg-white focus:ring-2 focus:ring-orange-100"
          />
        </div>
      </div>

      <div
        className={cn(
          'flex-1 space-y-2 overflow-y-auto p-3 transition-colors',
          highlight && 'bg-rose-50/50',
        )}
      >
        {highlight && (
          <div className="rounded-xl border border-dashed border-rose-300 bg-rose-50 px-3 py-2 text-center text-xs font-medium text-rose-700">
            Thả vào đây để bỏ khỏi module
          </div>
        )}

        {isLoading && Array.from({ length: 5 }, (_, i) => <SkeletonCard key={i} />)}

        {!isLoading && topics.length === 0 && !highlight && (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <BookOpen size={22} />
            </div>
            <p className="text-sm font-medium text-slate-600">Không còn topic khả dụng</p>
          </div>
        )}

        {!isLoading && topics.map((topic) => <LibraryTopicCard key={topic.id} topic={topic} onAdd={onAdd} />)}
      </div>

      <MiniPagination currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange} />
    </aside>
  );
};

export default ModuleTopicLibrary;
