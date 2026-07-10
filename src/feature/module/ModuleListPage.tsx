import { Filter, Plus, Search, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import ModuleDeleteModal from '../../components/module/ModuleDeleteModal';
import ModuleFormModal from '../../components/module/ModuleFormModal';
import ModuleTable from '../../components/module/ModuleTable';
import moduleService from '../../services/moduleService';
import type { ModuleRequest, ModuleResponse } from '../../services/moduleService';

const getApiErrorMessage = (error: unknown, fallback: string) => {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (error as { response?: { data?: unknown; status?: number } }).response;
    const data = response?.data;

    if (typeof data === 'string') return data;
    if (typeof data === 'object' && data !== null && 'message' in data) {
      const message = (data as { message?: unknown }).message;
      if (typeof message === 'string') return message;
    }
    if (response?.status) return `${fallback} (HTTP ${response.status})`;
  }

  return fallback;
};

const ModuleListPage = () => {
  const [modules, setModules] = useState<ModuleResponse[]>([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(5);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [keyword, setKeyword] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [formModule, setFormModule] = useState<ModuleResponse | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteModule, setDeleteModule] = useState<ModuleResponse | null>(null);

  const fetchModules = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await moduleService.getModules(page, size, keyword);
      setModules(response.data);
      setTotalPages(response.totalPages);
      setTotalElements(response.totalElements);
    } catch (fetchError) {
      console.error('Lỗi tải danh sách module:', fetchError);
      setError(getApiErrorMessage(fetchError, 'Không thể tải danh sách module. Vui lòng thử lại sau.'));
    } finally {
      setIsLoading(false);
    }
  }, [keyword, page, size]);

  useEffect(() => {
    fetchModules();
  }, [fetchModules]);

  useEffect(() => {
    if (successMessage) {
      const timer = window.setTimeout(() => setSuccessMessage(''), 2500);
      return () => window.clearTimeout(timer);
    }
  }, [successMessage]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setKeyword(searchInput.trim());
    setPage(0);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setKeyword('');
    setPage(0);
  };

  const handleOpenCreate = () => {
    setFormModule(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (module: ModuleResponse) => {
    setFormModule(module);
    setIsFormOpen(true);
  };

  const handleSubmitForm = async (payload: ModuleRequest) => {
    setIsSubmitting(true);
    setError('');

    try {
      if (formModule) {
        await moduleService.updateModule(formModule.id, payload);
        setSuccessMessage('Cập nhật module thành công.');
      } else {
        await moduleService.createModule(payload);
        setSuccessMessage('Thêm mới module thành công.');
        setPage(0);
      }

      setIsFormOpen(false);
      setFormModule(null);
      await fetchModules();
    } catch (submitError) {
      console.error('Lỗi lưu module:', submitError);
      setError(getApiErrorMessage(submitError, 'Không thể lưu thông tin module. Vui lòng kiểm tra dữ liệu và thử lại.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteModule) return;

    setIsDeleting(true);
    setError('');

    try {
      await moduleService.deleteModule(deleteModule.id);
      setSuccessMessage('Xóa module thành công.');
      setDeleteModule(null);

      if (modules.length === 1 && page > 0) {
        setPage((currentPage) => currentPage - 1);
      } else {
        await fetchModules();
      }
    } catch (deleteError) {
      console.error('Lỗi xóa module:', deleteError);
      setError(getApiErrorMessage(deleteError, 'Không thể xóa module. Vui lòng thử lại sau.'));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSizeChange = (nextSize: number) => {
    setSize(nextSize);
    setPage(0);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-6">
      <div className="mb-5 flex flex-col gap-4 sm:mb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Danh sách module</h1>
          <p className="mt-1 text-sm text-gray-500">Quản lý mã module, tên học phần và mô tả chương trình.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Bộ lọc"
            onClick={() => setIsFilterOpen((isOpen) => !isOpen)}
            className={[
              'flex h-11 w-11 items-center justify-center rounded-md text-white shadow-sm transition-colors',
              isFilterOpen || keyword ? 'bg-orange-600' : 'bg-orange-500 hover:bg-orange-600',
            ].join(' ')}
          >
            <Filter size={20} />
          </button>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="flex h-11 w-11 items-center justify-center rounded-md bg-orange-500 text-white shadow-sm transition-colors hover:bg-orange-600"
            aria-label="Thêm mới"
          >
            <Plus size={22} />
          </button>
        </div>
      </div>

      {isFilterOpen && (
        <form
          onSubmit={handleSearch}
          className="mb-5 flex flex-col gap-3 rounded-lg border border-orange-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              className="w-full rounded-md border border-gray-300 py-2.5 pl-10 pr-10 text-sm outline-none transition focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
              placeholder="Tìm theo mã module, tên module..."
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                aria-label="Xóa tìm kiếm"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <button
            type="submit"
            className="rounded-md bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
          >
            Tìm kiếm
          </button>
        </form>
      )}

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="mb-4 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      <div className="rounded-lg bg-white p-2 shadow-sm sm:p-5">
        {isLoading ? (
          <div className="flex min-h-[260px] items-center justify-center text-sm text-gray-500">
            Đang tải danh sách module...
          </div>
        ) : (
          <ModuleTable
            modules={modules}
            page={page}
            size={size}
            totalPages={totalPages}
            totalElements={totalElements}
            onPageChange={setPage}
            onSizeChange={handleSizeChange}
            onEdit={handleOpenEdit}
            onDelete={setDeleteModule}
          />
        )}
      </div>

      <ModuleFormModal
        isOpen={isFormOpen}
        initialData={formModule}
        isSubmitting={isSubmitting}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSubmitForm}
      />

      <ModuleDeleteModal
        isOpen={Boolean(deleteModule)}
        module={deleteModule}
        isDeleting={isDeleting}
        onClose={() => setDeleteModule(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default ModuleListPage;
