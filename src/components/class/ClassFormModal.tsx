import React, { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import * as yup from 'yup';
import ClassForm from './ClassForm';
import { useClass } from '../../hooks/useClass';
import { classService } from '../../services/classService';
import NotificationModal from './NotificationModal';
import type { NotificationProps } from './NotificationModal';
interface ClassFormModalProps {
  isOpen: boolean;
  classId: string | null;
  onClose: () => void;
  onSuccess: () => void;
}

const ClassFormModal: React.FC<ClassFormModalProps> = ({ isOpen, classId, onClose, onSuccess }) => {
  const { classDetail, isLoading, fetchClassById } = useClass();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [notify, setNotify] = useState<Omit<NotificationProps, 'onClose'>>({
    isOpen: false,
    type: 'success',
    title: '',
    message: ''
  });

  useEffect(() => {
    if (isOpen && classId) {
      fetchClassById(classId);
    }
  }, [isOpen, classId, fetchClassById]);

  useEffect(() => {
    if (!isOpen) {
      setNotify(prev => ({ ...prev, isOpen: false }));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isEditMode = !!classId;

const classSchema = yup.object().shape({
    name: yup.string()
      .trim()
      .min(3, 'Tên lớp không được để trống và phải có ít nhất 3 ký tự!'),

    startDate: yup.date().required('Vui lòng chọn ngày bắt đầu')
      .test('is-not-past', 'Lớp học tạo mới không thể bắt đầu từ trong quá khứ!', function (value) {
        if (isEditMode || !value) return true;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const start = new Date(value);
        start.setHours(0, 0, 0, 0);

        return start.getTime() >= today.getTime();
      }),

    endDate: yup.date().required('Vui lòng chọn ngày kết thúc')
      .test('is-after-start', 'Ngày kết thúc không thể diễn ra trước ngày bắt đầu!', function (value) {
        const { startDate } = this.parent;
        if (!startDate || !value) return true;

        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(value);
        end.setHours(0, 0, 0, 0);

        return end.getTime() >= start.getTime();
      })
      .test('min-duration', 'Thời lượng lớp học quá ngắn. Tối thiểu phải là 7 ngày!', function (value) {
        const { startDate } = this.parent;
        if (!startDate || !value) return true;

        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(value);
        end.setHours(0, 0, 0, 0);

        const diffTime = end.getTime() - start.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays >= 7;
      }),

    status: yup.string()
        .oneOf(['ACTIVE', 'INACTIVE', 'COMPLETED', 'CANCELLED'], 'Trạng thái không hợp lệ!')
        .test('valid-active', 'Không thể set ACTIVE khi hiện tại không nằm trong khoảng thời gian diễn ra lớp học!', function (value) {
          if (value !== 'ACTIVE') return true;
          const { startDate, endDate } = this.parent;
          if (!startDate || !endDate) return true;

          const today = new Date();
          today.setHours(0, 0, 0, 0);

          const start = new Date(startDate);
          start.setHours(0, 0, 0, 0);

          const end = new Date(endDate);
          end.setHours(0, 0, 0, 0);

          return today.getTime() >= start.getTime() && today.getTime() <= end.getTime();
        })
        .test('valid-completed', 'Lớp học chưa đến ngày kết thúc, không thể set trạng thái COMPLETED!', function (value) {
          if (value !== 'COMPLETED') return true;
          const { endDate } = this.parent;
          if (!endDate) return true;

          const today = new Date();
          today.setHours(0, 0, 0, 0);

          const end = new Date(endDate);
          end.setHours(0, 0, 0, 0);

          return end.getTime() <= today.getTime();
        }),
    scheduleDays: yup.array()
          .of(yup.number())
          .min(1, 'Vui lòng chọn ít nhất 1 ngày học trong tuần!'),

        startTime: yup.string()
          .required('Vui lòng chọn giờ bắt đầu!'),

        endTime: yup.string()
          .required('Vui lòng chọn giờ kết thúc!')
          .test('is-after-start-time', 'Giờ kết thúc phải lớn hơn giờ bắt đầu!', function (value) {
            const { startTime } = this.parent;
            if (!startTime || !value) return true;
            // So sánh chuỗi trực tiếp, ví dụ "21:30" > "18:30"
            return value > startTime;
          })
});
  const handleSubmit = async (data: any) => {
      try {
        const dataToValidate = {
          ...data,
          startDate: data.startDate ? new Date(data.startDate) : undefined,
          endDate: data.endDate ? new Date(data.endDate) : undefined,
        };

        await classSchema.validate(dataToValidate);

        data.name = data.name.trim();

      } catch (validationError: any) {
        // Bắt lỗi từ Yup và ném ra Notification
        setNotify({
          isOpen: true,
          type: 'error',
          title: 'Dữ liệu không hợp lệ',
          message: validationError.message
        });
        return;
      }
    setIsSubmitting(true);
    try {
      if (isEditMode ) {
        await classService.updateClass(classId, data);
        setNotify({
          isOpen: true,
          type: 'success',
          title: 'Cập nhật thành công',
          message: `Lớp học "${data.name}" đã được cập nhật thành công!`
        });
      } else {
        await classService.createClass(data);
        setNotify({
          isOpen: true,
          type: 'success',
          title: 'Tạo mới thành công',
          message: `Lớp học "${data.name}" đã được tạo thành công!`
        });
      }
    } catch (error: any) {
          console.error("Lỗi:", error);
          const status = error.response?.status;
          const backendError = error.response?.data?.message || error.response?.data || "Dữ liệu không hợp lệ hoặc lỗi kết nối!";

          if (status === 404 || (status === 400 && backendError.includes("không tồn tại"))) {
            setNotify({
              isOpen: true, type: 'error', title: 'Dữ liệu không tồn tại',
              message: 'Lớp học này đã bị xóa hoặc không còn tồn tại trên hệ thống!'
            });
            onSuccess();
          } else {
            setNotify({
              isOpen: true, type: 'error', title: 'Thao tác thất bại',
              message: backendError
            });
          }
        } finally {
          setIsSubmitting(false);
        }
        };

  const handleCloseNotification = () => {
    setNotify(prev => ({ ...prev, isOpen: false }));

    if (notify.type === 'success') {
      onSuccess();
      onClose();
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
<div className="bg-white rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto relative p-4 md:p-6">
          <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors">
            <X size={24} />
          </button>

          {isLoading && isEditMode ? (
                      <div className="flex flex-col items-center justify-center p-10 text-gray-500 gap-3">
                         <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
                         <p>Đang tải dữ liệu cũ...</p>
                      </div>
                    ) : (
                      <div>
                        <ClassForm
                          isEditMode={isEditMode}
                          initialData={isEditMode && classDetail ? classDetail : undefined}
                          isSubmitting={isSubmitting}
                          onSubmit={handleSubmit}
                        />
                      </div>
                    )}
        </div>
      </div>

      <NotificationModal
        isOpen={notify.isOpen}
        type={notify.type}
        title={notify.title}
        message={notify.message}
        onClose={handleCloseNotification}
      />
    </>
  );
};

export default ClassFormModal;