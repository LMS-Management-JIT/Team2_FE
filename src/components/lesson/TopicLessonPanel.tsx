import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  BookOpen,
  Clock,
  Code2,
  FileText,
  GripVertical,
  Layers,
  Loader2,
  Save,
  Video,
} from 'lucide-react';
import { DROP_ZONE_ID, LESSON_TYPE_BADGE, LESSON_TYPE_LABEL } from '../../constants/lessonUi';
import type { LessonResponse, LessonType } from '../../services/lessonService';
import type { TopicResponse } from '../../services/topicService';
import { cn } from '../../utils/cn';

interface TopicLessonPanelProps {
  topic: TopicResponse | null;
  lessons: LessonResponse[];
  isLoading: boolean;
  isSaving?: boolean;
  hasOrderChanged: boolean;
  isOverDropZone?: boolean;
  onSaveOrder: () => void;
}

const TYPE_ICON: Record<LessonType, React.ReactNode> = {
  READING: <FileText size={12} />,
  LECTURE: <Video size={12} />,
  PRACTICE: <Code2 size={12} />,
};

const SkeletonRow = () => (
  <div className="flex animate-pulse items-center gap-3 rounded-2xl border border-slate-100 bg-white px-3 py-3">
    <div className="h-5 w-5 rounded bg-slate-200" />
    <div className="h-6 w-6 rounded-lg bg-slate-100" />
    <div className="min-w-0 flex-1 space-y-2">
      <div className="h-4 w-2/3 rounded bg-slate-200" />
      <div className="h-3 w-1/4 rounded bg-slate-100" />
    </div>
    <div className="h-5 w-14 rounded-full bg-slate-100" />
  </div>
);

function SortableLessonCard({
  lesson,
  order,
  disabled,
}: {
  lesson: LessonResponse;
  order: number;
  disabled?: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: lesson.id,
    data: { source: 'topic', lesson },
    disabled,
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
        className="inline-flex cursor-grab items-center justify-center rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40"
        disabled={disabled}
        aria-label="Kéo để sắp xếp lại"
        {...attributes}
        {...listeners}
      >
        <GripVertical size={16} />
      </button>

      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600">
        {order}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-900">{lesson.name}</p>
        <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
          <Clock size={11} />
          {lesson.durationMinutes} min
        </p>
      </div>

      <span
        className={cn(
          'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
          LESSON_TYPE_BADGE[lesson.type],
        )}
      >
        {TYPE_ICON[lesson.type]}
        {LESSON_TYPE_LABEL[lesson.type]}
      </span>
    </li>
  );
}

const EmptyDropState = () => (
  <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
    <div className="relative mb-5">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-orange-100 to-amber-50 text-[#F97316] shadow-inner ring-1 ring-orange-100">
        <BookOpen size={36} strokeWidth={1.5} />
      </div>
      <div className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white text-orange-500 shadow-sm ring-1 ring-orange-100">
        <Layers size={14} />
      </div>
    </div>
    <p className="text-sm font-semibold text-slate-700">Thả bài học vào đây</p>
    <p className="mt-1.5 max-w-[240px] text-xs leading-relaxed text-slate-400">
      Kéo bài học từ thư viện vào chủ đề này, hoặc kéo để sắp xếp lại các bài học hiện có.
    </p>
  </div>
);

const TopicLessonPanel: React.FC<TopicLessonPanelProps> = ({
  topic,
  lessons,
  isLoading,
  isSaving,
  hasOrderChanged,
  isOverDropZone,
  onSaveOrder,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: DROP_ZONE_ID,
    data: { accepts: ['library'] },
    disabled: !topic,
  });

  if (!topic) {
    return (
      <section className="flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-sky-50 text-sky-500 ring-1 ring-sky-100">
            <Layers size={28} strokeWidth={1.5} />
          </div>
          <p className="text-base font-semibold text-slate-800">Chọn một chủ đề</p>
          <p className="mt-1.5 max-w-xs text-sm text-slate-500">
            Chọn một chủ đề từ thanh bên trái để quản lý bài học của nó.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold tracking-tight text-slate-900">
            {topic.topicName}
          </h2>
          {topic.description && (
            <p className="mt-0.5 truncate text-sm text-slate-500">{topic.description}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onSaveOrder}
          disabled={!hasOrderChanged || isSaving}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold shadow-sm transition active:scale-[0.98]',
            hasOrderChanged && !isSaving
              ? 'bg-[#F97316] text-white hover:bg-orange-600'
              : 'cursor-not-allowed bg-slate-100 text-slate-400',
          )}
        >
          {isSaving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          Lưu thay đổi
        </button>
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
          {isLoading ? (
            <div className="space-y-2 p-1">
              {Array.from({ length: 4 }, (_, i) => (
                <SkeletonRow key={i} />
              ))}
            </div>
          ) : lessons.length === 0 ? (
            <EmptyDropState />
          ) : (
            <SortableContext items={lessons.map((l) => l.id)} strategy={verticalListSortingStrategy}>
              <ul className="space-y-2">
                {lessons.map((lesson, index) => (
                  <SortableLessonCard
                    key={lesson.id}
                    lesson={lesson}
                    order={index + 1}
                    disabled={isSaving}
                  />
                ))}
              </ul>
            </SortableContext>
          )}
        </div>
      </div>
    </section>
  );
};

export default TopicLessonPanel;
