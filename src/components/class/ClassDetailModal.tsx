import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { CircleUser } from 'lucide-react';
import { useClass } from '../../hooks/useClass';

interface ClassDetailModalProps {
  isOpen: boolean;
  classId: string | null;
  onClose: () => void;
}
interface Instructor {
  id: string;
  name: string;
  avatarUrl?: string;
}
const ClassDetailModal: React.FC<ClassDetailModalProps> = ({ isOpen, classId, onClose }) => {
  // Lấy dữ liệu và hàm fetch từ custom hook
  const { classDetail, isLoading, error, fetchClassById } = useClass();

  // Gọi API lấy chi tiết khi modal mở và có classId
  useEffect(() => {
    if (isOpen && classId) {
      fetchClassById(classId);
    }
  }, [isOpen, classId, fetchClassById]);

  // Nếu modal đóng thì không render gì cả
  if (!isOpen) return null;

  // Component hiển thị từng hàng thông tin (giữ nguyên từ Page cũ)
  const InfoRow = ({ label, value }: { label: string; value: string | number | undefined }) => (
    <div className="grid grid-cols-12 gap-4 py-3">
      <div className="col-span-4 lg:col-span-3 font-semibold text-gray-800">{label}</div>
      <div className="col-span-8 lg:col-span-9 text-gray-700 font-medium">
        : {value || 'Đang cập nhật'}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto relative p-6 lg:p-10">

        {/* Nút Tắt Modal */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
        >
          <X size={28} />
        </button>

        {/* Xử lý các trạng thái Loading, Error, và Không có dữ liệu */}
        {isLoading ? (
          <div className="py-20 text-center text-gray-500">Đang tải thông tin lớp học...</div>
        ) : error ? (
          <div className="py-20 text-center text-red-500">{error}</div>
        ) : !classDetail ? (
          <div className="py-20 text-center text-red-500">Không tìm thấy thông tin lớp học!</div>
        ) : (
          /* Render toàn bộ UI chi tiết khi có dữ liệu */
          <>
            <h1 className="text-4xl font-bold text-gray-900 mb-8 pr-8">{classDetail.name}</h1>

            <div className="border border-orange-400 rounded-xl p-6 lg:p-8 mb-8 shadow-sm">
              <div className="flex flex-col">
                <InfoRow label="Tên" value={classDetail.name} />
                <InfoRow label="Mô tả" value={classDetail.description} />
                <InfoRow label="Chương trình học" value={classDetail.program} />
                <InfoRow label="Ngày bắt đầu" value={classDetail.startDate} />
                <InfoRow label="Dự kiến kết thúc" value={classDetail.endDate} />
                <InfoRow label="Trạng thái" value={classDetail.status} />
                <InfoRow label="Ngày gửi mail" value={classDetail.mailDate} />
                <InfoRow label="Thời gian gửi mail" value={classDetail.mailTime} />
                <InfoRow label="Thời lượng học (giờ)" value={classDetail.duration} />
                <InfoRow label="Ghi chú" value={classDetail.note} />
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Giảng viên</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Ở đây Backend trả về biến 'teachers' thay vì 'instructors' như cũ */}
                {classDetail.teachers && classDetail.teachers.length > 0 ? (
                  classDetail.teachers.map((teacher: any) => (
                    <div
                      key={teacher.id}
                      className="border border-orange-200 rounded-xl p-6 flex flex-col items-center justify-center bg-white shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center border-2 border-orange-100">
                        <CircleUser size={60} className="text-orange-300" />
                      </div>
                      <p className="text-sm font-bold text-gray-800 text-center uppercase">
                        {teacher.name}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 col-span-full">Chưa có thông tin giảng viên.</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ClassDetailModal;