import type { LessonType } from '../services/lessonService';

export const LESSON_TYPE_LABEL: Record<LessonType, string> = {
  READING: 'Reading',
  LECTURE: 'Lecture',
  PRACTICE: 'Practice',
};

export const LESSON_TYPE_BADGE: Record<LessonType, string> = {
  READING: 'bg-amber-50 text-amber-800 ring-1 ring-amber-100',
  LECTURE: 'bg-sky-50 text-sky-700 ring-1 ring-sky-100',
  PRACTICE: 'bg-violet-50 text-violet-700 ring-1 ring-violet-100',
};

export type LessonTypeFilter = 'ALL' | LessonType;

export const LESSON_TYPE_FILTERS: { value: LessonTypeFilter; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'READING', label: 'Reading' },
  { value: 'LECTURE', label: 'Lecture' },
  { value: 'PRACTICE', label: 'Practice' },
];

export const DROP_ZONE_ID = 'topic-drop-zone';
export const LIBRARY_DROP_ZONE_ID = 'library-drop-zone';
