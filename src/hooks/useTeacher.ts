import { useState, useEffect, useCallback } from 'react';
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// Import toàn bộ service dưới dạng object teacherService
import * as teacherService from '../services/teacherService';
import type {
  TeacherResponse,
  TeacherRequest,
  TeacherStatsResponse,
  TeacherScheduleResponse
} from '../services/teacherService';

// =========================================================
// NHÓM 1: CÁC HOOK DÀNH CHO DASHBOARD CỦA GIẢNG VIÊN
// =========================================================

export const useTeacherId = (accountId: string | undefined) => {
  const [teacherId, setTeacherId] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!accountId) return;

    const fetchTeacherId = async () => {
      try {
        const id = await teacherService.getTeacherIdByAccountId(accountId);
        setTeacherId(id);
      } catch (error) {
        console.warn("Chưa thể lấy Teacher ID cho tài khoản này:", error);
        setTeacherId(null as any); // Báo null nếu không có
      }
    };

    fetchTeacherId();
  }, [accountId]);

  return teacherId;
};

export const useTeacherDetail = (teacherId: string | undefined) => {
  const [data, setData] = useState<TeacherResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!teacherId) {
      setIsLoading(false);
      return;
    }
    const fetchTeacher = async () => {
      setIsLoading(true);
      try {
        const result = await teacherService.getTeacherDetail(teacherId);
        setData(result);
        setError(null);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Có lỗi xảy ra khi tải thông tin giảng viên');
      } finally {
        setIsLoading(false);
      }
    };
    fetchTeacher();
  }, [teacherId]);

  return { data, isLoading, error };
};

export const useTeacherStats = (teacherId: string | undefined) => {
  const [data, setData] = useState<TeacherStatsResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!teacherId) {
      setIsLoading(false);
      return;
    }
    const fetchStats = async () => {
      setIsLoading(true);
      try {
        const result = await teacherService.getTeacherStats(teacherId);
        setData(result);
      } catch (err: any) {
        setError('Lỗi khi tải dữ liệu thống kê');
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, [teacherId]);

  return { data, isLoading, error };
};

export const useTeacherSchedules = (teacherId: string | undefined) => {
  const [data, setData] = useState<TeacherScheduleResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!teacherId) {
      setIsLoading(false);
      return;
    }
    const fetchSchedules = async () => {
      setIsLoading(true);
      try {
        const result = await teacherService.getTeacherSchedules(teacherId);
        setData(result);
      } catch (err: any) {
        setError('Lỗi khi tải lịch giảng dạy');
      } finally {
        setIsLoading(false);
      }
    };
    fetchSchedules();
  }, [teacherId]);

  return { data, isLoading, error };
};

export const useTeacherClasses = () => {
  const [classes, setClasses] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const fetchClasses = useCallback(async (teacherId: string, params: any) => {
    setIsLoading(true);
    try {
      const data = await teacherService.getTeacherClasses(teacherId, params);
      setClasses(data.items || data); // Đảm bảo lấy đúng mảng
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error("Lỗi tải lớp học của giáo viên:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { classes, totalPages, isLoading, fetchClasses };
};

// =========================================================
// NHÓM 2: HOOK DÀNH CHO ADMIN (QUẢN LÝ CRUD GIẢNG VIÊN)
// =========================================================

export const useTeacher = () => {
  const queryClient = useQueryClient();

  const [teachers, setTeachers] = useState<TeacherResponse[]>([]);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTeachers = useCallback(async (page = 1, size = 20, keyword = "", classId = "", available = "") => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await teacherService.getAllTeachers(page, size, keyword, classId, available);
      setTeachers(response.items || []);
      setTotalPages(response.totalPages || 0);
      return response;
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || 'Không thể tải danh sách giảng viên';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getTeacher = async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await teacherService.getTeacherById(id);
      return { success: true, data: result };
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || "Không thể tải chi tiết giảng viên";
      setError(message);
      toast.error(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const createTeacher = async (teacherData: TeacherRequest) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await teacherService.createTeacher(teacherData);
      toast.success("Thêm giảng viên thành công");
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
      return { success: true, data: result };
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || "Thêm giảng viên thất bại";
      setError(message);
      toast.error(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const updateTeacher = async (id: string, teacherData: TeacherRequest) => {
    setError(null);
    try {
      const result = await teacherService.updateTeacher(id, teacherData);
      toast.success("Cập nhật giảng viên thành công");
      return { success: true, data: result };
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || "Cập nhật giảng viên thất bại";
      setError(message);
      toast.error(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const deleteTeacher = async (id: string, deletedBy: string = "admin") => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await teacherService.deleteTeacher(id, deletedBy);
      toast.success("Xóa giảng viên thành công");
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
      return { success: true, data: result };
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || "Xóa giảng viên thất bại";
      setError(message);
      toast.error(message);
      return { success: false, message, status: err.response?.status };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    teachers, totalPages, isLoading, error,
    fetchTeachers, getTeacher, createTeacher, updateTeacher, deleteTeacher,
  };
};