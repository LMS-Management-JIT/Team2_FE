import axios from "axios";


export type StudentClassRequest = {
  classId: string;
  status: string;
};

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
  classNames: string[];
};

const studentClient = axios.create({
  baseURL: "http://localhost:1010/api",
  timeout: 8000,
  headers: {
    Authorization:
      "Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJhZG1pbkBsbXMuY29tIiwiaWF0IjoxNzgzNTA1MTI4LCJleHAiOjE3ODM1NDExMjh9.W4C3t0rEPu_VY4jnZCUbXE0Y7iJgWNwlTyd4k0ngMln7D-SBNQI_snRj5rt5Qi2TDqIgAO3txg_hPDYg3XM_Xg",
  },
});

/**
 * GET /api/students
 */
export async function getAllStudents(): Promise<StudentResponse[]> {
  const response = await studentClient.get<StudentResponse[]>("/students");
  return response.data;
}

/**
 * GET /api/students/{id}
 */
export async function getStudentDetail(
  id: string
): Promise<StudentResponse> {
  const response = await studentClient.get<StudentResponse>(
    `/students/${id}`
  );
  return response.data;
}



/**
 * POST /api/students
 */
export async function createStudent(
  request: StudentRequest
): Promise<string> {
  const response = await studentClient.post<string>(
    "/students",
    request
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
  const response = await studentClient.put<string>(
    `/students/${id}`,
    request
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
  const response = await studentClient.delete<string>(
    `/students/${id}`,
    {
      params: {
        deletedBy,
      },
    }
  );

  return response.data;
}