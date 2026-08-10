import React, { useEffect, useState } from 'react';
import { Filter, Plus, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { Pagination } from '../../components/common/Pagination';
import { useCourse } from '../../hooks/useCourse';
import CourseTable from '../../components/course/CourseTable';
import CourseDetailModal from '../../components/course/CourseDetailModal';
import CourseFormModal from '../../components/course/CourseFormModal';
import CourseDeleteModal from '../../components/course/CourseDeleteModal';
import CourseModuleModal from '../../components/course/CourseModuleModal';

const CourseListPage: React.FC = () => {
  const { courses, totalPages, isLoading, error, fetchCourses, removeCourse } = useCourse();

  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<{ id: string; name: string } | null>(null);

  const [detailModalId, setDetailModalId] = useState<string | null>(null);
  const [isFormModalOpen, setFormModalOpen] = useState(false);
  const [formModalId, setFormModalId] = useState<string | null>(null);

  const [moduleModalCourse, setModuleModalCourse] = useState<{ id: string; name: string } | null>(null);

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [courseName, setCourseName] = useState('');
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    fetchCourses({
      page: currentPage,
      size: 10,
      courseName: courseName || undefined,
    });
  }, [currentPage, courseName, fetchCourses]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCourseName(searchInput.trim());
    setCurrentPage(1);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setCourseName('');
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

  const handleAddModule = (id: string, name: string) => {
    setModuleModalCourse({ id, name });
  };

  const handleViewDetail = (id: string) => {
    setDetailModalId(id);
  };

  const handleDeleteClick = (id: string, name: string) => {
    setSelectedCourse({ id, name });
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedCourse) return;

    const result = await removeCourse(selectedCourse.id);
    if (result.success) {
      toast.success('Xóa khóa học thành công!');

      // After delete, fetch 1 more time to update the list
      await fetchCourses({
        page: currentPage,
        size: 10,
        courseName: courseName || undefined,
      });
    } else {
      toast.error(result.message || 'Không thể xóa khóa học');
    }
    setDeleteModalOpen(false);
    setSelectedCourse(null);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">Danh sách khóa học</h1>
          <p className="mt-1 text-sm text-gray-500">Quản lý khóa học, thêm module vào khóa học và sắp xếp thứ tự module.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Bộ lọc"
            onClick={() => setIsFilterOpen((isOpen) => !isOpen)}
            className={[
              'flex h-11 w-11 items-center justify-center rounded-md text-white shadow-sm transition-colors',
              isFilterOpen || courseName ? 'bg-orange-600' : 'bg-orange-500 hover:bg-orange-600',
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
          className="mb-6 rounded-2xl border border-orange-100 bg-white p-5 md:p-6 shadow-sm"
        >
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full rounded-xl border border-gray-300 py-3 pl-11 pr-4 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
                placeholder="Tìm theo tên khóa học..."
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 md:flex-none px-8 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium flex items-center justify-center gap-2 transition-all active:scale-[0.985]"
              >
                <Search size={18} /> Tìm kiếm
              </button>
              {courseName && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="px-6 py-3 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors flex items-center justify-center"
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
      {isLoading ? (
        <div className="flex justify-center p-10 text-gray-500">Đang tải dữ liệu từ máy chủ...</div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden min-h-[400px]">
          <CourseTable
            data={courses}
            onEdit={handleEdit}
            onAddModule={handleAddModule}
            onDelete={handleDeleteClick}
            onRowClick={handleViewDetail}
            currentPage={currentPage}
            itemsPerPage={10}
          />
          {courses.length === 0 && (
            <div className="p-12 text-center text-gray-500">Không tìm thấy khóa học nào phù hợp.</div>
          )}
        </div>
      )}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />

      <CourseDetailModal isOpen={detailModalId !== null} courseId={detailModalId} onClose={() => setDetailModalId(null)} />
      <CourseFormModal
        isOpen={isFormModalOpen}
        courseId={formModalId}
        onClose={() => setFormModalOpen(false)}
        onSuccess={() => fetchCourses({ page: currentPage, size: 10, courseName })}
      />
      <CourseDeleteModal
        isOpen={isDeleteModalOpen}
        courseName={selectedCourse?.name || ''}
        onClose={() => { setDeleteModalOpen(false); setSelectedCourse(null); }}
        onConfirm={confirmDelete}
      />
      <CourseModuleModal
        isOpen={moduleModalCourse !== null}
        courseId={moduleModalCourse?.id}
        courseName={moduleModalCourse?.name}
        onClose={() => setModuleModalCourse(null)}
      />
    </div>
  );
};

export default CourseListPage;
