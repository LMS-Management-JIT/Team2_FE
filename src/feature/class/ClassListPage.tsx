import React, { useEffect, useState } from 'react';
import { Filter, Plus, ChevronLeft, ChevronRight, X, Search } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import ClassTable from '../../components/class/ClassTable';
import ClassDeleteModal from '../../components/class/ClassDeleteModal';
import ClassDetailModal from '../../components/class/ClassDetailModal';
import ClassFormModal from '../../components/class/ClassFormModal';
import NotificationModal from '../../components/class/NotificationModal';
import type { NotificationProps } from '../../components/class/NotificationModal';
import { useClass } from '../../hooks/useClass';
import { classService } from '../../services/classService';

interface FilterState {
  name: string;
  program: string;
  status: string;
  startDate: Date | null;
  endDate: Date | null;
}

const ITEMS_PER_PAGE = 7; // Cố định 1 trang có 7 dòng

const ClassListPage: React.FC = () => {
  // LƯU Ý: Hook useClass giờ đây cần trả về thêm `totalPages`
  const { classes, totalPages, isLoading, error, fetchClasses, removeClass } = useClass();

  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState<{ id: string, name: string } | null>(null);

  const [detailModalId, setDetailModalId] = useState<string | null>(null);
  const [isFormModalOpen, setFormModalOpen] = useState(false);
  const [formModalId, setFormModalId] = useState<string | null>(null);

  const [notify, setNotify] = useState<Omit<NotificationProps, 'onClose'>>({
    isOpen: false, type: 'success', title: '', message: ''
  });

  const [courses, setCourses] = useState<{ id: string; name: string }[]>([]);

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [jumpPageInput, setJumpPageInput] = useState('');

  const [tempFilters, setTempFilters] = useState<FilterState>({
    name: '', program: '', status: '', startDate: null, endDate: null
  });

  const [activeFilters, setActiveFilters] = useState<FilterState>({
    name: '', program: '', status: '', startDate: null, endDate: null
  });

  // Fetch danh sách khóa học cho dropdown
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const data = await classService.getAllCourses();
        setCourses(data);
      } catch (err) {
        console.error("Lỗi tải danh sách chương trình học:", err);
      }
    };
    fetchCourses();
  }, []);

  // --- LOGIC FETCH DỮ LIỆU TỪ BACKEND KHI PAGE HOẶC FILTER THAY ĐỔI ---
  useEffect(() => {
    // Format Date sang dạng chuỗi YYYY-MM-DD để gửi lên Backend
    const formatDateForBE = (date: Date | null) => {
      if (!date) return undefined;
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    fetchClasses({
      page: currentPage,
      size: ITEMS_PER_PAGE,
      name: activeFilters.name || undefined,
      program: activeFilters.program || undefined,
      status: activeFilters.status || undefined,
      startDate: formatDateForBE(activeFilters.startDate),
      endDate: formatDateForBE(activeFilters.endDate)
    });
  }, [currentPage, activeFilters, fetchClasses]);

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setTempFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleDateFilterChange = (name: 'startDate' | 'endDate', date: Date | null) => {
    setTempFilters(prev => ({ ...prev, [name]: date }));
  };

  // Áp dụng bộ lọc -> Reset về trang 1
  const applyFilters = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setCurrentPage(1);
    setActiveFilters(tempFilters);
  };

  // Xóa bộ lọc -> Reset về trang 1
  const clearFilters = () => {
    const resetValues = { name: '', program: '', status: '', startDate: null, endDate: null };
    setTempFilters(resetValues);
    setActiveFilters(resetValues);
    setCurrentPage(1);
  };

  const isFiltering = activeFilters.name || activeFilters.program || activeFilters.status || activeFilters.startDate !== null || activeFilters.endDate !== null;

  // --- LOGIC PHÂN TRANG GIAO DIỆN ---
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setJumpPageInput('');
    }
  };

  const handleJumpPage = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const pageNumber = parseInt(jumpPageInput, 10);
      if (!isNaN(pageNumber) && pageNumber >= 1 && pageNumber <= totalPages) {
        handlePageChange(pageNumber);
      } else {
        alert(`Vui lòng nhập trang từ 1 đến ${totalPages}`);
      }
    }
  };

  const getPaginationGroup = () => {
    const delta = 1;
    const range = [];
    const rangeWithDots = [];
    let l;

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
        range.push(i);
      }
    }

    for (let i of range) {
      if (l) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1);
        } else if (i - l !== 1) {
          rangeWithDots.push('...');
        }
      }
      rangeWithDots.push(i);
      l = i;
    }
    return rangeWithDots;
  };

  const handleViewDetail = (id: string) => setDetailModalId(id);
  const handleCreate = () => { setFormModalId(null); setFormModalOpen(true); };
  const handleEdit = (id: string) => { setFormModalId(id); setFormModalOpen(true); };

  const handleDeleteClick = (id: string) => {
    const classToDel = classes.find(c => c.id === id);
    if (classToDel) {
      setSelectedClass({ id: classToDel.id, name: classToDel.name });
      setDeleteModalOpen(true);
    }
  };

  const confirmDelete = async () => {
    if (selectedClass) {
      const isSuccess = await removeClass(selectedClass.id, 'admin'); // Sẽ sửa sau nếu cần lấy từ token
      setDeleteModalOpen(false);
      if (isSuccess) {
        setNotify({ isOpen: true, type: 'success', title: 'Đã xóa thành công', message: `Lớp học "${selectedClass.name}" đã được xóa.` });
        // Gọi lại fetch để load lại list sau khi xóa
        fetchClasses({ page: currentPage, size: ITEMS_PER_PAGE });
      } else {
        setNotify({ isOpen: true, type: 'error', title: 'Xóa thất bại', message: "Có lỗi xảy ra khi xóa lớp học!" });
      }
    }
  };

  const handleCloseNotification = () => setNotify(prev => ({ ...prev, isOpen: false }));

  return (
    <div className="p-6 bg-gray-50 min-h-screen relative">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Lớp học</h1>
          <p className="text-gray-500 mt-1">Quản lý danh sách lớp học tại đây</p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={`p-2 rounded-md transition-colors shadow-sm ${
              isFiltering || isFilterOpen ? 'bg-orange-600 text-white' : 'bg-orange-500 text-white hover:bg-orange-600'
            }`}
          >
            <Filter size={20} />
          </button>
          <button onClick={handleCreate} className="bg-orange-500 text-white p-2 rounded-md hover:bg-orange-600 transition-colors shadow-sm">
            <Plus size={20} />
          </button>
        </div>
      </div>

      {isFilterOpen && (
        <form onSubmit={applyFilters} className="bg-white p-5 rounded-xl shadow-sm border border-orange-200 mb-6 flex flex-wrap gap-4 items-end animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="flex-1 min-w-[180px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Tên lớp</label>
            <input type="text" name="name" value={tempFilters.name} onChange={handleFilterChange} placeholder="Nhập tên lớp..." className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-orange-500" />
          </div>
          <div className="flex-1 min-w-[180px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Chương trình học</label>
            <select name="program" value={tempFilters.program} onChange={handleFilterChange} className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white">
              <option value="">Tất cả</option>
              {courses.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
            <select name="status" value={tempFilters.status} onChange={handleFilterChange} className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white">
              <option value="">Tất cả</option>
              <option value="ACTIVE">Hoạt động (ACTIVE)</option>
              <option value="INACTIVE">Tạm dừng (INACTIVE)</option>
              <option value="COMPLETED">Hoàn thành (COMPLETED)</option>
              <option value="CANCELLED">Hủy bỏ (CANCELLED)</option>
            </select>
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Ngày bắt đầu</label>
            <DatePicker selected={tempFilters.startDate} onChange={(date) => handleDateFilterChange('startDate', date)} dateFormat="dd/MM/yyyy" placeholderText="dd/mm/yyyy" className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-orange-500" isClearable />
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Ngày kết thúc</label>
            <DatePicker selected={tempFilters.endDate} onChange={(date) => handleDateFilterChange('endDate', date)} dateFormat="dd/MM/yyyy" placeholderText="dd/mm/yyyy" className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-orange-500" isClearable />
          </div>
          <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0">
            <button type="submit" className="px-4 py-2 text-white bg-orange-500 hover:bg-orange-600 rounded-md font-medium transition-colors flex items-center justify-center gap-1 h-[42px] flex-1 sm:flex-none">
              <Search size={16} /> Lọc
            </button>
            {isFiltering && (
              <button type="button" onClick={clearFilters} className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md font-medium transition-colors flex items-center justify-center gap-1 h-[42px] flex-1 sm:flex-none">
                <X size={16} /> Bỏ lọc
              </button>
            )}
          </div>
        </form>
      )}

      {error && (
        <div className="text-red-500 mb-4 p-3 bg-red-50 rounded-md border border-red-200">{error}</div>
      )}

      {isLoading ? (
        <div className="flex justify-center p-10 text-gray-500">Đang tải dữ liệu từ máy chủ...</div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Truyền trực tiếp danh sách classes (đã được BE cắt 7 dòng) vào Table */}
            <ClassTable data={classes} onEdit={handleEdit} onDelete={handleDeleteClick} onRowClick={handleViewDetail} />
            {classes.length === 0 && (
              <div className="p-8 text-center text-gray-500">Không tìm thấy lớp học nào phù hợp với điều kiện lọc.</div>
            )}
          </div>

          {totalPages > 0 && (
            <div className="flex items-center justify-center gap-12 pt-6 pb-2 mt-2">
              <div className="flex items-center gap-2">
                <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-colors bg-white">
                  <ChevronLeft size={16} />
                </button>
                {getPaginationGroup().map((item, index) => (
                  <button key={index} onClick={() => typeof item === 'number' && handlePageChange(item)} disabled={item === '...'} className={`w-9 h-9 flex items-center justify-center rounded-lg border font-medium transition-colors ${item === currentPage ? 'bg-orange-500 text-white border-orange-500 shadow-sm' : item === '...' ? 'border-transparent text-gray-500 cursor-default bg-transparent' : 'border-gray-200 text-gray-600 hover:bg-gray-50 bg-white'}`}>
                    {item}
                  </button>
                ))}
                <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-colors bg-white">
                  <ChevronRight size={16} />
                </button>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-500 font-medium">
                <span>Trang {currentPage} / {totalPages}</span>
                <div className="flex items-center gap-2">
                  <span>Đến trang:</span>
                  <input type="text" value={jumpPageInput} onChange={(e) => setJumpPageInput(e.target.value.replace(/[^0-9]/g, ''))} onKeyDown={handleJumpPage} placeholder="VD: 5" className="w-16 px-2 py-1.5 border border-gray-300 rounded-lg outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 text-center text-gray-700 transition-shadow" />
                </div>
              </div>
            </div>
          )}
        </>
      )}

      <ClassDetailModal isOpen={detailModalId !== null} classId={detailModalId} onClose={() => setDetailModalId(null)} />
      <ClassFormModal isOpen={isFormModalOpen} classId={formModalId} onClose={() => setFormModalOpen(false)} onSuccess={() => fetchClasses({ page: currentPage, size: ITEMS_PER_PAGE })} />
      <ClassDeleteModal isOpen={isDeleteModalOpen} className={selectedClass?.name || ''} onClose={() => setDeleteModalOpen(false)} onConfirm={confirmDelete} />
      <NotificationModal isOpen={notify.isOpen} type={notify.type} title={notify.title} message={notify.message} onClose={handleCloseNotification} />
    </div>
  );
};

export default ClassListPage;