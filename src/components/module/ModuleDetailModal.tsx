import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useModule } from '../../hooks/useModule';

interface ModuleDetailModalProps {
  isOpen: boolean;
  moduleId: string | null;
  onClose: () => void;
}

const ModuleDetailModal: React.FC<ModuleDetailModalProps> = ({ isOpen, moduleId, onClose }) => {
  const { moduleDetail, isLoading, error, fetchModuleById } = useModule();

  useEffect(() => {
    if (isOpen && moduleId) {
      fetchModuleById(moduleId);
    }
  }, [isOpen, moduleId, fetchModuleById]);

  if (!isOpen) return null;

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
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto relative p-6 md:p-8 lg:p-10">

        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
        >
          <X size={28} />
        </button>

        {isLoading ? (
          <div className="py-20 text-center text-gray-500">Đang tải thông tin module...</div>
        ) : error ? (
          <div className="py-20 text-center text-red-500">{error}</div>
        ) : !moduleDetail ? (
          <div className="py-20 text-center text-red-500">Không tìm thấy thông tin module!</div>
        ) : (
          <>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-8 pr-8 leading-tight">{moduleDetail.name}</h1>

            <div className="border border-orange-400 rounded-2xl p-6 lg:p-8 mb-8 shadow-sm">
              <div className="flex flex-col">
                <InfoRow label="ID" value={moduleDetail.id} />
                <InfoRow label="Mã module" value={moduleDetail.code} />
                <InfoRow label="Tên module" value={moduleDetail.name} />
                <InfoRow label="Mô tả" value={moduleDetail.description} />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ModuleDetailModal;
