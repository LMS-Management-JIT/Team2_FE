import { useState, useCallback } from 'react';
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// Import toàn bộ service dưới dạng object
import * as studentService from '../services/studentService';
import type {
  StudentResponse,
  StudentRequest
} from '../services/studentService';

// =========================================================
// NHÓM 1: CÁC HOOK DÙNG REACT QUERY (Dành cho component)
// =========================================================

export const useStudentList = (
  page = 1,
  size = 20,
  keyword = "",
  classId = "",
  status = ""
) => {
  return useQuery({
    queryKey: ["students", page, size, keyword, classId, status],
    queryFn: () =>
      studentService.getAllStudents(page, size, keyword, classId, status),
  });
};

export const useStudentDetail = (id?: string) => {
  return useQuery({
    queryKey: ["student-detail", id],
    queryFn: () => studentService.getStudentDetail(id!),
    enabled: !!id,
  });
};

// =========================================================
// NHÓM 2: HOOK DÀNH CHO ADMIN (CRUD - Dùng state + service)
// =========================================================

export const useStudentAdmin = () => {
  const queryClient = useQueryClient();

  const [students, setStudents] = useState<StudentResponse[]>([]);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStudents = useCallback(async (
    page = 1,
    size = 20,
    keyword = "",
    classId = "",
    status = ""
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await studentService.getAllStudents(page, size, keyword, classId, status);
      setStudents(response.items || []);
      setTotalPages(response.totalPages || 0);
      return response;
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || 'Không thể tải danh sách học viên';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getStudent = async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await studentService.getStudentDetail(id);
      return { success: true, data: result };
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || "Không thể tải chi tiết học viên";
      setError(message);
      toast.error(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const createStudent = async (studentData: StudentRequest) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await studentService.createStudent(studentData);
      toast.success("Thêm học viên thành công");
      queryClient.invalidateQueries({ queryKey: ["students"] });
      return { success: true, data: result };
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || "Thêm học viên thất bại";
      setError(message);
      toast.error(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const updateStudent = async (id: string, studentData: StudentRequest) => {
    setError(null);
    try {
      const result = await studentService.updateStudent(id, studentData);
      toast.success("Cập nhật học viên thành công");
      queryClient.invalidateQueries({ queryKey: ["students"] });
      return { success: true, data: result };
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || "Cập nhật học viên thất bại";
      setError(message);
      toast.error(message);
      return { success: false, message };
    }
  };

  const deleteStudent = async (id: string, deletedBy: string = "admin") => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await studentService.deleteStudent(id, deletedBy);
      toast.success("Xóa học viên thành công");
      queryClient.invalidateQueries({ queryKey: ["students"] });
      return { success: true, data: result };
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || "Xóa học viên thất bại";
      setError(message);
      toast.error(message);
      return { success: false, message, status: err.response?.status };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    students,
    totalPages,
    isLoading,
    error,
    fetchStudents,
    getStudent,
    createStudent,
    updateStudent,
    deleteStudent,
  };
};
