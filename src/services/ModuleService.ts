import { apiClient } from './apiClient';

export interface ModuleResponse {
  id: string;
  code: string;
  name: string;
  description: string;
}

export interface ModuleRequest {
  code: string;
  name: string;
  description: string;
}

export interface ModulePageResponse {
  data: ModuleResponse[];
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

interface BackendModule {
  _id?: string;
  id?: string;
  moduleId?: string;
  documentId?: string;
  docId?: string;
  code?: string;
  moduleCode?: string;
  module_code?: string;
  maModule?: string;
  name?: string;
  moduleName?: string;
  module_name?: string;
  tenModule?: string;
  description?: string;
  moduleDescription?: string;
  module_description?: string;
  moTa?: string;
}

interface BackendModuleRequest extends ModuleRequest {
  moduleCode: string;
  moduleName: string;
  moduleDescription: string;
}


const toBackendPayload = (payload: ModuleRequest): BackendModuleRequest => ({
  code: payload.code.trim(),
  name: payload.name.trim(),
  description: payload.description.trim(),
  moduleCode: payload.code.trim(),
  moduleName: payload.name.trim(),
  moduleDescription: payload.description.trim(),
});

const normalizeModule = (item: BackendModule): ModuleResponse => ({
  id: item.id ?? item.moduleId ?? item.documentId ?? item.docId ?? item._id ?? '',
  code: item.code ?? item.moduleCode ?? item.module_code ?? item.maModule ?? '',
  name: item.name ?? item.moduleName ?? item.module_name ?? item.tenModule ?? '',
  description: item.description ?? item.moduleDescription ?? item.module_description ?? item.moTa ?? '',
});

const normalizePage = (
  response: BackendPage<BackendModule> | BackendModule[],
  fallbackPage: number,
  fallbackSize: number,
): ModulePageResponse => {
  if (Array.isArray(response)) {
    return {
      data: response.map(normalizeModule),
      page: fallbackPage,
      size: fallbackSize,
      totalElements: response.length,
      totalPages: Math.max(1, Math.ceil(response.length / fallbackSize)),
    };
  }

  const rawData = response.content ?? response.data ?? response.items ?? [];
  const totalElements = response.totalElements ?? response.totalItems ?? response.totalRecords ?? rawData.length;

  return {
    data: rawData.map(normalizeModule),
    page: response.page ?? response.number ?? fallbackPage,
    size: response.size ?? fallbackSize,
    totalElements,
    totalPages: response.totalPages ?? Math.max(1, Math.ceil(totalElements / fallbackSize)),
  };
};

export const moduleService = {
  getModules: async (
    page = 0,
    size = 10,
    keyword = '',
    name?: string,
    status?: string
  ): Promise<ModulePageResponse> => {
    const params: Record<string, any> = { page, size };
    if (keyword) params.keyword = keyword.trim();
    if (name) params.name = name;
    if (status) params.status = status;

    const { data } = await apiClient.get<BackendPage<BackendModule> | BackendModule[]>('/modules', {
      params,
    });

    return normalizePage(data, page, size);
  },

  createModule: async (payload: ModuleRequest): Promise<string> => {
    const backendPayload = toBackendPayload(payload);
    const { data } = await apiClient.post<string>('modules', backendPayload);
    return data;
  },

  updateModule: async (id: string, payload: ModuleRequest): Promise<string> => {
    const backendPayload = toBackendPayload(payload);
    const { data } = await apiClient.put<string>(`/modules/${id}`, backendPayload);
    return data;
  },

  deleteModule: async (id: string, deletedBy: string = 'admin'): Promise<string> => {
    const { data } = await apiClient.delete<string>(`/modules/${id}`, { params: { deletedBy } });
    return data;
  },

  getModuleById: async (id: string): Promise<ModuleResponse> => {
    const { data } = await apiClient.get<BackendModule>(`/modules/${id}`);
    return normalizeModule(data);
  },
};

export default moduleService;
