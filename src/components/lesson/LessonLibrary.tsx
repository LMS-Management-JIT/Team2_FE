import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { BookOpen, Clock, GripVertical, Plus, Search } from 'lucide-react';
import {
  LESSON_TYPE_BADGE,
  LESSON_TYPE_FILTERS,
  LESSON_TYPE_LABEL,
  type LessonTypeFilter,
} from '../../constants/lessonUi';
import type { LessonResponse } from '../../services/lessonService';
import { cn } from '../../utils/cn';
import MiniPagination from '../common/MiniPagination';

export type { LessonTypeFilter };

interface LessonLibraryProps {
  lessons: LessonResponse[];
  search: string;
  typeFilter: LessonTypeFilter;
  isLoading: boolean;
  disabled?: boolean;
  currentPage: number;
  totalPages: number;
  onSearchChange: (value: string) => void;
  onTypeFilterChange: (value: LessonTypeFilter) => void;
  onPageChange: (page: number) => void;
  onAddLesson: () => void;
  onAssign: (lesson: LessonResponse) => void;
}

const SkeletonCard = () => (
  <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-3">
    <div className="mb-2 h-4 w-4/5 rounded bg-slate-200" />
    <div className="h-3 w-2/5 rounded bg-slate-100" />
  </div>
);

function LibraryLessonCard({
  lesson,
  disabled,
  onAssign,
}: {
  lesson: LessonResponse;
  disabled?: boolean;
  onAssign: (lesson: LessonResponse) => void;
}) {
  const canDrag = !disabled;
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `library-${lesson.id}`,
    data: { source: 'library', lesson },
    disabled: !canDrag,
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'group relative w-full rounded-2xl border px-3 py-2.5 text-left transition-all duration-200',
        isDragging && 'z-50 opacity-40 shadow-lg ring-2 ring-orange-300',
        disabled
          ? 'cursor-not-allowed border-slate-100 bg-slate-50/80 opacity-55'
          : 'cursor-grab border-slate-200/80 bg-white hover:border-orange-200 hover:bg-orange-50/40 hover:shadow-sm active:cursor-grabbing',
      )}
    >
      <button
        type="button"
        disabled={!canDrag}
        onClick={() => canDrag && onAssign(lesson)}
        className="w-full text-left disabled:cursor-not-allowed"
        {...(canDrag ? { ...listeners, ...attributes } : {})}
      >
        <div className="flex items-start gap-2">
          <GripVertical
            size={15}
            className={cn(
              'mt-0.5 shrink-0',
              canDrag ? 'text-slate-300 group-hover:text-slate-400' : 'text-slate-200',
            )}
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">{lesson.name}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span
                className={cn(
                  'inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
                  LESSON_TYPE_BADGE[lesson.type],
                )}
              >
                {LESSON_TYPE_LABEL[lesson.type]}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                <Clock size={11} />
                {lesson.durationMinutes}m
              </span>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}

const LessonLibrary: React.FC<LessonLibraryProps> = ({
  lessons,
  search,
  typeFilter,
  isLoading,
  disabled,
  currentPage,
  totalPages,
  onSearchChange,
  onTypeFilterChange,
  onPageChange,
  onAddLesson,
  onAssign,
}) => (
  <aside className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm lg:w-80 lg:shrink-0">
    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
      <h2 className="text-base font-semibold tracking-tight text-slate-900">Lesson Library</h2>
      <button
        type="button"
        onClick={onAddLesson}
        className="inline-flex items-center gap-1 rounded-xl bg-[#F97316] px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-orange-600 active:scale-[0.98]"
      >
        <Plus size={14} strokeWidth={2.5} />
        Lesson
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
          placeholder="Search lessons..."
          disabled={disabled}
          className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-300 focus:bg-white focus:ring-2 focus:ring-orange-100 disabled:opacity-50"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {LESSON_TYPE_FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            disabled={disabled}
            onClick={() => onTypeFilterChange(filter.value)}
            className={cn(
              'rounded-full px-2.5 py-1 text-[11px] font-semibold transition disabled:opacity-50',
              typeFilter === filter.value
                ? 'bg-sky-100 text-sky-800 ring-1 ring-sky-200'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80',
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>

    <div className="flex-1 space-y-2 overflow-y-auto p-3">
      {disabled && (
        <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <BookOpen size={22} />
          </div>
          <p className="text-sm font-medium text-slate-600">Select a topic first</p>
          <p className="mt-1 text-xs text-slate-400">Available lessons will show here</p>
        </div>
      )}

      {!disabled && isLoading && Array.from({ length: 5 }, (_, i) => <SkeletonCard key={i} />)}

      {!disabled && !isLoading && lessons.length === 0 && (
        <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <BookOpen size={22} />
          </div>
          <p className="text-sm font-medium text-slate-600">No available lessons</p>
          <p className="mt-1 text-xs text-slate-400">Try another page or create a new lesson</p>
        </div>
      )}

      {!disabled &&
        !isLoading &&
        lessons.map((lesson) => (
          <LibraryLessonCard
            key={lesson.id}
            lesson={lesson}
            disabled={disabled}
            onAssign={onAssign}
          />
        ))}
    </div>

    {!disabled && (
      <MiniPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    )}
  </aside>
);

export default LessonLibrary;
