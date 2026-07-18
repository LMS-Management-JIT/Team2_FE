import { useState, useCallback } from 'react';
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { 
  type TeacherResponse, 
  type TeacherRequest,
  type TeacherListResponse,
  getAllTeachers,
  createTeacher as createTeacherService,
  updateTeacher as updateTeacherService,
  deleteTeacher as deleteTeacherService
} from '../services/teacherService';

export const useTeacher = () => {
  const queryClient = useQueryClient();

  // State for list
  const [teachers, setTeachers] = useState<TeacherResponse[]>([]);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all teachers (with pagination and filters)
  const fetchTeachers = useCallback(async (
    page = 1,
    size = 20,
    keyword = "",
    classId = "",
    available = ""
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      const response: TeacherListResponse = await getAllTeachers(
        page, 
        size, 
        keyword, 
        classId, 
        available
      );
      setTeachers(response.items || []);
      setTotalPages(response.totalPages || 0);
      return response;
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || 'Không thể tải danh sách giảng viên';
      setError(message);
      console.error(err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);



  // Create teacher
  const createTeacher = async (teacherData: TeacherRequest) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await createTeacherService(teacherData);
      toast.success("Thêm giảng viên thành công");
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
      return { success: true, data: result };
    } catch (err: any) {
      const message = err?.response?.data?.message || 
                     err?.message || 
                     "Thêm giảng viên thất bại";
      setError(message);
      toast.error(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  // Update teacher
  const updateTeacher = async (id: string, teacherData: TeacherRequest) => {
    setError(null);
    try {
      const result = await updateTeacherService(id, teacherData);
      toast.success("Cập nhật giảng viên thành công");
      return { success: true, data: result };
    } catch (err: any) {
      const message = err?.response?.data?.message || 
                     err?.message || 
                     "Cập nhật giảng viên thất bại";
      setError(message);
      toast.error(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  // Delete teacher
  const deleteTeacher = async (id: string, deletedBy: string = "admin") => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await deleteTeacherService(id, deletedBy);
      toast.success("Xóa giảng viên thành công");
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
      return { success: true, data: result };
    } catch (err: any) {
      const message = err?.response?.data?.message || 
                     err?.message || 
                     "Xóa giảng viên thất bại";
      setError(message);
      toast.error(message);
      return { success: false, message, status: err.response?.status };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    // Data
    teachers,
    totalPages,
    isLoading,
    error,

    // Functions
    fetchTeachers,
    createTeacher,
    updateTeacher,
    deleteTeacher,
  };
};
