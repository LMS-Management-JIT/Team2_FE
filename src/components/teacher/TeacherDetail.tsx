import { useEffect, useState } from 'react';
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
        <InfoRow label="Giới tính" value={teacher.gender ? teacher.gender : 'Không có'} />
        <InfoRow label="Địa chỉ" value={teacher.address ? teacher.address : 'Không có'} />
        <InfoRow label="Chuyên môn" value={teacher.specialization ? teacher.specialization : 'Không có'} />
        <InfoRow label="Bằng cấp / Học vị" value={teacher.qualification ? teacher.qualification : 'Không có'} />
        <InfoRow label="Chứng chỉ" value={teacher.certifications ? teacher.certifications : 'Không có'} />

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
            {teacher.classes.map((cls, index) => {
              const getStatusBadge = (status?: string) => {
                const upper = status?.toUpperCase();
                switch (upper) {
                  case 'ACTIVE':
                    return <span className="px-3 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">Hoạt động</span>;
                  case 'INACTIVE':
                    return <span className="px-3 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">Tạm dừng</span>;
                  case 'COMPLETED':
                    return <span className="px-3 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">Hoàn thành</span>;
                  case 'CANCELLED':
                    return <span className="px-3 py-1 text-xs font-medium bg-red-100 text-red-700 rounded-full">Đã hủy</span>;
                  default:
                    return <span className="px-3 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">{status || 'Không xác định'}</span>;
                }
              };

              return (
                <div 
                  key={index} 
                  className="border border-orange-200 rounded-xl p-6 bg-white hover:shadow-md transition-all"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="font-semibold text-xl text-gray-800">
                      {cls.className}
                    </div>
                    {getStatusBadge(cls.status)}
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
                    <div>
                      <span className="text-gray-500">Chương trình:</span>{' '}
                      <span className="font-medium text-gray-700">{cls.program || 'Không có'}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Thời gian:</span>{' '}
                      <span className="font-medium text-gray-700">
                        {cls.startDate} — {cls.endDate}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
