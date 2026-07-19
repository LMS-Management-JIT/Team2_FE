import React, { useEffect, useState } from 'react';
import { Filter, X, Search } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

import { Pagination } from '../../components/common/Pagination';
import ClassTable from '../../components/class/ClassTable';
import ClassDetailModal from '../../components/class/ClassDetailModal';
import NotificationModal from '../../components/class/NotificationModal';
import type { NotificationProps } from '../../components/class/NotificationModal';

import { classService } from '../../services/classService';
import { useAuth } from '../../services/authService';
import { useTeacherId, useTeacherClasses } from '../../hooks/useTeacher';

interface FilterState {
  name: string;
  program: string;
  status: string;
  startDate: Date | null;
  endDate: Date | null;
}

const ITEMS_PER_PAGE = 20;

const TeacherClassPage: React.FC = () => {
  // 1. Lấy thông tin user và teacherId
  const { user: currentUser } = useAuth();
  const teacherId = useTeacherId(currentUser?.id);

  // 2. Khai báo State
  const [currentPage, setCurrentPage] = useState(1);
  const [detailModalId, setDetailModalId] = useState<string | null>(null);
  const [courses, setCourses] = useState<{ id: string; name: string }[]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [notify, setNotify] = useState<Omit<NotificationProps, 'onClose'>>({
    isOpen: false, type: 'success', title: '', message: ''
  });

  const [tempFilters, setTempFilters] = useState<FilterState>({
    name: '', program: '', status: '', startDate: null, endDate: null
  });
  const [activeFilters, setActiveFilters] = useState<FilterState>({
    name: '', program: '', status: '', startDate: null, endDate: null
  });

  // 3. Khai báo Hook dữ liệu
  const { classes, totalPages, isLoading, fetchClasses } = useTeacherClasses();

  // 4. Effects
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

  useEffect(() => {
    if (!teacherId) return;

    const formatDateForBE = (date: Date | null) => {
      if (!date) return undefined;
      return date.toISOString().split('T')[0];
    };

    fetchClasses(teacherId, {
      page: currentPage,
      size: ITEMS_PER_PAGE,
      name: activeFilters.name || undefined,
      program: activeFilters.program || undefined,
      status: activeFilters.status || undefined,
      startDate: formatDateForBE(activeFilters.startDate),
      endDate: formatDateForBE(activeFilters.endDate)
    });
  }, [teacherId, currentPage, activeFilters, fetchClasses]);

  // 5. Handlers
  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setTempFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleDateFilterChange = (name: 'startDate' | 'endDate', date: Date | null) => {
    setTempFilters(prev => ({ ...prev, [name]: date }));
  };

  const applyFilters = (e?: React.FormEvent) => {
    e?.preventDefault();
    setCurrentPage(1);
    setActiveFilters(tempFilters);
  };

  const clearFilters = () => {
    const resetValues = { name: '', program: '', status: '', startDate: null, endDate: null };
    setTempFilters(resetValues);
    setActiveFilters(resetValues);
    setCurrentPage(1);
  };

  const isFiltering = Object.values(activeFilters).some(v => v !== '' && v !== null);

  return (
    <div className="p-6 bg-gray-50 min-h-screen relative">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Lớp học</h1>
          <p className="text-gray-500 mt-1">Xem các lớp học hiện có của bạn</p>
        </div>
        <button
          onClick={() => setIsFilterOpen(!isFilterOpen)}
          className={`p-2 rounded-md transition-colors shadow-sm ${
            isFiltering || isFilterOpen ? 'bg-orange-600 text-white' : 'bg-orange-500 text-white hover:bg-orange-600'
          }`}
        >
          <Filter size={20} />
        </button>
      </div>

      {isFilterOpen && (
        <form onSubmit={applyFilters} className="bg-white p-5 rounded-xl shadow-sm border border-orange-200 mb-6 flex flex-wrap gap-4 items-end">
          {/* ... (Các input filter giữ nguyên như cũ) ... */}
          <button type="submit" className="px-4 py-2 text-white bg-orange-500 rounded-md">Lọc</button>
        </form>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-4">
        <ClassTable
          data={classes}
          onRowClick={(id) => setDetailModalId(id)}
          currentPage={currentPage}
          itemsPerPage={ITEMS_PER_PAGE}
          isLoading={isLoading}
        />
      </div>

      <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />

      <ClassDetailModal
        isOpen={detailModalId !== null}
        classId={detailModalId}
        onClose={() => setDetailModalId(null)}
      />
    </div>
  );
};

export default TeacherClassPage;