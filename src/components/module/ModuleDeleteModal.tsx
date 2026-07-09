import { AlertTriangle } from 'lucide-react';
import type { ModuleResponse } from '../../services/moduleService';

interface ModuleDeleteModalProps {
  isOpen: boolean;
  module?: ModuleResponse | null;
  isDeleting?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const ModuleDeleteModal = ({
  isOpen,
  module,
  isDeleting = false,
  onClose,
  onConfirm,
}: ModuleDeleteModalProps) => {
  if (!isOpen || !module) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-2xl">
        <div className="flex gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-500">
            <AlertTriangle size={22} />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold text-gray-900">Xóa module học phần</h3>
            <p className="mt-2 text-sm leading-6 text-gray-600">
              Bạn có chắc chắn muốn xóa module{' '}
              <strong className="font-semibold text-gray-900">
                "{module.code} {module.name}"
              </strong>{' '}
              không? Hành động này sẽ loại bỏ hoàn toàn dữ liệu và không thể hoàn tác.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-md border border-orange-500 px-5 py-2.5 text-sm font-semibold text-orange-500 transition-colors hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="rounded-md bg-red-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? 'Đang xóa...' : 'Xóa bản ghi'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModuleDeleteModal;
