import { yupResolver } from '@hookform/resolvers/yup';
import { RotateCcw, Save, X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import type { ModuleRequest, ModuleResponse } from '../../services/ModuleService';

interface ModuleFormModalProps {
  isOpen: boolean;
  initialData?: ModuleResponse | null;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (payload: ModuleRequest) => Promise<void> | void;
}

const moduleSchema: yup.ObjectSchema<ModuleRequest> = yup.object({
  code: yup.string().trim().required('Vui lòng nhập mã module'),
  name: yup.string().trim().required('Vui lòng nhập tên module'),
  description: yup.string().trim().default('').defined(),
});

const defaultValues: ModuleRequest = {
  code: '',
  name: '',
  description: '',
};

const ModuleFormModal = ({
  isOpen,
  initialData,
  isSubmitting = false,
  onClose,
  onSubmit,
}: ModuleFormModalProps) => {
  const isEditMode = Boolean(initialData);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ModuleRequest>({
    resolver: yupResolver(moduleSchema),
    defaultValues,
  });

  useEffect(() => {
    if (isOpen) {
      reset(
        initialData
          ? {
              code: initialData.code,
              name: initialData.name,
              description: initialData.description,
            }
          : defaultValues,
      );
    }
  }, [initialData, isOpen, reset]);

  if (!isOpen) return null;

  const handleReset = () => {
    reset(
      initialData
        ? {
            code: initialData.code,
            name: initialData.name,
            description: initialData.description,
          }
        : defaultValues,
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-0 backdrop-blur-[1px] sm:p-4">
      <div className="relative flex h-full w-full flex-col bg-white shadow-xl sm:h-auto sm:max-h-[92vh] sm:max-w-2xl sm:rounded-lg">
        <button
          type="button"
          aria-label="Đóng modal"
          onClick={onClose}
          className="absolute right-4 top-4 rounded p-1 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
        >
          <X size={18} />
        </button>

        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
          <div className="border-b border-gray-100 px-5 py-4 sm:px-6">
            <h2 className="pr-8 text-lg font-semibold text-gray-800">
              {isEditMode ? 'Cập nhật thông tin Module' : 'Thêm module'}
            </h2>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-6 sm:px-6">
            <div>
              <label htmlFor="module-code" className="mb-2 block text-sm font-semibold text-gray-700">
                Mã module <span className="text-red-500">*</span>
              </label>
              <input
                id="module-code"
                type="text"
                {...register('code')}
                className={[
                  'w-full rounded-md border px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:ring-1',
                  errors.code
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:border-orange-500 focus:ring-orange-500',
                ].join(' ')}
                placeholder="VD: TNH-4"
              />
              {errors.code && <p className="mt-1.5 text-sm text-red-500">{errors.code.message}</p>}
            </div>

            <div>
              <label htmlFor="module-name" className="mb-2 block text-sm font-semibold text-gray-700">
                Tên module <span className="text-red-500">*</span>
              </label>
              <input
                id="module-name"
                type="text"
                {...register('name')}
                className={[
                  'w-full rounded-md border px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:ring-1',
                  errors.name
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:border-orange-500 focus:ring-orange-500',
                ].join(' ')}
                placeholder="VD: Lập trình với C++"
              />
              {errors.name && <p className="mt-1.5 text-sm text-red-500">{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="module-description" className="mb-2 block text-sm font-semibold text-gray-700">
                Mô tả
              </label>
              <textarea
                id="module-description"
                rows={5}
                {...register('description')}
                className="w-full resize-none rounded-md border border-gray-300 px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                placeholder="Nhập mô tả module..."
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-gray-100 px-5 py-4 sm:px-6">
            <button
              type="button"
              aria-label="Reset form"
              onClick={handleReset}
              disabled={isSubmitting}
              className="flex h-10 w-12 items-center justify-center rounded-md border border-gray-300 bg-gray-50 text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RotateCcw size={18} />
            </button>
            <button
              type="submit"
              aria-label="Lưu module"
              disabled={isSubmitting}
              className="flex h-10 w-12 items-center justify-center rounded-md bg-orange-500 text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={18} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModuleFormModal;
