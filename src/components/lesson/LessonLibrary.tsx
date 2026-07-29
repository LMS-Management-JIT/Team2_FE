import React from 'react';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { BookOpen, Clock, GripVertical, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import {
  LESSON_TYPE_BADGE,
  LESSON_TYPE_FILTERS,
  LESSON_TYPE_LABEL,
  LIBRARY_DROP_ZONE_ID,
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
  isOverDropZone?: boolean;
  currentPage: number;
  totalPages: number;
  onSearchChange: (value: string) => void;
  onTypeFilterChange: (value: LessonTypeFilter) => void;
  onPageChange: (page: number) => void;
  onAddLesson: () => void;
  onAssign: (lesson: LessonResponse) => void;
  onEditLesson: (lesson: LessonResponse) => void;
  onDeleteLesson: (lesson: LessonResponse) => void;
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
  onEdit,
  onDelete,
}: {
  lesson: LessonResponse;
  disabled?: boolean;
  onAssign: (lesson: LessonResponse) => void;
  onEdit: (lesson: LessonResponse) => void;
  onDelete: (lesson: LessonResponse) => void;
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
      <div className="absolute right-2 top-2 z-10 flex items-center gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
        <button
          type="button"
          onClick={() => onEdit(lesson)}
          aria-label={`Edit ${lesson.name}`}
          title="Sửa bài học"
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 text-slate-400 shadow-sm ring-1 ring-slate-200 transition hover:bg-sky-50 hover:text-sky-600"
        >
          <Pencil size={13} />
        </button>
        <button
          type="button"
          onClick={() => onDelete(lesson)}
          aria-label={`Delete ${lesson.name}`}
          title="Xóa bài học"
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 text-slate-400 shadow-sm ring-1 ring-slate-200 transition hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 size={13} />
        </button>
      </div>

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
            <p className="truncate pr-14 text-sm font-semibold text-slate-900">{lesson.name}</p>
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
  isOverDropZone,
  currentPage,
  totalPages,
  onSearchChange,
  onTypeFilterChange,
  onPageChange,
  onAddLesson,
  onAssign,
  onEditLesson,
  onDeleteLesson,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: LIBRARY_DROP_ZONE_ID,
    data: { accepts: ['topic'] },
    disabled,
  });

  const highlight = !disabled && (isOver || isOverDropZone);

  return (
    <aside
      ref={setNodeRef}
      className={cn(
        'flex h-full w-full flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-200 lg:w-80 lg:shrink-0',
        highlight
          ? 'border-rose-300 ring-2 ring-rose-200/70'
          : 'border-slate-200/80',
      )}
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
        <h2 className="text-base font-semibold tracking-tight text-slate-900">Thư viện bài học</h2>
        <button
          type="button"
          onClick={onAddLesson}
          disabled={disabled}
          className={cn(
            'inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold shadow-sm transition active:scale-[0.98]',
            disabled
              ? 'cursor-not-allowed bg-gray-300 text-gray-500'
              : 'bg-[#F97316] text-white hover:bg-orange-600',
          )}
        >
          <Plus size={14} strokeWidth={2.5} />
          Bài học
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
            placeholder="Tìm kiếm bài học..."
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

      <div
        className={cn(
          'flex-1 space-y-2 overflow-y-auto p-3 transition-colors',
          highlight && 'bg-rose-50/50',
        )}
      >
        {disabled && (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <BookOpen size={22} />
            </div>
            <p className="text-sm font-medium text-slate-600">Chọn chủ đề trước</p>
            <p className="mt-1 text-xs text-slate-400">Các bài học có sẵn sẽ hiển thị ở đây</p>
          </div>
        )}

        {!disabled && highlight && (
          <div className="rounded-xl border border-dashed border-rose-300 bg-rose-50 px-3 py-2 text-center text-xs font-medium text-rose-700">
            Thả vào đây để xóa khỏi chủ đề
          </div>
        )}

        {!disabled && isLoading && Array.from({ length: 5 }, (_, i) => <SkeletonCard key={i} />)}

        {!disabled && !isLoading && lessons.length === 0 && !highlight && (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <BookOpen size={22} />
            </div>
            <p className="text-sm font-medium text-slate-600">Không có bài học nào</p>
            <p className="mt-1 text-xs text-slate-400">
              Kéo bài học của chủ đề vào đây để xóa
            </p>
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
              onEdit={onEditLesson}
              onDelete={onDeleteLesson}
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
};

export default LessonLibrary;
