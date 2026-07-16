import React from 'react';
import { Plus, Search } from 'lucide-react';
import type { LessonResponse, LessonType } from '../../services/lessonService';
import MiniPagination from '../common/MiniPagination';

interface LessonLibraryProps {
  lessons: LessonResponse[];
  search: string;
  isLoading: boolean;
  disabled?: boolean;
  currentPage: number;
  totalPages: number;
  onSearchChange: (value: string) => void;
  onAddLesson: () => void;
  onAssign: (lesson: LessonResponse) => void;
  onDragStart: (lesson: LessonResponse) => void;
  onPageChange: (page: number) => void;
}

const typeLabel: Record<LessonType, string> = {
  VIDEO: 'Video',
  QUIZ: 'Quiz',
  READING: 'Reading',
  ASSIGNMENT: 'Assignment',
};

const LessonLibrary: React.FC<LessonLibraryProps> = ({
  lessons,
  search,
  isLoading,
  disabled,
  currentPage,
  totalPages,
  onSearchChange,
  onAddLesson,
  onAssign,
  onDragStart,
  onPageChange,
}) => {
  return (
    <aside className="flex h-full w-full flex-col border-l border-gray-200 bg-white lg:w-72">
      <div className="flex items-center justify-between border-b border-gray-200 px-3 py-3">
        <h2 className="text-sm font-semibold text-gray-900">Lesson Library</h2>
        <button
          type="button"
          onClick={onAddLesson}
          className="inline-flex items-center gap-1 rounded bg-orange-500 px-2 py-1 text-xs font-medium text-white hover:bg-orange-600"
        >
          <Plus size={14} />
          Lesson
        </button>
      </div>

      <div className="border-b border-gray-200 p-3">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Lesson..."
            className="w-full rounded border border-gray-300 py-1.5 pl-8 pr-2 text-sm outline-none focus:border-orange-500"
          />
        </div>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto p-2">
        {isLoading && <p className="py-6 text-center text-sm text-gray-400">Đang tải...</p>}

        {!isLoading && lessons.length === 0 && (
          <p className="py-6 text-center text-sm text-gray-400">Không có lesson</p>
        )}

        {!isLoading &&
          lessons.map((lesson) => (
            <button
              key={lesson.id}
              type="button"
              draggable={!disabled}
              disabled={disabled}
              onClick={() => !disabled && onAssign(lesson)}
              onDragStart={() => onDragStart(lesson)}
              className={[
                'w-full rounded border border-gray-200 px-2.5 py-2 text-left',
                disabled
                  ? 'cursor-not-allowed bg-gray-50 opacity-50'
                  : 'cursor-grab bg-white hover:bg-orange-50',
              ].join(' ')}
              title={disabled ? 'Chọn topic trước' : 'Click hoặc kéo vào topic'}
            >
              <p className="truncate text-sm font-medium text-gray-900">{lesson.name}</p>
              <p className="mt-0.5 text-xs text-gray-500">
                {typeLabel[lesson.type]} · {lesson.durationMinutes} mins
              </p>
            </button>
          ))}
      </div>

      <MiniPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </aside>
  );
};

export default LessonLibrary;
