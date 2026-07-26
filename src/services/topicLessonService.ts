import { apiClient } from './apiClient';
import type { LessonType } from './lessonService';

export type TopicLessonStatus = 'PUBLISHED' | 'DRAFT';

export interface TopicLessonItem {
  id: string;
  lessonId: string;
  topicId: string;
  name: string;
  type: LessonType;
  durationMinutes: number;
  status: TopicLessonStatus;
  order: number;
}

export interface TopicLessonPageResponse {
  content: TopicLessonItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface TopicLessonQuery {
  topicId: string;
  page?: number;
  size?: number;
  name?: string;
  status?: TopicLessonStatus | '';
}

export interface AddTopicLessonRequest {
  lessonId: string;
}

export interface ReorderTopicLessonRequest {
  lessonIds: string[];
}

interface BackendPage {
  content?: BackendTopicLesson[];
  data?: BackendTopicLesson[];
  items?: BackendTopicLesson[];
  page?: number;
  number?: number;
  size?: number;
  totalElements?: number;
  totalItems?: number;
  totalRecords?: number;
  totalPages?: number;
  hasNext?: boolean;
  hasPrevious?: boolean;
}

interface BackendTopicLesson {
  id?: string;
  mappingId?: string;
  topicLessonId?: string;
  lessonId?: string;
  topicId?: string;
  name?: string;
  lessonName?: string;
  title?: string;
  type?: string;
  lessonType?: string;
  durationMinutes?: number;
  duration?: number;
  status?: string;
  order?: number;
  sortOrder?: number;
  lessonOrder?: number;
  lesson?: {
    id?: string;
    name?: string;
    title?: string;
    type?: string;
    durationMinutes?: number;
    duration?: number;
    status?: string;
  };
}

const normalizeType = (type?: string): LessonType => {
  const value = (type ?? 'READING').toUpperCase();
  if (value === 'LECTURE' || value === 'PRACTICE') return value;
  if (value === 'VIDEO') return 'LECTURE';
  if (value === 'QUIZ' || value === 'ASSIGNMENT') return 'PRACTICE';
  return 'READING';
};

const normalizeStatus = (status?: string): TopicLessonStatus => {
  const value = (status ?? 'DRAFT').toUpperCase();
  return value === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT';
};

const normalizeItem = (item: BackendTopicLesson, topicId: string): TopicLessonItem => {
  const lesson = item.lesson;
  // Always use lessonId (not topic_lesson mapping id)
  const lessonId = item.lessonId ?? lesson?.id ?? '';
  return {
    id: lessonId || item.id || item.mappingId || item.topicLessonId || `${topicId}-unknown`,
    lessonId,
    topicId: item.topicId ?? topicId,
    name: item.name ?? item.lessonName ?? item.title ?? lesson?.name ?? lesson?.title ?? '',
    type: normalizeType(item.type ?? item.lessonType ?? lesson?.type),
    durationMinutes: item.durationMinutes ?? item.duration ?? lesson?.durationMinutes ?? lesson?.duration ?? 0,
    status: normalizeStatus(item.status ?? lesson?.status),
    order: item.order ?? item.sortOrder ?? item.lessonOrder ?? 0,
  };
};

const normalizePage = (
  response: BackendPage | BackendTopicLesson[],
  topicId: string,
  fallbackPage: number,
  fallbackSize: number,
): TopicLessonPageResponse => {
  if (Array.isArray(response)) {
    const content = response.map((item) => normalizeItem(item, topicId));
    return {
      content,
      page: fallbackPage,
      size: fallbackSize,
      totalElements: content.length,
      totalPages: Math.max(1, Math.ceil(content.length / fallbackSize) || 1),
      hasNext: false,
      hasPrevious: fallbackPage > 0,
    };
  }

  const raw = response.content ?? response.data ?? response.items ?? [];
  const content = raw.map((item) => normalizeItem(item, topicId));
  const totalElements = response.totalElements ?? response.totalItems ?? response.totalRecords ?? content.length;
  const page = response.page ?? response.number ?? fallbackPage;
  const size = response.size ?? fallbackSize;
  const totalPages = response.totalPages ?? Math.max(1, Math.ceil(totalElements / size) || 1);

  return {
    content,
    page,
    size,
    totalElements,
    totalPages,
    hasNext: response.hasNext ?? page + 1 < totalPages,
    hasPrevious: response.hasPrevious ?? page > 0,
  };
};

export const topicLessonService = {
  getByTopic: async (query: TopicLessonQuery): Promise<TopicLessonPageResponse> => {
    const page = query.page ?? 0;
    const size = query.size ?? 10;
    const params: Record<string, unknown> = {
      topicId: query.topicId,
      page,
      size,
    };
    if (query.name?.trim()) params.name = query.name.trim();
    if (query.status) params.status = query.status;

    const { data } = await apiClient.get('/topic-lessons', { params });
    return normalizePage(data, query.topicId, page, size);
  },

  addLesson: async (topicId: string, payload: AddTopicLessonRequest): Promise<unknown> => {
    const { data } = await apiClient.post(`/topic-lessons/${topicId}`, payload);
    return data;
  },

  removeLesson: async (topicId: string, lessonId: string): Promise<unknown> => {
    const { data } = await apiClient.delete(`/topic-lessons/${topicId}/${lessonId}`);
    return data;
  },

  reorder: async (topicId: string, payload: ReorderTopicLessonRequest): Promise<unknown> => {
    const { data } = await apiClient.put(`/topic-lessons/${topicId}`, payload);
    return data;
  },
};

export default topicLessonService;
