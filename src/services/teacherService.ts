import { apiClient } from "./apiClient";

export type TeacherClassRequest = {
  classId: string;
};

export type TeacherClassResponse = {
  classId: string;
  className: string;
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

/**
 * GET /api/teachers
 */
export async function getAllTeachers(
  page = 1,
  size = 20,
  keyword = "",
  classId = "",
  available = ""
): Promise<TeacherListResponse> {
  const response = await apiClient.get<TeacherListResponse>(
    "/teachers",
    {
      params: {
        page,
        size,
        keyword,
        classId,
        available,
      },
    }
  );

  return response.data;
}

/**
 * GET /api/teachers/{id}
 */
export async function getTeacherById(id: string): Promise<TeacherResponse> {
  const response = await apiClient.get<TeacherResponse>(`/teachers/${id}`);
  return response.data;
}

/**
 * POST /api/teachers
 */
export async function createTeacher(
  request: TeacherRequest
): Promise<string> {
  const response = await apiClient.post<string>("/teachers", request);
  return response.data;
}

/**
 * PUT /api/teachers/{id}
 */
export async function updateTeacher(
  id: string,
  request: TeacherRequest
): Promise<string> {
  const response = await apiClient.put<string>(`/teachers/${id}`, request);
  return response.data;
}

/**
 * DELETE /api/teachers/{id}
 */
export async function deleteTeacher(
  id: string,
  deletedBy: string = "admin"
): Promise<string> {
  const response = await apiClient.delete<string>(
    `/teachers/${id}`,
    {
      params: {
        deletedBy,
      },
    }
  );
  return response.data;
}
