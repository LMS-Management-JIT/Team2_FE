import axios from 'axios';

export interface Instructor {
  id: string;
  name: string;
  avatarUrl: string;
}

export interface ClassItem {
  id: string;
  name: string;
  // BƯỚC 1: Giữ nguyên 'program' ở Interface để các file UI không bị lỗi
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
}

const API_CONFIG = {
  baseURL: 'http://localhost:1010/api',
  timeout: 8000,
};

const apiClient = axios.create(API_CONFIG);

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const formatDateForBE = (dateStr: string, isEnd: boolean = false) =>
  dateStr ? `${dateStr}${isEnd ? 'T17:00:00' : 'T00:00:00'}` : null;

const formatDateForUI = (dateStr: string) =>
  dateStr ? new Date(dateStr).toISOString().split('T')[0] : 'N/A';

export const classService = {
  getAllClasses: async (): Promise<ClassItem[]> => {
    const { data } = await apiClient.get<any[]>('/classes');
    return data.map(item => ({
      id: item.id || '',
      name: item.className || 'Chưa có tên',
      // BƯỚC 2: Nhận 'programe' từ BE, đổi thành 'program' cho UI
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
      instructors: item.instructors || []
    }));
  },

  getClassDetail: async (id: string): Promise<ClassItem> => {
    const { data } = await apiClient.get<any>(`/classes/${id}`);
    return {
      ...data,
      id: data.id || id,
      name: data.className || 'Chưa có tên',
      program: data.programe || 'Chưa có', // Tương tự ở đây
      startDate: formatDateForUI(data.startDateClass),
      endDate: formatDateForUI(data.endDateClass),
      courseId: data.course_id || data.courseId || 'N/A'
    };
  },

  getAllCourses: async (): Promise<{id: string, name: string}[]> => {
    const { data } = await apiClient.get<any[]>('/classes/all-courses');
    return Array.isArray(data) ? data.map(c => ({ id: c.id, name: c.courseName })) : [];
  },

  createClass: async (data: Omit<ClassItem, 'id'>): Promise<string> => {
    const response = await apiClient.post<string>('/classes', {
      className: data.name,
      // BƯỚC 3: Lấy 'program' từ UI, gửi lên BE dưới tên 'programe'
      programe: data.program,
      startDateClass: formatDateForBE(data.startDate),
      endDateClass: formatDateForBE(data.endDate, true),
      status: data.status,
      description: data.description,
      note: data.note,
      courseId: data.courseId
    });
    return response.data;
  },

  updateClass: async (id: string, data: Partial<ClassItem>): Promise<string> => {
    const response = await apiClient.put<string>(`/classes/${id}`, {
      className: data.name,
      // BƯỚC 4: Tương tự cho hàm update
      programe: data.program,
      startDateClass: formatDateForBE(data.startDate),
      endDateClass: formatDateForBE(data.endDate, true),
      status: data.status,
      description: data.description,
      note: data.note,
      courseId: data.courseId
    });
    return response.data;
  },

  deleteClass: async (id: string, deletedBy: string): Promise<string> => {
    const { data } = await apiClient.delete<string>(`/classes/${id}`, { params: { deletedBy } });
    return data;
  }
};