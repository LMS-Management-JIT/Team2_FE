import { apiClient } from './apiClient';

export type LessonType = 'VIDEO' | 'QUIZ' | 'READING' | 'ASSIGNMENT';

export interface LessonResponse {
  id: string;
  name: string;
  type: LessonType;
  durationMinutes: number;
  topicId?: string | null;
  order?: number;
}

export interface LessonRequest {
  name: string;
  type: LessonType;
  durationMinutes: number;
  topicId?: string | null;
}

export interface LessonPageResponse {
  data: LessonResponse[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

interface BackendPage<T> {
  content?: T[];
  data?: T[];
  items?: T[];
  totalElements?: number;
  totalItems?: number;
  totalRecords?: number;
  totalPages?: number;
  page?: number;
  number?: number;
  size?: number;
}

interface BackendLesson {
  _id?: string;
  id?: string;
  lessonId?: string;
  name?: string;
  title?: string;
  lessonName?: string;
  type?: string;
  lessonType?: string;
  durationMinutes?: number;
  duration?: number;
  topicId?: string | null;
  order?: number;
  sortOrder?: number;
  lessonOrder?: number;
  lesson?: {
    id?: string;
    lessonId?: string;
    name?: string;
    title?: string;
    type?: string;
    durationMinutes?: number;
    duration?: number;
  };
}

const normalizeType = (type?: string): LessonType => {
  const value = (type ?? 'VIDEO').toUpperCase();
  if (value === 'QUIZ' || value === 'READING' || value === 'ASSIGNMENT') return value;
  return 'VIDEO';
};

/** Prefer real lessonId over topic-lesson mapping id */
const normalizeLesson = (item: BackendLesson): LessonResponse => {
  const nested = item.lesson;
  return {
    id: item.lessonId ?? nested?.id ?? nested?.lessonId ?? item.id ?? item._id ?? '',
    name: item.name ?? item.lessonName ?? item.title ?? nested?.name ?? nested?.title ?? '',
    type: normalizeType(item.type ?? item.lessonType ?? nested?.type),
    durationMinutes:
      item.durationMinutes ?? item.duration ?? nested?.durationMinutes ?? nested?.duration ?? 0,
    topicId: item.topicId ?? null,
    order: item.order ?? item.sortOrder ?? item.lessonOrder,
  };
};

const normalizePage = (
  response: BackendPage<BackendLesson> | BackendLesson[],
  fallbackPage: number,
  fallbackSize: number,
): LessonPageResponse => {
  if (Array.isArray(response)) {
    return {
      data: response.map(normalizeLesson),
      page: fallbackPage,
      size: fallbackSize,
      totalElements: response.length,
      totalPages: Math.max(1, Math.ceil(response.length / fallbackSize) || 1),
    };
  }

  const rawData = response.content ?? response.data ?? response.items ?? [];
  const totalElements = response.totalElements ?? response.totalItems ?? response.totalRecords ?? rawData.length;

  return {
    data: rawData.map(normalizeLesson),
    page: response.page ?? response.number ?? fallbackPage,
    size: response.size ?? fallbackSize,
    totalElements,
    totalPages: response.totalPages ?? Math.max(1, Math.ceil(totalElements / fallbackSize) || 1),
  };
};

export const lessonService = {
  getLessons: async (
    page = 0,
    size = 100,
    name = '',
    topicId?: string | null,
  ): Promise<LessonPageResponse> => {
    const params: Record<string, unknown> = { page, size };
    if (name.trim()) params.name = name.trim();
    if (topicId) params.topicId = topicId;
    const { data } = await apiClient.get('/lessons', { params });
    return normalizePage(data, page, size);
  },

  getLessonsByTopic: async (topicId: string): Promise<LessonResponse[]> => {
    try {
      const { data } = await apiClient.get(`/topic-lessons?topicId=${topicId}`);
      if (Array.isArray(data)) return data.map(normalizeLesson);
      return normalizePage(data, 0, 100).data;
    } catch {
      const page = await lessonService.getLessons(0, 100, '', topicId);
      return page.data;
    }
  },

  getLessonLibrary: async (name = '', page = 0, size = 10): Promise<LessonPageResponse> => {
    return lessonService.getLessons(page, size, name);
  },

  /** Lessons not yet assigned to the given topic */
  getAvailableLessons: async (topicId: string): Promise<LessonResponse[]> => {
    const { data } = await apiClient.get('/lessons/available', {
      params: { topicId },
    });
    if (Array.isArray(data)) return data.map(normalizeLesson);
    return normalizePage(data, 0, 100).data;
  },

  getLessonById: async (id: string): Promise<LessonResponse> => {
    const { data } = await apiClient.get(`/lessons/${id}`);
    return normalizeLesson(data);
  },

  createLesson: async (payload: LessonRequest): Promise<string> => {
    const { data } = await apiClient.post('/lessons', payload);
    return data;
  },

  updateLesson: async (id: string, payload: LessonRequest): Promise<string> => {
    const { data } = await apiClient.put(`/lessons/${id}`, payload);
    return data;
  },

  deleteLesson: async (id: string): Promise<string> => {
    const { data } = await apiClient.delete(`/lessons/${id}`);
    return data;
  },

  saveTopicLessonOrder: async (topicId: string, lessonIds: string[]): Promise<string> => {
    const { data } = await apiClient.put(`/topic-lessons/${topicId}/reorder`, { lessonIds });
    return data;
  },

  assignLessonToTopic: async (topicId: string, lessonId: string): Promise<string> => {
    const { data } = await apiClient.post(`/topic-lessons/${topicId}`, { lessonId });
    return data;
  },

  removeLessonFromTopic: async (topicId: string, lessonId: string): Promise<string> => {
    const { data } = await apiClient.delete(`/topic-lessons/${topicId}/${lessonId}`);
    return data;
  },
};

export default lessonService;
