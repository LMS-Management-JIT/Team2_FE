import { useCallback, useState } from 'react';
import { courseService, type CourseRequest, type CourseResponse } from '../services/courseService';

export const useCourse = () => {
  const [courses, setCourses] = useState<CourseResponse[]>([]);
  const [courseDetail, setCourseDetail] = useState<CourseResponse | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = useCallback(async (params?: Record<string, any>) => {
    setIsLoading(true);
    setError(null);
    try {
      // Page 1-based (backend trả về page bắt đầu từ 1)
      const page = params?.page ?? 1;
      const size = params?.size ?? 10;
      const courseName = params?.courseName ?? params?.name ?? params?.keyword ?? '';
      const response = await courseService.getCourses(page, size, courseName);
      setCourses(response.data);
      setTotalPages(response.totalPages);
    } catch (err: any) {
      setError(err.message || 'Không thể tải danh sách khóa học');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchCourseById = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await courseService.getCourseById(id);
      setCourseDetail(data);
    } catch (err: any) {
      setError(err.message || 'Không thể tải chi tiết khóa học');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createCourse = async (courseData: CourseRequest) => {
    setIsLoading(true);
    setError(null);
    try {
      await courseService.createCourse(courseData);
      return true;
    } catch (err: any) {
      setError(err.message || 'Lỗi khi tạo khóa học mới');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const updateCourse = async (id: string, courseData: CourseRequest) => {
    setIsLoading(true);
    setError(null);
    try {
      await courseService.updateCourse(id, courseData);
      return true;
    } catch (err: any) {
      setError(err.message || 'Lỗi khi cập nhật khóa học');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const removeCourse = async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await courseService.deleteCourse(id);
      return { success: true };
    } catch (err: any) {
      const status = err.response?.status;
      const message = err.response?.data?.message || err.response?.data || 'Lỗi khi xóa khóa học';
      setError(message);
      return { success: false, status, message };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    courses,
    totalPages,
    courseDetail,
    isLoading,
    error,
    fetchCourses,
    fetchCourseById,
    createCourse,
    updateCourse,
    removeCourse,
  };
};
