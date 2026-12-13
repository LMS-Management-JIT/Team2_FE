import React from 'react';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { BookOpen, GripVertical, Plus, Search } from 'lucide-react';
import { MODULE_LIBRARY_DROP_ZONE_ID } from '../../constants/courseModuleUi';
import type { ModuleResponse } from '../../services/moduleService';
import { cn } from '../../utils/cn';
import MiniPagination from '../common/MiniPagination';

interface CourseModuleLibraryProps {
  modules: ModuleResponse[];
  search: string;
  isLoading: boolean;
  isOverDropZone?: boolean;
  currentPage: number;
  totalPages: number;
  onSearchChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onAdd: (module: ModuleResponse) => void;
}

const SkeletonCard = () => (
  <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-3">
    <div className="mb-2 h-4 w-4/5 rounded bg-slate-200" />
    <div className="h-3 w-2/5 rounded bg-slate-100" />
  </div>
);

function LibraryModuleCard({
  module,
  onAdd,
}: {
  module: ModuleResponse;
  onAdd: (module: ModuleResponse) => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `library-${module.id}`,
    data: { source: 'library', module },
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
      <button type="button" onClick={() => onAdd(module)} className="w-full text-left" {...listeners} {...attributes}>
        <div className="flex items-start gap-2">
          <GripVertical
            size={15}
            className="mt-0.5 shrink-0 text-slate-300 group-hover:text-slate-400"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">{module.name}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-500">{module.code}</span>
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

const CourseModuleLibrary: React.FC<CourseModuleLibraryProps> = ({
  modules,
  search,
  isLoading,
  isOverDropZone,
  currentPage,
  totalPages,
  onSearchChange,
  onPageChange,
  onAdd,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: MODULE_LIBRARY_DROP_ZONE_ID,
    data: { accepts: ['course'] },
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
        <h3 className="text-base font-semibold tracking-tight text-slate-900">Thư viện Module</h3>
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
            placeholder="Tìm module..."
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
            Thả vào đây để bỏ khỏi khóa học
          </div>
        )}

        {isLoading && Array.from({ length: 5 }, (_, i) => <SkeletonCard key={i} />)}

        {!isLoading && modules.length === 0 && !highlight && (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <BookOpen size={22} />
            </div>
            <p className="text-sm font-medium text-slate-600">Không còn module khả dụng</p>
          </div>
        )}

        {!isLoading && modules.map((module) => <LibraryModuleCard key={module.id} module={module} onAdd={onAdd} />)}
      </div>

      <MiniPagination currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange} />
    </aside>
  );
};

export default CourseModuleLibrary;
