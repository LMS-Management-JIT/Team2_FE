import React, { useEffect, useState } from 'react';
import type { TeacherResponse } from "../../services/teacherService";
import { getTeacherById } from "../../services/teacherService";
import { InfoRow } from '../student/StudentDetail';

type TeacherDetailProps = {
  teacherId?: string | null;
};

export default function TeacherDetail({ teacherId }: TeacherDetailProps) {
  const [teacher, setTeacher] = useState<TeacherResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (teacherId) {
      const loadTeacher = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const data = await getTeacherById(teacherId);
          setTeacher(data);
        } catch (err: any) {
          setError(err?.response?.data?.message || 'Không thể tải thông tin giảng viên');
          console.error(err);
        } finally {
          setIsLoading(false);
        }
      };

      loadTeacher();
    } else {
      setTeacher(null);
    }
  }, [teacherId]);
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-orange-500 border-t-transparent mb-4"></div>
        <p className="text-gray-500 font-medium">Đang tải thông tin giảng viên...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-20 text-center text-red-500">
        {error}
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="py-20 text-center text-red-500">
        Không tìm thấy thông tin giảng viên!
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Thông tin giảng viên */}
      <div className="border border-orange-400 rounded-xl p-6 lg:p-8 shadow-sm bg-white">
        <InfoRow label="Họ và tên" value={teacher.fullName} />
        <InfoRow label="Số điện thoại" value={teacher.phoneNumber} />
        <InfoRow label="Email" value={teacher.email} />
        <InfoRow label="Ngày sinh" value={teacher.dayOfBirth ? teacher.dayOfBirth.split("T")[0] : 'Không có'} />
        <InfoRow label="Giới tính" value={teacher.gender} />
        <InfoRow label="Địa chỉ" value={teacher.address} />
        <InfoRow label="Chuyên môn" value={teacher.specialization} />
        <InfoRow label="Bằng cấp / Học vị" value={teacher.qualification} />
        <InfoRow label="Chứng chỉ" value={teacher.certifications} />
        
        <div className="grid grid-cols-12 gap-4 py-3 border-b border-gray-100 last:border-b-0">
          <div className="col-span-4 lg:col-span-3 font-semibold text-gray-800">Tình trạng</div>
          <div className="col-span-8 lg:col-span-9 text-gray-700 font-medium">
            : <span className={`font-medium ${teacher.available ? 'text-green-600' : 'text-red-600'}`}>
              {teacher.available ? 'Đang giảng dạy' : 'Ngừng giảng dạy'}
            </span>
          </div>
        </div>
      </div>

      {/* Lớp đang giảng dạy */}
      {teacher.classes && teacher.classes.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Lớp đang giảng dạy</h2>
          <div className="grid gap-4">
            {teacher.classes.map((cls, index) => (
              <div 
                key={index} 
                className="border border-orange-200 rounded-xl p-5 bg-orange-50/50 hover:bg-orange-50 transition-colors"
              >
                <div className="font-semibold text-lg text-gray-800">
                  {cls.className}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
