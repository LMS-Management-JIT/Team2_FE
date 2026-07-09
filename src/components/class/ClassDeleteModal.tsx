import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';

interface Props {
  isOpen: boolean;
  className: string;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
}

const ClassDeleteModal: React.FC<Props> = ({ isOpen, className, onClose, onConfirm }) => {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 transform transition-all">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Xác nhận xóa</h3>
        <p className="text-gray-600 mb-6">
          Bạn có chắc chắn muốn xóa lớp <strong className="text-gray-900">{className}</strong> không? Hành động này không thể hoàn tác.
        </p>

        <div className="flex justify-end gap-3">
          {/* NÚT HỦY */}
          <button
            onClick={onClose}
            disabled={isDeleting} // Khóa nút khi đang xóa
            className="px-4 py-2 rounded-lg text-white bg-red-500 hover:bg-red-600 disabled:bg-red-400 disabled:cursor-not-allowed transition-colors font-medium shadow-[0_2px_8px_rgba(239,68,68,0.4)]"
          >
            Hủy
          </button>

          {/* NÚT ĐỒNG Ý */}
          <button
            onClick={handleConfirm}
            disabled={isDeleting}
            className="px-4 py-2 rounded-lg text-white bg-orange-500 hover:bg-orange-600 disabled:bg-orange-400 disabled:cursor-not-allowed transition-colors font-medium shadow-[0_2px_8px_rgba(249,115,22,0.4)] flex items-center justify-center gap-2 min-w-[125px]"
          >
            {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isDeleting ? 'Đang xóa...' : 'Đồng ý xóa'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClassDeleteModal;