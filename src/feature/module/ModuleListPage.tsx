import React, { useEffect, useState } from 'react';
import { Filter, Plus, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { Pagination } from '../../components/common/Pagination';
import { useModule } from '../../hooks/useModule';
import ModuleTable from '../../components/module/ModuleTable';
import ModuleDetailModal from '../../components/module/ModuleDetailModal';
import ModuleFormModal from '../../components/module/ModuleFormModal';
import ModuleDeleteModal from '../../components/module/ModuleDeleteModal';


const ModuleListPage: React.FC = () => {
  const { modules, totalPages, isLoading, error, fetchModules, removeModule } = useModule();

  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedModule, setSelectedModule] = useState<{ id: string; name: string; code: string } | null>(null);

  const [detailModalId, setDetailModalId] = useState<string | null>(null);
  const [isFormModalOpen, setFormModalOpen] = useState(false);
  const [formModalId, setFormModalId] = useState<string | null>(null);

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [moduleName, setModuleName] = useState('');
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    fetchModules({
      page: currentPage,
      size: 10,
      moduleName: moduleName || undefined,
    });
  }, [currentPage, moduleName, fetchModules]);


  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setModuleName(searchInput.trim());
    setCurrentPage(1);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setModuleName('');
    setCurrentPage(1);
  };

  const handleOpenCreate = () => {
    setFormModalId(null);
    setFormModalOpen(true);
  };

  const handleEdit = (id: string) => {
    setFormModalId(id);
    setFormModalOpen(true);
  };

  const handleViewDetail = (id: string) => {
    setDetailModalId(id);
  };

  const handleDeleteClick = (id: string, name: string, code: string) => {
    setSelectedModule({ id, name: `${code} - ${name}`, code });
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedModule) return;

    const result = await removeModule(selectedModule.id);
    if (result.success) {
      toast.success('Xóa module thành công!');

      // After delete, fetch 1 more time to update the list
      await fetchModules({
        page: currentPage,
        size: 10,
        moduleName: moduleName || undefined,
      });
    } else {
      toast.error(result.message || 'Không thể xóa module');
    }
    setDeleteModalOpen(false);
    setSelectedModule(null);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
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
              isFilterOpen || moduleName ? 'bg-orange-600' : 'bg-orange-500 hover:bg-orange-600',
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
          className="mb-6 rounded-xl border border-orange-100 bg-white p-6 shadow-sm"
        >
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full rounded-xl border border-gray-300 py-3 pl-11 pr-4 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
                placeholder="Tìm theo tên module..."
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 sm:flex-none px-8 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium flex items-center justify-center gap-2 transition-all active:scale-[0.985]"
              >
                <Search size={18} /> Tìm kiếm
              </button>
               {moduleName && (
                 <button
                   type="button"
                   onClick={handleClearSearch}
                   className="px-6 py-3 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors"
                 >
                   <X size={18} />
                 </button>
               )}

            </div>
          </div>
        </form>
      )}

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {isLoading ? (
          <div className="p-8">
            {/* Skeleton Header */}
            <div className="hidden md:block mb-4">
              <div className="h-10 bg-gray-100 rounded-xl animate-pulse mb-3"></div>
            </div>

            {/* Skeleton Rows */}
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl animate-pulse">
                  <div className="w-10 h-5 bg-gray-200 rounded"></div>
                  <div className="w-24 h-5 bg-gray-200 rounded"></div>
                  <div className="flex-1 h-5 bg-gray-200 rounded"></div>
                  <div className="w-48 h-5 bg-gray-200 rounded"></div>
                  <div className="w-20 h-8 bg-gray-200 rounded-xl"></div>
                </div>
              ))}
            </div>

            {/* Loading text */}
            <div className="flex justify-center mt-8 text-sm text-gray-500 items-center gap-2">
              <div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
              Đang tải danh sách module...
            </div>
          </div>
        ) : (
          <>
            <ModuleTable
              data={modules}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
              onRowClick={handleViewDetail}
              currentPage={currentPage}
              itemsPerPage={10}
            />
            {modules.length === 0 && (
              <div className="p-12 text-center text-gray-500">Không tìm thấy module nào phù hợp.</div>
            )}
          </>
        )}
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />

      <ModuleDetailModal isOpen={detailModalId !== null} moduleId={detailModalId} onClose={() => setDetailModalId(null)} />
      <ModuleFormModal 
        isOpen={isFormModalOpen} 
        moduleId={formModalId} 
        onClose={() => setFormModalOpen(false)} 
        onSuccess={() => fetchModules({ page: currentPage, size: 10, moduleName })} 
      />
      <ModuleDeleteModal 
        isOpen={isDeleteModalOpen} 
        moduleName={selectedModule?.name || ''} 
        onClose={() => { setDeleteModalOpen(false); setSelectedModule(null); }} 
        onConfirm={confirmDelete} 
      />
    </div>
  );
};

export default ModuleListPage;
