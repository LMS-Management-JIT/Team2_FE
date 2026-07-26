import React, { useEffect } from 'react'
import { School, GraduationCap } from 'lucide-react'
import { StatCard } from '../../components/dashboard/StatCard'
import { ScheduleCard } from '../../components/teacher/ScheduleCard'

import { useAuth } from '../../services/authService'
import { setupOneSignal } from '../../config/oneSignal'
import {
  useTeacherId,
  useTeacherDetail,
  useTeacherStats,
  useTeacherSchedules
} from '../../hooks/useTeacher'

export default function TeacherDashboardPage() {
  const { user, accountId, oneSignalHash } = useAuth();

    // Lấy ID tài khoản linh hoạt
    const currentAccountId = accountId || user?.uid || (user as any)?.id;

    useEffect(() => {
      if (currentAccountId) {
        setupOneSignal(String(currentAccountId), oneSignalHash)
          .catch((err) => console.error("❌ Lỗi khởi tạo OneSignal:", err));
      } else {
        console.warn("⚠️ Không tìm thấy Account ID để khởi tạo OneSignal!");
      }
    }, [currentAccountId, oneSignalHash]);

  const teacherId = useTeacherId(accountId);

  const {
    data: teacherProfile,
    isLoading: isProfileLoading,
    error: profileError
  } = useTeacherDetail(teacherId);

  const {
    data: stats,
    isLoading: isStatsLoading
  } = useTeacherStats(teacherId);

  const {
    data: schedules,
    isLoading: isSchedulesLoading
  } = useTeacherSchedules(teacherId);

  if (accountId && teacherId === undefined) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-blue-500 font-medium">Đang xác thực thông tin giảng viên...</div>
      </div>
    );
  }

  if (accountId && teacherId === null) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-red-500 font-medium bg-red-50 p-4 rounded-lg border border-red-200">
          Tài khoản của bạn chưa được liên kết với hồ sơ giảng viên nào!
        </div>
      </div>
    );
  }

  if (isProfileLoading || isStatsLoading || isSchedulesLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-gray-500 font-medium">Đang tải dữ liệu dashboard...</div>
      </div>
    );
  }

  if (profileError) {
    return <div className="p-8 text-center text-red-500">Lỗi khi tải thông tin: {profileError}</div>;
  }

  const totalClasses = stats?.totalClasses || 0;
  const totalStudents = stats?.totalStudents || 0;

  const handleOpenActionModal = (id: string) => {
    console.log('Mở modal cho lịch dạy có ID:', id);
  }

  return (
    <section aria-label="Teacher Dashboard" className="mx-auto w-full max-w-7xl space-y-8 p-4">
      {/* 1. THỐNG KÊ */}
      <div className="grid w-full max-w-3xl grid-cols-1 gap-6 md:grid-cols-2">
        <StatCard
          id="teacher-classes"
          label="Tổng lớp học của bạn"
          value={totalClasses}
          icon={School}
        />
        <StatCard
          id="teacher-students"
          label="Tổng học viên"
          value={totalStudents}
          icon={GraduationCap}
        />
      </div>

      {/* 2. THÔNG TIN CHUYÊN MÔN  */}
      {teacherProfile && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h2 className="mb-4 text-xl font-bold text-gray-800">Thông tin chuyên môn</h2>
          <div className="text-gray-600 space-y-2">
            <p><span className="font-semibold">Chuyên môn:</span> {teacherProfile.specialization || 'Chưa cập nhật'}</p>
            <p><span className="font-semibold">Bằng cấp:</span> {teacherProfile.qualification || 'Chưa cập nhật'}</p>
            <p><span className="font-semibold">Chứng chỉ:</span> {teacherProfile.certifications || 'Chưa cập nhật'}</p>
            <p>
              <span className="font-semibold">Trạng thái: </span>
              <span className={teacherProfile.available ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                {teacherProfile.available ? 'Sẵn sàng nhận lớp' : 'Đang bận / Nghỉ phép'}
              </span>
            </p>
          </div>
        </div>
      )}

      {/* 3. LỊCH GIẢNG DẠY SẮP TỚI */}
      <div>
        <h2 className="mb-4 text-xl font-bold text-gray-800">Lịch giảng dạy của bạn</h2>
        {schedules && schedules.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {schedules.map((item) => (
              <ScheduleCard
                key={item.id}
                time={`${item.startTime || '??:??'} - ${item.endTime || '??:??'}`}
                day={item.sessionDate || 'Chưa xếp lịch'}
                title={item.className || 'Lớp học không tên'}
                desc={item.title || 'Buổi học tiêu chuẩn'}
                footerText={item.location || 'Phòng học mặc định'}
                isAnnouncement={false}
                onActionClick={() => handleOpenActionModal(item.id)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-100 text-center text-gray-500">
            Hiện tại bạn không có lịch giảng dạy nào sắp tới.
          </div>
        )}
      </div>
    </section>
  )
}