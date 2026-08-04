import React, { useEffect, useState } from 'react';
import { X, CircleUser } from 'lucide-react';
import { useClass } from '../../hooks/UseClass';
import NotificationModal from './NotificationModal';

interface ClassDetailModalProps {
  isOpen: boolean;
  classId: string | null;
  onClose: () => void;
  onRefresh?: () => void;
}

const ClassDetailModal: React.FC<ClassDetailModalProps> = ({ isOpen, classId, onClose, onRefresh }) => {
  const { classDetail, isLoading, error, fetchClassById } = useClass();

  const [notify, setNotify] = useState({
    isOpen: false,
    title: '',
    message: ''
  });

  useEffect(() => {
    if (isOpen && classId) {
      fetchClassById(classId);
    }
  }, [isOpen, classId, fetchClassById]);

  useEffect(() => {
    if (isOpen && error) {
      if (typeof error === 'string' && (error.includes('404') || error.toLowerCase().includes('không tìm thấy'))) {
        setNotify({
          isOpen: true,
          title: 'Lớp học không tồn tại',
          message: 'Lớp học này đã bị xóa hoặc không còn tồn tại trên hệ thống!'
        });
      }
    }
  }, [isOpen, error]);

  const handleCloseNotification = () => {
    setNotify({ ...notify, isOpen: false });
    if (onRefresh) {
      onRefresh();
    }
    onClose();
  };

  if (!isOpen) return null;
const formatSchedule = (days?: number[]) => {
    if (!days || days.length === 0) return 'Chưa có lịch';
    const dayMap: { [key: number]: string } = { 1: 'Thứ 2', 2: 'Thứ 3', 3: 'Thứ 4', 4: 'Thứ 5', 5: 'Thứ 6', 6: 'Thứ 7', 7: 'CN' };
    return days.map(d => dayMap[d]).join(', ');
  };

  const formatTime = (start?: string, end?: string) => {
    if (!start || !end) return 'Chưa có thời gian';
    return `${start} - ${end}`;
  };

 const InfoRow = ({ label, value }: { label: string; value: string | number | undefined }) => (
     <div className="grid grid-cols-1 md:grid-cols-12 gap-1 md:gap-4 py-2 md:py-3 border-b border-gray-100 last:border-0">
       <div className="md:col-span-4 lg:col-span-3 font-semibold text-gray-800 text-sm md:text-base">{label}</div>
       <div className="md:col-span-8 lg:col-span-9 text-gray-700 font-medium text-sm md:text-base">
         <span className="hidden md:inline mr-1">:</span> {value || 'Đang cập nhật'}
       </div>
     </div>
   );

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto relative p-6 lg:p-10">

          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
          >
            <X size={28} />
          </button>

          {isLoading ? (
            <div className="py-20 text-center text-gray-500">Đang tải thông tin lớp học...</div>
          ) : error && !notify.isOpen ? (
            // Chỉ hiện thị UI lỗi gốc nếu không phải lỗi 404 đang được pop-up xử lý
            <div className="py-20 text-center text-red-500">{error}</div>
          ) : !classDetail && !isLoading && !notify.isOpen ? (
            <div className="py-20 text-center text-red-500">Không tìm thấy thông tin lớp học!</div>
          ) : classDetail && (
            <>
              <h1 className="text-4xl font-bold text-gray-900 mb-8 pr-8">{classDetail.name}</h1>

              <div className="border border-orange-400 rounded-xl p-6 lg:p-8 mb-8 shadow-sm">
                <div className="flex flex-col">
                  <InfoRow label="Tên" value={classDetail.name} />
                  <InfoRow label="Mô tả" value={classDetail.description} />
                  <InfoRow label="Chương trình học" value={classDetail.program} />
                  <InfoRow label="Ngày bắt đầu" value={classDetail.startDate} />
                  <InfoRow label="Dự kiến kết thúc" value={classDetail.endDate} />
                  <InfoRow label="Lịch học trong tuần" value={formatSchedule(classDetail.scheduleDays)} />
                  <InfoRow label="Khung giờ học" value={formatTime(classDetail.startTime, classDetail.endTime)} />
                  <InfoRow label="Trạng thái" value={classDetail.status} />
                  <InfoRow label="Ghi chú" value={classDetail.note} />
                </div>
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Giảng viên</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {classDetail.instructors && classDetail.instructors.length > 0 ? (
                    classDetail.instructors.map((teacher) => (
                      <div
                        key={teacher.id}
                        className="border border-orange-200 rounded-xl p-6 flex flex-col items-center justify-center bg-white shadow-sm hover:shadow-md transition-shadow"
                      >
                        <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center border-2 border-orange-100">
                          <CircleUser size={60} className="text-orange-300" />
                        </div>
                        <p className="text-sm font-bold text-gray-800 text-center uppercase mt-3">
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

      <NotificationModal
        isOpen={notify.isOpen}
        type="error"
        title={notify.title}
        message={notify.message}
        onClose={handleCloseNotification}
      />
    </>
  );
};

export default ClassDetailModal;