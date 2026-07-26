import { apiClient } from "./apiClient";

// ==========================================
// 1. INTERFACES (Đã bổ sung đầy đủ)
// ==========================================

export type TeacherClassRequest = {
  classId: string;
};

export type TeacherClassResponse = {
  classId: string;
  className: string;
  program?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
};

export type TeacherListResponse = {
  items: TeacherResponse[];
  totalPages: number;
  totalElements?: number;
};

export type TeacherRequest = {
  email: string;
  fullName: string;
  phoneNumber: string;
  dayOfBirth?: string;
  gender?: string;
  address?: string;
  specialization?: string;
  qualification?: string;
  certifications?: string;
  available?: boolean;
  classes: TeacherClassRequest[];
  requestedBy?: string;
};

export type TeacherResponse = {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  gender?: string;
  dayOfBirth?: string;
  address?: string;
  specialization?: string;
  qualification?: string;
  certifications?: string;
  available?: boolean;
  deleted?: boolean;
  createDate?: string;
  updateDate?: string;
  createdBy?: string;
  updatedBy?: string;
  classes?: TeacherClassResponse[];
};

// Bổ sung Interface bị thiếu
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

// ==========================================
// 2. API FUNCTIONS (Dùng apiClient chuẩn)
// ==========================================

export type ClassSessionResponse = {
  id: string;
  title: string;
  sessionDate: string;
  startTime: string;
  endTime: string;
  status: string;
};

export type ClassSessionListResponse = {
  items: ClassSessionResponse[];
  totalPages: number;
  totalElements?: number;
};

/** Lấy chi tiết từng buổi học của 1 lớp (dùng cho modal lịch trình) */
export async function getClassSessions(
  classId: string,
  params?: { page?: number; size?: number }
): Promise<ClassSessionListResponse> {
  const response = await apiClient.get(`/teachers/classes/${classId}/sessions`, { params });
  return response.data;
}

export async function getAllTeachers(
  page = 1,
  size = 20,
  keyword = "",
  classId = "",
  available = ""
): Promise<TeacherListResponse> {
  const response = await apiClient.get<TeacherListResponse>("/teachers", {
    params: { page, size, keyword, classId, available },
  });
  return response.data;
}

export async function getTeacherById(id: string): Promise<TeacherResponse> {
  const response = await apiClient.get<TeacherResponse>(`/teachers/${id}`);
  return response.data;
}

export async function createTeacher(request: TeacherRequest): Promise<string> {
  const response = await apiClient.post<string>("/teachers", request);
  return response.data;
}

export async function updateTeacher(id: string, request: TeacherRequest): Promise<string> {
  const response = await apiClient.put<string>(`/teachers/${id}`, request);
  return response.data;
}

export async function deleteTeacher(id: string, deletedBy: string = "admin"): Promise<string> {
  const response = await apiClient.delete<string>(`/teachers/${id}`, {
    params: { deletedBy },
  });
  return response.data;
}

export type AttendanceStudentResponse = {
  studentId: string;
  fullName: string;
  phoneNumber: string;
  email: string;
  status: string;
  note: string;
};

export type AttendanceListResponse = {
  items: AttendanceStudentResponse[];
  totalElements?: number;
};

export type AttendanceRecord = {
  studentId: string;
  status: string;
  note: string;
};

export type ClassStudentOption = {
  studentId: string;
  fullName: string;
  phoneNumber: string;
  email: string;
};

export type ClassNotificationPayload = {
  title: string;
  category: string;
  priority: string;
  content: string;
  note: string;
  targetType: 'ALL' | 'CUSTOM';
  studentIds?: string[];
};

export async function getClassStudents(classId: string): Promise<ClassStudentOption[]> {
  const response = await apiClient.get(`/teachers/classes/${classId}/students`);
  return response.data;
}

export async function sendClassNotification(classId: string, payload: ClassNotificationPayload): Promise<string> {
  const response = await apiClient.post(`/teachers/classes/${classId}/notify`, payload);
  return response.data;
}

export async function getSessionAttendance(classId: string, sessionId: string): Promise<AttendanceListResponse> {
  const response = await apiClient.get(`/teachers/classes/${classId}/sessions/${sessionId}/attendance`);
  return response.data;
}

export async function saveSessionAttendance(
  classId: string,
  sessionId: string,
  records: AttendanceRecord[]
): Promise<string> {
  const response = await apiClient.put(`/teachers/classes/${classId}/sessions/${sessionId}/attendance`, { records });
  return response.data;
}

/** Lấy Teacher ID từ Account ID */
export async function getTeacherIdByAccountId(accountId: string): Promise<string> {
  const response = await apiClient.get<{teacherId: string}>(`/teachers/account/${accountId}/id`);
  return response.data.teacherId;
}

/** Lấy chi tiết Teacher (Alias cho getTeacherById để hook cũ không bị lỗi) */
export async function getTeacherDetail(id: string): Promise<TeacherResponse> {
  const response = await apiClient.get<TeacherResponse>(`/teachers/${id}`);
  return response.data;
}

/** Lấy danh sách lớp của một giảng viên */
export async function getTeacherClasses(teacherId: string, params?: any): Promise<any> {
  const response = await apiClient.get(`/teachers/${teacherId}/classes`, { params });
  return response.data;
}

/** Lấy thống kê của giảng viên */
export async function getTeacherStats(id: string): Promise<TeacherStatsResponse> {
  const response = await apiClient.get<TeacherStatsResponse>(`/teachers/${id}/stats`);
  return response.data;
}

/** Lấy lịch giảng dạy của giảng viên */
export async function getTeacherSchedules(id: string): Promise<TeacherScheduleResponse[]> {
  const response = await apiClient.get<TeacherScheduleResponse[]>(`/teachers/${id}/schedules`);
  return response.data;
}