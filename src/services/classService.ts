import { apiClient } from "./apiClient";

export interface Instructor {
  id: string;
  name: string;
  avatarUrl: string;
}

export interface ClassItem {
  id: string;
  name: string;
  program: string;
  startDate: string;
  endDate: string;
  status: string;
  courseId?: string;
  description?: string;
  note?: string;
  mailDate?: string;
  mailTime?: string;
  duration?: number;
  instructors?: Instructor[];
  scheduleDays?: number[];
    startTime?: string;
    endTime?: string;
}



apiClient.interceptors.request.use((config) => {
  const match = document.cookie.match(/(?:^|;\s*)accessToken=([^;]*)/);
  const token = match ? match[1] : null;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const formatDateForBE = (dateStr: string, isEnd: boolean = false) =>
  dateStr ? `${dateStr}${isEnd ? 'T17:00:00' : 'T00:00:00'}` : null;

const formatDateForUI = (dateStr: string) =>
  dateStr ? new Date(dateStr).toISOString().split('T')[0] : 'N/A';

export const classService = {
    getAllClasses: async (params?: Record<string, any>): Promise<{ items: ClassItem[], totalPages: number }> => {
      const { data } = await apiClient.get<any>('/classes', { params });

      const rawData = data.items || data.content || data || [];

      const items = Array.isArray(rawData) ? rawData.map((item: any) => ({
        id: item.id || '',
        name: item.className || 'Chưa có tên',
        program: item.programe || 'Chưa có',
        startDate: item.startDateClass ? new Date(item.startDateClass).toLocaleDateString('vi-VN') : 'N/A',
        endDate: item.endDateClass ? new Date(item.endDateClass).toLocaleDateString('vi-VN') : 'N/A',
        status: item.status || 'UNKNOWN',
        courseId: item.course_id || item.courseId || 'N/A',
        description: item.description || '',
        note: item.note || '',
        mailDate: item.mailDate || '',
        mailTime: item.mailTime || '',
        duration: item.duration || 0,
        instructors: item.instructors || [],
        scheduleDays: item.scheduleDays || [],
                startTime: item.startTime || '',
                endTime: item.endTime || ''
      })) : [];
        return {
        items,
        totalPages: data.totalPages || 1
      };
    },
  getClassDetail: async (id: string): Promise<ClassItem> => {
    const { data } = await apiClient.get<any>(`/classes/${id}`);
    return {
      ...data,
      id: data.id || id,
      name: data.className || 'Chưa có tên',
      program: data.programe || 'Chưa có',
      startDate: formatDateForUI(data.startDateClass),
      endDate: formatDateForUI(data.endDateClass),
      courseId: data.course_id || data.courseId || 'N/A',
      scheduleDays: data.scheduleDays || [],
            startTime: data.startTime || '',
            endTime: data.endTime || '',
      instructors: data.teachers && Array.isArray(data.teachers)
        ? data.teachers.map((t: any) => ({
            id: t.id,
            name: t.name || 'Chưa cập nhật tên',
            avatarUrl: t.avatarUrl || 'https://via.placeholder.com/100'
          }))
        : []
    };
  },

  getAllCourses: async (): Promise<{id: string, name: string}[]> => {
    const { data } = await apiClient.get<any[]>('/courses');
    return Array.isArray(data) ? data.map(c => ({ id: c.id, name: c.courseName })) : [];
  },

  createClass: async (data: Omit<ClassItem, 'id'>): Promise<string> => {
    const response = await apiClient.post<string>('/classes', {
      className: data.name,
      programe: data.program,
      startDateClass: data.startDate ? formatDateForBE(data.startDate) : undefined,
      endDateClass: data.endDate ? formatDateForBE(data.endDate, true) : undefined,
      status: data.status,
      description: data.description,
      note: data.note,
      courseId: data.courseId,
      scheduleDays: data.scheduleDays,
      startTime: data.startTime,
      endTime: data.endTime
    });
    return response.data;
  },

  updateClass: async (id: string, data: Partial<ClassItem>): Promise<string> => {
    const response = await apiClient.put<string>(`/classes/${id}`, {
      className: data.name,
      programe: data.program,
      startDateClass: data.startDate ? formatDateForBE(data.startDate) : undefined,
      endDateClass: data.endDate ? formatDateForBE(data.endDate, true) : undefined,
      status: data.status,
      description: data.description,
      note: data.note,
      courseId: data.courseId,
      scheduleDays: data.scheduleDays,
      startTime: data.startTime,
      endTime: data.endTime
    });
    return response.data;
  },

 deleteClass: async (id: string): Promise<string> => {
     const { data } = await apiClient.delete<string>(`/classes/${id}`);
     return data;
   }
};