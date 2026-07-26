import type { LessonType } from '../services/lessonService';

export const LESSON_TYPE_LABEL: Record<LessonType, string> = {
  VIDEO: 'Video',
  QUIZ: 'Quiz',
  READING: 'Reading',
  ASSIGNMENT: 'Assignment',
};

export const LESSON_TYPE_BADGE: Record<LessonType, string> = {
  VIDEO: 'bg-sky-50 text-sky-700 ring-1 ring-sky-100',
  QUIZ: 'bg-violet-50 text-violet-700 ring-1 ring-violet-100',
  READING: 'bg-amber-50 text-amber-800 ring-1 ring-amber-100',
  ASSIGNMENT: 'bg-rose-50 text-rose-700 ring-1 ring-rose-100',
};

export type LessonTypeFilter = 'ALL' | 'VIDEO' | 'QUIZ' | 'READING';

export const LESSON_TYPE_FILTERS: { value: LessonTypeFilter; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'VIDEO', label: 'Video' },
  { value: 'QUIZ', label: 'Quiz' },
  { value: 'READING', label: 'Reading' },
];

export const DROP_ZONE_ID = 'topic-drop-zone';
