import React, { useEffect, useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2 } from 'lucide-react';
import type { TopicLessonItem } from '../../services/topicLessonService';
import type { LessonType } from '../../services/lessonService';

interface TopicLessonTableProps {
  data: TopicLessonItem[];
  isReordering?: boolean;
  onReorder: (lessonIds: string[]) => void;
  onRemove: (item: TopicLessonItem) => void;
}

const typeClass: Record<LessonType, string> = {
  VIDEO: 'bg-blue-100 text-blue-700',
  QUIZ: 'bg-purple-100 text-purple-700',
  READING: 'bg-yellow-100 text-yellow-800',
  ASSIGNMENT: 'bg-red-100 text-red-700',
};

function SortableRow({
  item,
  disabled,
  onRemove,
}: {
  item: TopicLessonItem;
  disabled?: boolean;
  onRemove: (item: TopicLessonItem) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.lessonId,
    disabled,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.7 : 1,
  };

  return (
    <tr ref={setNodeRef} style={style} className="border-b border-gray-100 bg-white hover:bg-orange-50/40">
      <td className="px-3 py-3 text-center">
        <button
          type="button"
          className="inline-flex cursor-grab items-center justify-center rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40"
          disabled={disabled}
          aria-label="Kéo để sắp xếp"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={16} />
        </button>
      </td>
      <td className="px-3 py-3 text-center text-sm font-medium text-gray-600">{item.order}</td>
      <td className="px-3 py-3 text-sm font-medium text-gray-900">{item.name}</td>
      <td className="px-3 py-3 text-center">
        <span
          className={[
            'inline-block rounded px-2 py-0.5 text-[11px] font-semibold uppercase',
            typeClass[item.type],
          ].join(' ')}
        >
          {item.type}
        </span>
      </td>
      <td className="px-3 py-3 text-center text-sm text-gray-600">{item.durationMinutes} min</td>
      <td className="px-3 py-3 text-center">
        <span
          className={[
            'inline-block rounded px-2 py-0.5 text-[11px] font-semibold',
            item.status === 'PUBLISHED'
              ? 'bg-green-100 text-green-700'
              : 'bg-gray-200 text-gray-600',
          ].join(' ')}
        >
          {item.status === 'PUBLISHED' ? 'Published' : 'Draft'}
        </span>
      </td>
      <td className="px-3 py-3 text-center">
        <button
          type="button"
          onClick={() => onRemove(item)}
          className="inline-flex rounded p-1.5 text-red-500 hover:bg-red-50 hover:text-red-700"
          title="Gỡ lesson khỏi topic"
        >
          <Trash2 size={16} />
        </button>
      </td>
    </tr>
  );
}

const TopicLessonTable: React.FC<TopicLessonTableProps> = ({
  data,
  isReordering,
  onReorder,
  onRemove,
}) => {
  const [items, setItems] = useState(data);

  useEffect(() => {
    setItems(data);
  }, [data]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((i) => i.lessonId === active.id);
    const newIndex = items.findIndex((i) => i.lessonId === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const next = arrayMove(items, oldIndex, newIndex).map((item, index) => ({
      ...item,
      order: index + 1,
    }));
    setItems(next);
    onReorder(next.map((i) => i.lessonId));
  };

  if (items.length === 0) {
    return (
      <div className="rounded border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
        Chưa có lesson nào trong topic này
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded border border-orange-200 bg-white">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-orange-500 text-white">
            <tr>
              <th className="w-12 px-3 py-3 text-center font-medium" />
              <th className="w-16 px-3 py-3 text-center font-medium">Order</th>
              <th className="px-3 py-3 font-medium">Lesson Name</th>
              <th className="w-28 px-3 py-3 text-center font-medium">Type</th>
              <th className="w-28 px-3 py-3 text-center font-medium">Duration</th>
              <th className="w-28 px-3 py-3 text-center font-medium">Status</th>
              <th className="w-20 px-3 py-3 text-center font-medium">Actions</th>
            </tr>
          </thead>
          <SortableContext
            items={items.map((i) => i.lessonId)}
            strategy={verticalListSortingStrategy}
          >
            <tbody>
              {items.map((item) => (
                <SortableRow
                  key={item.lessonId}
                  item={item}
                  disabled={isReordering}
                  onRemove={onRemove}
                />
              ))}
            </tbody>
          </SortableContext>
        </table>
      </DndContext>
    </div>
  );
};

export default TopicLessonTable;
