import { apiClient } from './apiClient';

export interface ModuleTopicResponse {
  id: string;
  moduleId: string;
  moduleName?: string;
  moduleCode?: string;
  topicId: string;
  topicName?: string;
  topicOrder: number;
  deleted: boolean;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReorderRequest {
  topicIds: string[];
  updatedBy: string;
}

export interface ModuleTopicRequest {
  moduleId: string;
  topicId: string;
  topicOrder?: number | null;
}

interface BackendModuleTopic {
  _id?: string;
  id?: string;
  moduleTopicId?: string;
  moduleId?: string;
  moduleName?: string;
  moduleCode?: string;
  topicId?: string;
  topicName?: string;
  topicOrder?: number;
  order?: number;
  sortOrder?: number;
  position?: number;
  deleted?: boolean;
  isDeleted?: boolean;
  createdBy?: string;
  updatedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

const normalizeModuleTopic = (item: BackendModuleTopic): ModuleTopicResponse => ({
  id: item.id ?? item._id ?? item.moduleTopicId ?? '',
  moduleId: item.moduleId ?? '',
  moduleName: item.moduleName ?? '',
  moduleCode: item.moduleCode ?? '',
  topicId: item.topicId ?? '',
  topicName: item.topicName ?? '',
  topicOrder: item.topicOrder ?? item.order ?? item.sortOrder ?? item.position ?? 0,
  deleted: item.deleted ?? item.isDeleted ?? false,
  createdBy: item.createdBy ?? '',
  updatedBy: item.updatedBy ?? '',
  createdAt: item.createdAt ?? '',
  updatedAt: item.updatedAt ?? '',
});

export const moduleTopicService = {
  /** POST /api/module-topics - Add topic to module */
  addTopicToModule: async (payload: ModuleTopicRequest): Promise<ModuleTopicResponse> => {
    const { data } = await apiClient.post('/module-topics', payload);
    return normalizeModuleTopic(data);
  },

  /** GET /api/module-topics - Get all module-topic records */
  getAllModuleTopics: async (): Promise<ModuleTopicResponse[]> => {
    const { data } = await apiClient.get('/module-topics');
    const items = Array.isArray(data) ? data : data?.data ?? data?.content ?? data?.items ?? [];
    return items.map(normalizeModuleTopic);
  },

  /** GET /api/module-topics/module/{moduleId} - Get topics by module */
  getModuleTopics: async (moduleId: string): Promise<ModuleTopicResponse[]> => {
    const { data } = await apiClient.get(`/module-topics/module/${moduleId}`);
    const items = Array.isArray(data) ? data : data?.data ?? data?.content ?? data?.items ?? [];
    return items.map(normalizeModuleTopic);
  },

  /** GET /api/module-topics/{id} - Get module-topic by ID */
  getModuleTopicById: async (id: string): Promise<ModuleTopicResponse> => {
    const { data } = await apiClient.get(`/module-topics/${id}`);
    return normalizeModuleTopic(data);
  },

  /** GET /api/module-topics/topic/{topicId} - Get modules by topic */
  getModulesByTopic: async (topicId: string): Promise<ModuleTopicResponse[]> => {
    const { data } = await apiClient.get(`/module-topics/topic/${topicId}`);
    const items = Array.isArray(data) ? data : data?.data ?? data?.content ?? data?.items ?? [];
    return items.map(normalizeModuleTopic);
  },

  /** PUT /api/module-topics/{id} - Update module-topic */
  updateModuleTopic: async (id: string, payload: Partial<ModuleTopicRequest>): Promise<ModuleTopicResponse> => {
    const { data } = await apiClient.put(`/module-topics/${id}`, payload);
    return normalizeModuleTopic(data);
  },

  /** DELETE /api/module-topics/{moduleId}/{topicId} - Remove topic from module */
  removeTopicFromModule: async (moduleId: string, topicId: string): Promise<void> => {
    await apiClient.delete(`/module-topics/${moduleId}/${topicId}`);
  },

  /** PUT /api/module-topics/{moduleId}/reorder - Reorder topics in module */
  reorderTopics: async (moduleId: string, payload: ReorderRequest): Promise<ModuleTopicResponse[]> => {
    const { data } = await apiClient.put(`/module-topics/${moduleId}/reorder`, payload);
    const items = Array.isArray(data) ? data : data?.data ?? data?.content ?? data?.items ?? [];
    return items.map(normalizeModuleTopic);
  },

  /** DELETE /api/module-topics/{id} - Delete module-topic by record ID */
  deleteModuleTopic: async (id: string): Promise<void> => {
    await apiClient.delete(`/module-topics/${id}`);
  },
};

export default moduleTopicService;
