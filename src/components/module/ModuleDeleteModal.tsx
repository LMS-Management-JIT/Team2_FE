import React from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';

interface ModuleDeleteModalProps {
  isOpen: boolean;
  moduleName: string;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
}

const ModuleDeleteModal: React.FC<ModuleDeleteModalProps> = ({ isOpen, moduleName, onClose, onConfirm }) => {
  const [isDeleting, setIsDeleting] = React.useState(false);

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="flex gap-5">
          <div className="shrink-0 w-12 h-12 bg-red-100 text-red-500 rounded-2xl flex items-center justify-center">
            <AlertTriangle size={28} />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Xác nhận xóa</h3>
            <p className="mt-3 text-gray-600 leading-relaxed">
              Bạn có chắc chắn muốn xóa module <strong>"{moduleName}"</strong> không?<br />
              Hành động này <span className="font-semibold text-red-600">không thể hoàn tác</span>.
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-10">
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="px-7 py-3 text-gray-700 font-medium border border-gray-300 rounded-2xl hover:bg-gray-50 transition-colors"
          >
            Hủy
          </button>
          <button
            onClick={handleConfirm}
            disabled={isDeleting}
            className="px-8 py-3 bg-red-500 hover:bg-red-600 disabled:bg-red-400 text-white font-medium rounded-2xl flex items-center gap-2 transition-all shadow-md shadow-red-200"
          >
            {isDeleting && <Loader2 className="animate-spin" size={18} />}
            {isDeleting ? 'Đang xóa...' : 'Xóa module'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModuleDeleteModal;
