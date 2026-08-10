import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { BookOpen, GripVertical, Layers, X } from 'lucide-react';
import { COURSE_MODULE_DROP_ZONE_ID } from '../../constants/courseModuleUi';
import type { ModuleResponse } from '../../services/moduleService';
import { cn } from '../../utils/cn';

interface CourseModulePanelProps {
  modules: ModuleResponse[];
  isOverDropZone?: boolean;
  onRemove: (moduleId: string) => void;
}

function SortableModuleCard({
  module,
  order,
  onRemove,
}: {
  module: ModuleResponse;
  order: number;
  onRemove: (moduleId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: module.id,
    data: { source: 'course', module },
  });

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 50 : undefined,
      }}
      className={cn(
        'flex items-center gap-2.5 rounded-2xl border bg-white px-3 py-2.5 shadow-sm transition-all duration-200',
        isDragging
          ? 'border-orange-300 opacity-90 shadow-lg ring-2 ring-orange-200'
          : 'border-slate-200/80 hover:border-orange-200 hover:shadow-md',
      )}
    >
      <button
        type="button"
        className="inline-flex cursor-grab items-center justify-center rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing"
        aria-label="Kéo để sắp xếp"
        {...attributes}
        {...listeners}
      >
        <GripVertical size={16} />
      </button>

      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600">
        {order}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-900">{module.name}</p>
        {module.code && (
          <div className="mt-1 flex items-center gap-1.5">
            <span className="text-[11px] text-slate-500">{module.code}</span>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => onRemove(module.id)}
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-500"
        aria-label="Bỏ khỏi khóa học"
      >
        <X size={15} />
      </button>
    </li>
  );
}

const EmptyDropState = () => (
  <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
    <div className="relative mb-5">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-orange-100 to-amber-50 text-[#F97316] shadow-inner ring-1 ring-orange-100">
        <Layers size={36} strokeWidth={1.5} />
      </div>
      <div className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white text-orange-500 shadow-sm ring-1 ring-orange-100">
        <BookOpen size={14} />
      </div>
    </div>
    <p className="text-sm font-semibold text-slate-700">Thả module vào đây</p>
    <p className="mt-1.5 max-w-[260px] text-xs leading-relaxed text-slate-400">
      Kéo module từ thư viện bên phải vào để thêm vào khóa học, hoặc kéo để sắp xếp lại thứ tự.
    </p>
  </div>
);

const CourseModulePanel: React.FC<CourseModulePanelProps> = ({ modules, isOverDropZone, onRemove }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: COURSE_MODULE_DROP_ZONE_ID,
    data: { accepts: ['library'] },
  });

  return (
    <section className="flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <h3 className="text-base font-semibold tracking-tight text-slate-900">Module trong khóa học</h3>
        <p className="mt-0.5 text-sm text-slate-500">
          Kéo từ thư viện để thêm, kéo để sắp xếp lại. Bấm dấu X để bỏ khỏi khóa học.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto bg-[#F8FAFC] p-4">
        <div
          ref={setNodeRef}
          className={cn(
            'min-h-[320px] rounded-2xl border-2 border-dashed p-3 transition-all duration-200',
            isOver || isOverDropZone
              ? 'border-[#F97316] bg-orange-50/70 shadow-inner ring-2 ring-orange-200/60'
              : 'border-orange-200/80 bg-orange-50/20',
          )}
        >
          {modules.length === 0 ? (
            <EmptyDropState />
          ) : (
            <SortableContext items={modules.map((m) => m.id)} strategy={verticalListSortingStrategy}>
              <ul className="space-y-2">
                {modules.map((module, index) => (
                  <SortableModuleCard key={module.id} module={module} order={index + 1} onRemove={onRemove} />
                ))}
              </ul>
            </SortableContext>
          )}
        </div>
      </div>
    </section>
  );
};

export default CourseModulePanel;
