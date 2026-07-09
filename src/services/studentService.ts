import { authClient, getAuthConfig } from "./authService";


export type StudentClassRequest = {
  classId: string;
  status: string;
};

export type StudentClassResponse = {
  classId: string;
  className: string;
  status: string;
};

export type StudentListResponse = {
  items: StudentResponse[];
  totalPages: number;
};

export async function getAllStudents(
  page = 1,
  size = 7
): Promise<StudentListResponse> {

  const config = getAuthConfig();

  const response = await authClient.get<StudentListResponse>(
    "/students",
    {
      ...config,
      params: {
        page,
        size,
      },
    }
  );

  return response.data;
}



export type StudentRequest = {
  email: string;
  fullName: string;
  phoneNumber: string;
  dayOfBirth?: string;
  gender?: string;
  address?: string;
  identityNumber?: string;
  issueDate?: string;
  issuePlace?: string;
  educationLevel?: string;
  interviewContent?: string;
  admissionResult?: string;
  description?: string;
  status: string;
  classes: StudentClassRequest[];
  requestedBy?: string;
};

export type StudentResponse = {
  id: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  dayOfBirth: string;
  gender: string;
  address: string;
  identityNumber: string;
  issueDate: string;
  issuePlace: string;
  educationLevel: string;
  interviewContent?: string;
  description?: string;
  admissionResult: string;
  status: string;
  classes: StudentClassResponse[];
};





/**
 * GET /api/students
 */
// export async function getAllStudents(): Promise<StudentResponse[]> {
//   const config = getAuthConfig();

//   const response = await authClient.get<StudentResponse[]>(
//     "/students",
//     config
//   );

//   return response.data;
// }

/**
 * GET /api/students/{id}
 */
export async function getStudentDetail(
  id: string
): Promise<StudentResponse> {
  const config = getAuthConfig();

  const response = await authClient.get<StudentResponse>(
    `/students/${id}`,
    config
  );

  return response.data;
}



/**
 * POST /api/students
 */
export async function createStudent(
  request: StudentRequest
): Promise<string> {
  const config = getAuthConfig();

  const response = await authClient.post<string>(
    "/students",
    request,
    config
  );

  return response.data;
}

/**
 * PUT /api/students/{id}
 */
export async function updateStudent(
  id: string,
  request: StudentRequest
): Promise<string> {
  const config = getAuthConfig();

  const response = await authClient.put<string>(
    `/students/${id}`,
    request,
    config
  );

  return response.data;
}

/**
 * DELETE /api/students/{id}?deletedBy=...
 */
export async function deleteStudent(
  id: string,
  deletedBy: string
): Promise<string> {
  const config = getAuthConfig();

  const response = await authClient.delete<string>(
    `/students/${id}`,
    {
      ...config,
      params: {
        deletedBy,
      },
    }
  );

  return response.data;
}