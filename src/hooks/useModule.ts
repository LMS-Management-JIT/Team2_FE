import { useState, useCallback } from 'react';
import { moduleService, type ModuleResponse, type ModuleRequest } from '../services/moduleService';

export const useModule = () => {
  const [modules, setModules] = useState<ModuleResponse[]>([]);
  const [moduleDetail, setModuleDetail] = useState<ModuleResponse | null>(null);

  // CẬP NHẬT: Thêm state quản lý tổng số trang
  const [totalPages, setTotalPages] = useState<number>(0);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // CẬP NHẬT: Nhận params truyền vào
  const fetchModules = useCallback(async (params?: Record<string, any>) => {
    setIsLoading(true);
    setError(null);
    try {
      // First time or reset always uses page=0 (0-based for backend)
      const page = (params?.page ?? 1) - 1;   // UI uses 1-based, backend uses 0-based
      const size = params?.size ?? 10;
      const keyword = params?.keyword ?? '';
      const response = await moduleService.getModules(page, size, keyword);
      setModules(response.data);
      setTotalPages(response.totalPages);
    } catch (err: any) {
      setError(err.message || 'Không thể tải danh sách module');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchModuleById = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await moduleService.getModuleById(id);
      setModuleDetail(data);
    } catch (err: any) {
      setError(err.message || 'Không thể tải chi tiết module');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createModule = async (moduleData: ModuleRequest) => {
    setIsLoading(true);
    setError(null);
    try {
      await moduleService.createModule(moduleData);
      return true;
    } catch (err: any) {
      setError(err.message || 'Lỗi khi tạo module mới');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const updateModule = async (id: string, moduleData: ModuleRequest) => {
    setIsLoading(true);
    setError(null);
    try {
      await moduleService.updateModule(id, moduleData);
      return true;
    } catch (err: any) {
      setError(err.message || 'Lỗi khi cập nhật module');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const removeModule = async (id: string, deletedBy: string = 'admin') => {
    setIsLoading(true);
    setError(null);
    try {
      await moduleService.deleteModule(id, deletedBy);
      return { success: true };
    } catch (err: any) {
      const status = err.response?.status;
      const message = err.response?.data?.message || err.response?.data || 'Lỗi khi xóa module';
      setError(message);
      return { success: false, status, message };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    modules,
    totalPages,
    moduleDetail,
    isLoading,
    error,
    fetchModules,
    fetchModuleById,
    createModule,
    updateModule,
    removeModule
  };
};
