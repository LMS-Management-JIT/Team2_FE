import { apiClient } from './apiClient';

export interface CourseResponse {
  id: string;
  courseName: string;
  description: string;
  thumbnailUrl: string;
}

export interface CourseRequest {
  courseName: string;
  description: string;
  thumbnailUrl: string;
}

export interface CoursePageResponse {
  data: CourseResponse[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface CourseModuleMapping {
  id: string;
  courseId: string;
  courseName?: string;
  moduleId: string;
  moduleName?: string;
  moduleCode?: string;
  sortOrder: number;
  deleted: boolean;
  createdBy?: string;
  updatedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReorderModulesRequest {
  moduleIds: string[];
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

interface BackendCourse {
  _id?: string;
  id?: string;
  courseId?: string;
  courseName?: string;
  name?: string;
  title?: string;
  description?: string;
  thumbnailUrl?: string;
  thumbnail?: string;
  imageUrl?: string;
  image?: string;
}

interface BackendCourseModuleMapping {
  _id?: string;
  id?: string;
  mappingId?: string;
  courseModuleId?: string;
  courseId?: string;
  courseName?: string;
  moduleId?: string;
  moduleName?: string;
  moduleCode?: string;
  sortOrder?: number;
  moduleOrder?: number;
  order?: number;
  position?: number;
  deleted?: boolean;
  isDeleted?: boolean;
  createdBy?: string;
  updatedBy?: string;
  createdAt?: string;
  createDate?: string;
  updatedAt?: string;
  updateDate?: string;
}

const normalizeCourse = (item: BackendCourse): CourseResponse => ({
  id: item.id ?? item.courseId ?? item._id ?? '',
  courseName: item.courseName ?? item.name ?? item.title ?? '',
  description: item.description ?? '',
  thumbnailUrl: item.thumbnailUrl ?? item.thumbnail ?? item.imageUrl ?? item.image ?? '',
});

const normalizePage = (
  response: BackendPage<BackendCourse> | BackendCourse[],
  fallbackPage: number,
  fallbackSize: number,
): CoursePageResponse => {
  if (Array.isArray(response)) {
    return {
      data: response.map(normalizeCourse),
      page: fallbackPage,
      size: fallbackSize,
      totalElements: response.length,
      totalPages: Math.max(1, Math.ceil(response.length / fallbackSize) || 1),
    };
  }

  const rawData = response.content ?? response.data ?? response.items ?? [];
  const totalElements = response.totalElements ?? response.totalItems ?? response.totalRecords ?? rawData.length;

  return {
    data: rawData.map(normalizeCourse),
    page: response.page ?? response.number ?? fallbackPage,
    size: response.size ?? fallbackSize,
    totalElements,
    totalPages: response.totalPages ?? Math.max(1, Math.ceil(totalElements / fallbackSize) || 1),
  };
};

const normalizeMapping = (item: BackendCourseModuleMapping): CourseModuleMapping => ({
  id: item.id ?? item._id ?? item.mappingId ?? item.courseModuleId ?? '',
  courseId: item.courseId ?? '',
  courseName: item.courseName ?? '',
  moduleId: item.moduleId ?? '',
  moduleName: item.moduleName ?? '',
  moduleCode: item.moduleCode ?? '',
  sortOrder: item.moduleOrder ?? item.sortOrder ?? item.order ?? item.position ?? 0,
  deleted: item.deleted ?? item.isDeleted ?? false,
  createdBy: item.createdBy ?? '',
  updatedBy: item.updatedBy ?? '',
  createdAt: item.createdAt ?? item.createDate ?? '',
  updatedAt: item.updatedAt ?? item.updateDate ?? '',
});

const toList = (data: unknown): CourseModuleMapping[] => {
  if (Array.isArray(data)) return data.map(normalizeMapping);
  const items = (data as { data?: unknown; content?: unknown; items?: unknown })?.data
    ?? (data as { data?: unknown; content?: unknown; items?: unknown })?.content
    ?? (data as { data?: unknown; content?: unknown; items?: unknown })?.items
    ?? [];
  return Array.isArray(items) ? items.map(normalizeMapping) : [];
};

export const courseService = {
  /** GET /api/courses?page=&size=&name= */
  getCourses: async (page = 0, size = 10, name = ''): Promise<CoursePageResponse> => {
    const params: Record<string, unknown> = { page, size };
    if (name.trim()) params.name = name.trim();
    const { data } = await apiClient.get('/courses', { params });
    return normalizePage(data, page, size);
  },

  /** GET /api/courses/{id} */
  getCourseById: async (id: string): Promise<CourseResponse> => {
    const { data } = await apiClient.get(`/courses/${id}`);
    return normalizeCourse(data);
  },

  /** POST /api/courses */
  createCourse: async (payload: CourseRequest): Promise<CourseResponse> => {
    const { data } = await apiClient.post('/courses', payload);
    return data ?? {};
  },

  /** PUT /api/courses/{id} */
  updateCourse: async (id: string, payload: CourseRequest): Promise<CourseResponse> => {
    const { data } = await apiClient.put(`/courses/${id}`, payload);
    return data ?? {};
  },

  /** DELETE /api/courses/{id} */
  deleteCourse: async (id: string): Promise<string> => {
    const { data } = await apiClient.delete(`/courses/${id}`);
    return data;
  },

  /** GET /api/courses/{courseId}/modules */
  getModulesOfCourse: async (courseId: string): Promise<CourseModuleMapping[]> => {
    const { data } = await apiClient.get(`/courses/${courseId}/modules`);
    return toList(data);
  },

  /** GET /api/courses/{courseId}/module-mappings */
  getModuleMappings: async (courseId: string): Promise<CourseModuleMapping[]> => {
    const { data } = await apiClient.get(`/courses/${courseId}/module-mappings`);
    return toList(data).sort((a, b) => a.sortOrder - b.sortOrder);
  },

  /** POST /api/courses/{courseId}/modules/{moduleId} */
  addModuleToCourse: async (courseId: string, moduleId: string): Promise<CourseModuleMapping> => {
    const { data } = await apiClient.post(`/courses/${courseId}/modules/${moduleId}`);
    return data ?? {};
  },

  /** DELETE /api/courses/{courseId}/modules/{moduleId} */
  removeModuleFromCourse: async (courseId: string, moduleId: string): Promise<void> => {
    await apiClient.delete(`/courses/${courseId}/modules/${moduleId}`);
  },

  /** PUT /api/courses/{courseId}/modules/reorder */
  reorderModules: async (courseId: string, payload: ReorderModulesRequest): Promise<CourseModuleMapping[]> => {
    const { data } = await apiClient.put(`/courses/${courseId}/modules/reorder`, payload);
    return toList(data);
  },
};

export default courseService;
