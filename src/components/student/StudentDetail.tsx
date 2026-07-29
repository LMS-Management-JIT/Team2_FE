import React, { useEffect, useState } from 'react';
import type { StudentResponse } from "../../services/studentService";
import { getStudentDetail } from "../../services/studentService";

const formatDate = (value?: string) => value?.split("T")[0] || undefined;

type StudentDetailProps = {
  studentId?: string | null;
};

export const InfoRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="grid grid-cols-12 gap-4 py-3 border-b border-gray-100 last:border-b-0">
    <div className="col-span-4 lg:col-span-3 font-semibold text-gray-800">{label}</div>
    <div className="col-span-8 lg:col-span-9 text-gray-700 font-medium">
      : {value || 'Không có'}
    </div>
  </div>
);

export default function StudentDetail({ studentId }: StudentDetailProps) {
  const [student, setStudent] = useState<StudentResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (studentId) {
      const loadStudent = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const data = await getStudentDetail(studentId);
          setStudent(data);
        } catch (err: any) {
          setError(err?.response?.data?.message || 'Không thể tải thông tin học viên');
          console.error(err);
        } finally {
          setIsLoading(false);
        }
      };

      loadStudent();
    } else {
      setStudent(null);
      setError(null);
    }
  }, [studentId]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-orange-500 border-t-transparent mb-4"></div>
        <p className="text-gray-500 font-medium">Đang tải thông tin học viên...</p>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="py-20 text-center text-red-500">
        {error ? 'Không thể tải thông tin học viên' : 'Không tìm thấy thông tin học viên!'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Thông tin cá nhân - Họ tên nằm trong viền cam */}
      <div className="border border-orange-400 rounded-xl p-6 lg:p-8 shadow-sm bg-white">
        <div className="flex flex-col">
          <InfoRow label="Họ và tên" value={student.fullName} />
          <InfoRow label="Số điện thoại" value={student.phoneNumber} />
          <InfoRow label="Email" value={student.email} />
          <InfoRow label="Ngày sinh" value={formatDate(student.dayOfBirth)} />
          <InfoRow label="Giới tính" value={student.gender} />
          <InfoRow label="CCCD" value={student.identityNumber} />
          <InfoRow label="Ngày cấp" value={formatDate(student.issueDate)} />
          <InfoRow label="Nơi cấp" value={student.issuePlace} />
          <InfoRow label="Địa chỉ" value={student.address} />
          <InfoRow label="Trình độ học vấn" value={student.educationLevel} />
          <InfoRow label="Kết quả xét tuyển" value={student.admissionResult} />
          
          <div className="grid grid-cols-12 gap-4 py-3 border-b border-gray-100 last:border-b-0">
            <div className="col-span-4 lg:col-span-3 font-semibold text-gray-800">Nội dung phỏng vấn</div>
            <div className="col-span-8 lg:col-span-9 text-gray-700 font-medium whitespace-pre-wrap">
              : {student.interviewContent || 'Không có'}
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4 py-3 border-b border-gray-100 last:border-b-0">
            <div className="col-span-4 lg:col-span-3 font-semibold text-gray-800">Mô tả</div>
            <div className="col-span-8 lg:col-span-9 text-gray-700 font-medium whitespace-pre-wrap">
              : {student.description || 'Không có'}
            </div>
          </div>

          <InfoRow 
            label="Trạng thái học viên" 
            value={
              <span className={`font-medium ${
                student.status === 'ACTIVE' ? 'text-green-600' : 'text-red-600'
              }`}>
                {student.status === 'ACTIVE' ? 'Hoạt động' : 'Không hoạt động'}
              </span>
            } 
          />
        </div>
      </div>

      {/* Danh sách lớp học */}
      {student.classes && student.classes.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Lớp học đã đăng ký</h2>
          <div className="grid gap-4">
            {student.classes.map((cls, index) => (
              <div 
                key={index} 
                className="border border-orange-200 rounded-xl p-5 bg-white hover:shadow-md transition-all"
              >
                <div className="flex justify-between items-center">
                  <div className="font-semibold text-lg text-gray-800">
                    {cls.className}
                  </div>
                  <span className={`px-4 py-1.5 rounded-full text-sm font-medium ${
                    cls.status === 'STUDYING'
                      ? 'bg-blue-100 text-blue-700'
                      : cls.status === 'WAITING'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-green-100 text-green-700'
                  }`}>
                    {cls.status === 'STUDYING'
                      ? 'Đang học'
                      : cls.status === 'WAITING'
                      ? 'Tạm dừng'
                      : cls.status === 'FINISHED'
                      ? 'Đã hoàn thành'
                      : cls.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}