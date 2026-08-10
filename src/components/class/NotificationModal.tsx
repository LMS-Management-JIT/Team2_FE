import React from 'react';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

export interface NotificationProps {
  isOpen: boolean;
  type: 'success' | 'error';
  title?: string;
  message: string;
  onClose: () => void;
}

const NotificationModal: React.FC<NotificationProps> = ({
  isOpen,
  type,
  title,
  message,
  onClose
}) => {
  if (!isOpen) return null;

  const isSuccess = type === 'success';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 transform transition-all relative text-center">

        {/* Nút X góc phải */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={20} />
        </button>

        {/* Icon theo trạng thái (Success: Cam, Error: Đỏ) */}
        <div className="flex justify-center mb-4">
          {isSuccess ? (
            <CheckCircle className="text-orange-500 w-16 h-16 animate-bounce" strokeWidth={1.5} />
          ) : (
            <AlertCircle className="text-red-500 w-16 h-16 animate-pulse" strokeWidth={1.5} />
          )}
        </div>

        {/* Tiêu đề (Success: Cam, Error: Đỏ) */}
        <h3 className={`text-xl font-bold mb-2 ${isSuccess ? 'text-orange-600' : 'text-red-600'}`}>
          {title || (isSuccess ? 'Thành công!' : 'Có lỗi xảy ra!')}
        </h3>

        {/* Nội dung thông báo */}
        <p className="text-gray-600 mb-6 whitespace-pre-wrap">
          {message}
        </p>

        {/* Nút xác nhận */}
        <button
          onClick={onClose}
          className={`px-8 py-2.5 rounded-lg text-white font-medium transition-colors shadow-sm w-full
            ${isSuccess
              ? 'bg-orange-500 hover:bg-orange-600 shadow-[0_2px_8px_rgba(249,115,22,0.4)]'
              : 'bg-red-500 hover:bg-red-600 shadow-[0_2px_8px_rgba(239,68,68,0.4)]'
            }`}
        >
          Đóng
        </button>
      </div>
    </div>
  );
};

export default NotificationModal;