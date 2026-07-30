import React, { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useModule } from '../../hooks/useModule';
import type { ModuleRequest } from '../../services/ModuleService';

interface ModuleFormModalProps {
  isOpen: boolean;
  moduleId: string | null;
  onClose: () => void;
  onSuccess: () => void;
}


const ModuleFormModal: React.FC<ModuleFormModalProps> = ({ isOpen, moduleId, onClose, onSuccess }) => {
  const { moduleDetail, fetchModuleById, createModule, updateModule } = useModule();
  const [formData, setFormData] = useState<ModuleRequest>({
    code: '',
    name: '',
    description: '',
  });
  const [originalData, setOriginalData] = useState<ModuleRequest>({
    code: '',
    name: '',
    description: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditMode = !!moduleId;

  useEffect(() => {
    if (isOpen && moduleId) {
      fetchModuleById(moduleId);
    } else if (isOpen && !moduleId) {
      setFormData({ code: '', name: '', description: '' });
    }
  }, [isOpen, moduleId, fetchModuleById]);

  useEffect(() => {
    if (moduleDetail && isEditMode) {
      const data = {
        code: moduleDetail.code,
        name: moduleDetail.name,
        description: moduleDetail.description || '',
      };
      setFormData(data);
      setOriginalData(data);
    }
  }, [moduleDetail, isEditMode]);


  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.code.trim() || !formData.name.trim()) {
      toast.error('Mã module và Tên module là bắt buộc!');
      return;
    }

    setIsSubmitting(true);

    try {
      if (isEditMode && moduleId) {
        const success = await updateModule(moduleId, formData);
        if (success) {
          toast.success('Cập nhật module thành công!');
          onSuccess();
          onClose();
        }
      } else {
        const success = await createModule(formData);
        if (success) {
          toast.success('Tạo module mới thành công!');
          onSuccess();
          onClose();
        }
      }
    } catch (err: any) {
      toast.error(err.message || 'Có lỗi xảy ra khi lưu module');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const hasChanges = isEditMode && (
    formData.code.trim() !== originalData.code.trim() ||
    formData.name.trim() !== originalData.name.trim() ||
    formData.description.trim() !== originalData.description.trim()
  );

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div className="bg-white rounded-2xl shadow-lg w-full max-w-2xl relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 z-10"
          >
            <X size={24} />
          </button>

           <div className="p-6 md:p-8">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8">
              {isEditMode ? 'Cập nhật Module' : 'Thêm Module Mới'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mã module <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="code"
                  value={formData.code}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 text-gray-800"
                  placeholder="VD: MOD-001"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tên module <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 text-gray-800"
                  placeholder="VD: Lập trình Web nâng cao"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mô tả</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 text-gray-800 resize-y"
                  placeholder="Nhập mô tả chi tiết về module..."
                  disabled={isSubmitting}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="px-6 py-2.5 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || (isEditMode && !hasChanges)}
                  className="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 text-white rounded-xl font-medium flex items-center gap-2 transition-colors disabled:cursor-not-allowed"
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isSubmitting ? 'Đang lưu...' : isEditMode ? 'Cập nhật' : 'Tạo mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

    </>
  );
};

export default ModuleFormModal;
