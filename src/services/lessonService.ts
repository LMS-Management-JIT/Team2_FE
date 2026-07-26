import { apiClient } from './apiClient';

export type LessonType = 'READING' | 'LECTURE' | 'PRACTICE';

/** Matches backend LessonRequest */
export interface LessonRequest {
  lessonName: string;
  published: boolean;
  content?: string | null;
  videoUrl?: string | null;
  imageUrl?: string | null;
  duration?: number | null;
  description?: string | null;
  starterCode?: string | null;
  language?: string | null;
  type: LessonType;
}

/** Normalized lesson for UI (maps backend LessonResponse + topic-lesson joins) */
export interface LessonResponse {
  id: string;
  lessonName: string;
  /** alias of lessonName */
  name: string;
  type: LessonType;
  published: boolean;
  content?: string | null;
  videoUrl?: string | null;
  imageUrl?: string | null;
  duration: number;
  /** alias of duration */
  durationMinutes: number;
  description?: string | null;
  starterCode?: string | null;
  language?: string | null;
  topicId?: string | null;
  order?: number;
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
  published?: boolean;
  content?: string | null;
  videoUrl?: string | null;
  imageUrl?: string | null;
  durationMinutes?: number;
  duration?: number;
  description?: string | null;
  starterCode?: string | null;
  language?: string | null;
  topicId?: string | null;
  order?: number;
  sortOrder?: number;
  lessonOrder?: number;
  lesson?: {
    id?: string;
    lessonId?: string;
    name?: string;
    title?: string;
    lessonName?: string;
    type?: string;
    published?: boolean;
    content?: string | null;
    videoUrl?: string | null;
    imageUrl?: string | null;
    durationMinutes?: number;
    duration?: number;
    description?: string | null;
    starterCode?: string | null;
    language?: string | null;
  };
}

const normalizeType = (type?: string): LessonType => {
  const value = (type ?? 'READING').toUpperCase();
  if (value === 'LECTURE' || value === 'PRACTICE') return value;
  if (value === 'VIDEO') return 'LECTURE';
  if (value === 'QUIZ' || value === 'ASSIGNMENT') return 'PRACTICE';
  return 'READING';
};

/** Prefer real lessonId over topic-lesson mapping id */
const normalizeLesson = (item: BackendLesson): LessonResponse => {
  const nested = item.lesson;
  const lessonName =
    item.lessonName ??
    item.name ??
    item.title ??
    nested?.lessonName ??
    nested?.name ??
    nested?.title ??
    '';
  const duration =
    item.duration ?? item.durationMinutes ?? nested?.duration ?? nested?.durationMinutes ?? 0;

  return {
    id: item.lessonId ?? nested?.id ?? nested?.lessonId ?? item.id ?? item._id ?? '',
    lessonName,
    name: lessonName,
    type: normalizeType(item.type ?? item.lessonType ?? nested?.type),
    published: item.published ?? nested?.published ?? false,
    content: item.content ?? nested?.content ?? null,
    videoUrl: item.videoUrl ?? nested?.videoUrl ?? null,
    imageUrl: item.imageUrl ?? nested?.imageUrl ?? null,
    duration,
    durationMinutes: duration,
    description: item.description ?? nested?.description ?? null,
    starterCode: item.starterCode ?? nested?.starterCode ?? null,
    language: item.language ?? nested?.language ?? null,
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
  const totalElements =
    response.totalElements ?? response.totalItems ?? response.totalRecords ?? rawData.length;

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

  createLesson: async (payload: LessonRequest): Promise<LessonResponse> => {
    const { data } = await apiClient.post('/lessons', payload);
    return normalizeLesson(data);
  },

  updateLesson: async (id: string, payload: LessonRequest): Promise<LessonResponse> => {
    const { data } = await apiClient.put(`/lessons/${id}`, payload);
    return normalizeLesson(data);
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
