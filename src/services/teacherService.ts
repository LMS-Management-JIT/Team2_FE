import axios from 'axios';

export interface TeacherResponse {
  id: string;
  profileId: string;
  specialization: string;
  qualification: string;
  certifications: string;
  available: boolean;
  deleted: boolean;
  createDate: string;
  updateDate: string;
  createdBy: string;
  updatedBy: string;
  classNames: string[];
}

export interface TeacherStatsResponse {
  totalClasses: number;
  totalStudents: number;
}

export interface TeacherScheduleResponse {
  id: string;
  classId: string;
  className: string;
  title: string;
  sessionDate: string;
  startTime: string;
  endTime: string;
  location: string;
}
const API_URL = 'http://localhost:1010/api/teachers';

const getAuthHeaders = () => {
  const tokenRow = document.cookie
    .split('; ')
    .find(row => row.startsWith('accessToken='));

  const token = tokenRow ? tokenRow.split('=')[1] : null;

  return {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };
};
export const teacherService = {

      getTeacherIdByAccountId: async (accountId: string) => {
        const response = await axios.get<{teacherId: string}>(`${API_URL}/account/${accountId}/id`, getAuthHeaders());
        return response.data.teacherId;
      },
  getAllTeachers: async () => {
    const response = await axios.get<TeacherResponse[]>(API_URL, getAuthHeaders());
    return response.data;
  },

  getTeacherDetail: async (id: string) => {
    const response = await axios.get<TeacherResponse>(`${API_URL}/${id}`, getAuthHeaders());
    return response.data;
  },

  getTeacherStats: async (id: string) => {
    const response = await axios.get<TeacherStatsResponse>(`${API_URL}/${id}/stats`, getAuthHeaders());
    return response.data;
  },

  getTeacherSchedules: async (id: string) => {
    const response = await axios.get<TeacherScheduleResponse[]>(`${API_URL}/${id}/schedules`, getAuthHeaders());
    return response.data;
  },
  getTeacherClasses: async (teacherId: string, params: any) => {
      const response = await axios.get(`${API_URL}/${teacherId}/classes`, {
          params,
          ...getAuthHeaders()
      });
      return response.data;
  }
};