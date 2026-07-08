import { useState, useCallback } from 'react';
import { classService, type ClassItem } from '../services/classService';
export const useClass = () => {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [classDetail, setClassDetail] = useState<ClassItem | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchClasses = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await classService.getAllClasses();
      setClasses(data);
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
      await fetchClasses();
      return true;
    } catch (err: any) {
      setError(err.message || 'Lỗi khi tạo lớp học mới');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const removeClass = async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await classService.deleteClass(id);
      setClasses((prev) => prev.filter((c) => c.id !== id));
      return true;
    } catch (err: any) {
      setError(err.message || 'Lỗi khi xóa lớp học');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    classes,
    classDetail,
    isLoading,
    error,
    fetchClasses,
    fetchClassById,
    createNewClass,
    removeClass
  };
};