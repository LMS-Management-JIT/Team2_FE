import { apiClient } from './apiClient';

export type TopicStatus = 'PUBLISHED' | 'DRAFT';

export interface TopicResponse {
  id: string;
  name: string;
  status: TopicStatus;
  lessonCount: number;
  totalDurationMinutes: number;
}

export interface TopicRequest {
  name: string;
  status?: TopicStatus;
}

export interface TopicPageResponse {
  data: TopicResponse[];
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

interface BackendTopic {
  _id?: string;
  id?: string;
  topicId?: string;
  name?: string;
  topicName?: string;
  title?: string;
  status?: string;
  lessonCount?: number;
  lessonsCount?: number;
  totalLessons?: number;
  totalDurationMinutes?: number;
  durationMinutes?: number;
  totalDuration?: number;
}

const normalizeStatus = (status?: string): TopicStatus => {
  const value = (status ?? 'DRAFT').toUpperCase();
  return value === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT';
};

const normalizeTopic = (item: BackendTopic): TopicResponse => ({
  id: item.id ?? item.topicId ?? item._id ?? '',
  name: item.name ?? item.topicName ?? item.title ?? '',
  status: normalizeStatus(item.status),
  lessonCount: item.lessonCount ?? item.lessonsCount ?? item.totalLessons ?? 0,
  totalDurationMinutes: item.totalDurationMinutes ?? item.durationMinutes ?? item.totalDuration ?? 0,
});

const normalizePage = (
  response: BackendPage<BackendTopic> | BackendTopic[],
  fallbackPage: number,
  fallbackSize: number,
): TopicPageResponse => {
  if (Array.isArray(response)) {
    return {
      data: response.map(normalizeTopic),
      page: fallbackPage,
      size: fallbackSize,
      totalElements: response.length,
      totalPages: Math.max(1, Math.ceil(response.length / fallbackSize) || 1),
    };
  }

  const rawData = response.content ?? response.data ?? response.items ?? [];
  const totalElements = response.totalElements ?? response.totalItems ?? response.totalRecords ?? rawData.length;

  return {
    data: rawData.map(normalizeTopic),
    page: response.page ?? response.number ?? fallbackPage,
    size: response.size ?? fallbackSize,
    totalElements,
    totalPages: response.totalPages ?? Math.max(1, Math.ceil(totalElements / fallbackSize) || 1),
  };
};

export const topicService = {
  getTopics: async (page = 0, size = 10, name = ''): Promise<TopicPageResponse> => {
    const params: Record<string, unknown> = { page, size };
    if (name.trim()) params.name = name.trim();
    const { data } = await apiClient.get('/topics', { params });
    return normalizePage(data, page, size);
  },

  getTopicById: async (id: string): Promise<TopicResponse> => {
    const { data } = await apiClient.get(`/topics/${id}`);
    return normalizeTopic(data);
  },

  createTopic: async (payload: TopicRequest): Promise<string> => {
    const { data } = await apiClient.post('/topics', payload);
    return data;
  },

  updateTopic: async (id: string, payload: TopicRequest): Promise<string> => {
    const { data } = await apiClient.put(`/topics/${id}`, payload);
    return data;
  },

  deleteTopic: async (id: string): Promise<string> => {
    const { data } = await apiClient.delete(`/topics/${id}`);
    return data;
  },
};

export default topicService;
