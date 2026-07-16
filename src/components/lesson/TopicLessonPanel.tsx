import React from 'react';
import { GripVertical } from 'lucide-react';
import type { LessonResponse, LessonType } from '../../services/lessonService';
import type { TopicResponse } from '../../services/topicService';

interface TopicLessonPanelProps {
  topic: TopicResponse | null;
  lessons: LessonResponse[];
  isLoading: boolean;
  onSaveOrder: () => void;
  onDragStart: (index: number) => void;
  onDragOver: (e: React.DragEvent, index: number) => void;
  onDrop: (index: number) => void;
  onDragEnd: () => void;
  dragOverIndex: number | null;
}

const typeBadgeClass: Record<LessonType, string> = {
  VIDEO: 'bg-blue-100 text-blue-700',
  QUIZ: 'bg-purple-100 text-purple-700',
  READING: 'bg-yellow-100 text-yellow-700',
  ASSIGNMENT: 'bg-red-100 text-red-700',
};

const TopicLessonPanel: React.FC<TopicLessonPanelProps> = ({
  topic,
  lessons,
  isLoading,
  onSaveOrder,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  dragOverIndex,
}) => {
  if (!topic) {
    return (
      <div className="flex h-full flex-1 items-center justify-center bg-gray-50 px-4">
        <p className="text-sm text-gray-500">Chọn một topic bên trái để quản lý lesson</p>
      </div>
    );
  }

  return (
    <section className="flex h-full min-w-0 flex-1 flex-col bg-gray-50">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-white px-4 py-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">{topic.name}</h2>
          <p className="text-xs text-gray-500">Drag lessons from the library into this topic.</p>
        </div>
        <button
          type="button"
          onClick={onSaveOrder}
          className="rounded bg-orange-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-orange-600"
        >
          Save Order
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="min-h-[280px] rounded border-2 border-dashed border-orange-300 bg-orange-50/30 p-3">
          <p className="mb-3 text-center text-xs text-orange-600">
            Drop lessons here or drag to reorder
          </p>

          {isLoading ? (
            <p className="py-10 text-center text-sm text-gray-400">Đang tải lessons...</p>
          ) : lessons.length === 0 ? (
            <p className="py-10 text-center text-sm text-gray-400">Chưa có lesson nào</p>
          ) : (
            <ul className="space-y-1.5">
              {lessons.map((lesson, index) => (
                <li
                  key={lesson.id}
                  draggable
                  onDragStart={() => onDragStart(index)}
                  onDragOver={(e) => onDragOver(e, index)}
                  onDrop={() => onDrop(index)}
                  onDragEnd={onDragEnd}
                  className={[
                    'flex cursor-grab items-center gap-2 rounded border border-gray-200 bg-white px-3 py-2',
                    dragOverIndex === index ? 'border-orange-400 bg-orange-50' : '',
                  ].join(' ')}
                >
                  <GripVertical className="shrink-0 text-gray-400" size={16} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900">{lesson.name}</p>
                    <p className="text-xs text-gray-500">{lesson.durationMinutes} minutes</p>
                  </div>
                  <span
                    className={[
                      'shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold uppercase',
                      typeBadgeClass[lesson.type],
                    ].join(' ')}
                  >
                    {lesson.type}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
};

export default TopicLessonPanel;
