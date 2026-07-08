import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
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

  const handleSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      if (isEditMode) {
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
      const backendError = error.response?.data?.message || error.response?.data || "Dữ liệu không hợp lệ hoặc lỗi kết nối!";

      setNotify({
        isOpen: true,
        type: 'error',
        title: 'Thao tác thất bại',
        message: backendError
      });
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
        <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto relative p-6">

          <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors">
            <X size={24} />
          </button>

          {isLoading && isEditMode ? (
            <div className="text-center p-10 text-gray-500">Đang tải dữ liệu cũ...</div>
          ) : (
            <div>
              <ClassForm
                isEditMode={isEditMode}
                initialData={isEditMode && classDetail ? classDetail : undefined}
                onSubmit={handleSubmit}
              />
              {isSubmitting && (
                <div className="text-center mt-2 text-orange-600 font-medium animate-pulse">
                  Đang lưu dữ liệu...
                </div>
              )}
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