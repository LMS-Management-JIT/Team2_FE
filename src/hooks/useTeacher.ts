import { useState, useEffect, useCallback } from 'react';
import {
  teacherService,
  type TeacherResponse,
  type TeacherStatsResponse,
  type TeacherScheduleResponse
} from '../services/teacherService';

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

export const useTeachers = () => {
  const [data, setData] = useState<TeacherResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAllTeachers = async () => {
      setIsLoading(true);
      try {
        const result = await teacherService.getAllTeachers();
        setData(result);
      } catch (err: any) {
        setError(err.message || 'Lỗi khi tải danh sách giảng viên');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAllTeachers();
  }, []);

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
      }
    };

    fetchTeacherId();
  }, [accountId]);

  return teacherId;
};

export const useTeacherClasses = () => {
  const [classes, setClasses] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const fetchClasses = useCallback(async (teacherId: string, params: any) => {
    setIsLoading(true);
    try {
      const data = await teacherService.getTeacherClasses(teacherId, params);
      setClasses(data.items);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error("Lỗi tải lớp học của giáo viên:", err);
    } finally {
      setIsLoading(false);
    }
  }, []); // Dependency rỗng là đúng

  return { classes, totalPages, isLoading, fetchClasses };
};