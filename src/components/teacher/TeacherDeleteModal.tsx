import React from 'react';

// type TeacherDeleteModalProps = {
//   isOpen: boolean;
//   teacherName: string;
//   onClose: () => void;
//   onConfirm: () => void;
// };

const TeacherDeleteModal: React.FC<{
  isOpen: boolean;
  teacherName: string;
  onClose: () => void;
  onConfirm: () => void;
}> = ({ isOpen, teacherName, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 transform transition-all">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Xác nhận xóa</h3>
        <p className="text-gray-600 mb-6">
          Bạn có chắc chắn muốn xóa giảng viên <strong className="text-gray-900">{teacherName}</strong> không? 
          Hành động này không thể hoàn tác.
        </p>

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-white bg-red-500 hover:bg-red-600 transition-colors font-medium shadow-[0_2px_8px_rgba(239,68,68,0.4)]"
          >
            Hủy
          </button>

          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg text-white bg-orange-500 hover:bg-orange-600 transition-colors font-medium shadow-[0_2px_8px_rgba(249,115,22,0.4)]"
          >
            Đồng ý xóa
          </button>
        </div>
      </div>
    </div>
  );
};

export default TeacherDeleteModal;
