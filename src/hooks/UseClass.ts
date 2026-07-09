import { useState, useCallback } from 'react';
import { classService, type ClassItem } from '../services/classService';

export const useClass = () => {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [classDetail, setClassDetail] = useState<ClassItem | null>(null);

  // CẬP NHẬT: Thêm state quản lý tổng số trang
  const [totalPages, setTotalPages] = useState<number>(0);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // CẬP NHẬT: Nhận params truyền vào
  const fetchClasses = useCallback(async (params?: Record<string, any>) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await classService.getAllClasses(params);
      setClasses(response.items); // Mảng 7 data row từ Backend
      setTotalPages(response.totalPages); // Tổng số trang từ Backend
    } catch (err: any) {
      setError(err.message || 'Không thể tải danh sách lớp học');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchClassById = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await classService.getClassDetail(id);
      setClassDetail(data);
    } catch (err: any) {
      setError(err.message || 'Không thể tải chi tiết lớp học');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createNewClass = async (classData: Omit<ClassItem, 'id'>) => {
    setIsLoading(true);
    setError(null);
    try {
      await classService.createClass(classData);
      return true;
    } catch (err: any) {
      setError(err.message || 'Lỗi khi tạo lớp học mới');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const removeClass = async (id: string, deletedBy: string = 'admin') => {
      setIsLoading(true);
      setError(null);
      try {
        await classService.deleteClass(id, deletedBy);
        return { success: true };
      } catch (err: any) {
        const status = err.response?.status;
        const message = err.response?.data?.message || err.response?.data || 'Lỗi khi xóa lớp học';
        setError(message);
        return { success: false, status, message }; // Trả về chi tiết lỗi
      } finally {
        setIsLoading(false);
      }
    };

  return {
    classes,
    totalPages,
    classDetail,
    isLoading,
    error,
    fetchClasses,
    fetchClassById,
    createNewClass,
    removeClass
  };
};