import React, { useEffect, useState, useRef } from 'react';
import { Filter, Plus, X, Search, ChevronDown, Check } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

import { useClass } from '../../hooks/UseClass';
import { useTeacher } from '../../hooks/useTeacher';

import { Pagination } from '../../components/common/Pagination';
import TeacherTable from '../../components/teacher/TeacherTable';
import TeacherDeleteModal from '../../components/teacher/TeacherDeleteModal';
import TeacherDetail from '../../components/teacher/TeacherDetail';
import TeacherModal from '../../components/teacher/TeacherModal';
import TeacherForm from '../../components/teacher/TeacherForm';
import { Megaphone } from 'lucide-react';
import SendNotificationModal from '../../components/class/SendNotificationModal';
import NotificationModal from '../../components/class/NotificationModal';

import type { TeacherResponse } from '../../services/teacherService';

const ITEMS_PER_PAGE = 20;

interface FilterState {
  keyword: string;
  classId: string;
  status: string;
}

export function TeacherPage() {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<{ id: string; fullName: string } | null>(null);
  
  const [detailTeacherId, setDetailTeacherId] = useState<string | null>(null);
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [openClassDropdown, setOpenClassDropdown] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const classDropdownRef = useRef<HTMLDivElement>(null);
  const { classes, fetchClasses } = useClass();

  const [tempFilters, setTempFilters] = useState<FilterState>({
    keyword: '',
    classId: '',
    status: ''
  });

  const [activeFilters, setActiveFilters] = useState<FilterState>({
    keyword: '',
    classId: '',
    status: ''
  });

  const { 
    teachers, 
    totalPages: totalTeacherPages, 
    isLoading: teacherLoading,
    fetchTeachers,
    deleteTeacher 
  } = useTeacher();

  const pageLoading = teacherLoading || isRefreshing;

  const [isNotifyModalOpen, setIsNotifyModalOpen] = useState(false);
  const [notify, setNotify] = useState({
    isOpen: false,
    type: 'success' as 'success' | 'error',
    title: '',
    message: '',
  });

  const handleCloseNotification = () => {
    setNotify(prev => ({ ...prev, isOpen: false }));
  };

  // Load teachers when page or filters change
  useEffect(() => {
    fetchTeachers(
      currentPage,
      ITEMS_PER_PAGE,
      activeFilters.keyword,
      activeFilters.classId,
      activeFilters.status
    );
  }, [currentPage, activeFilters, fetchTeachers]);

  // Load classes
  useEffect(() => {
    fetchClasses({ size: 100 });
  }, [fetchClasses]);

  // Không cần useEffect này nữa vì TeacherForm sẽ tự fetch khi edit

  const isFiltering = activeFilters.keyword || activeFilters.classId || activeFilters.status;

  const totalPages = totalTeacherPages || 1;

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setTempFilters(prev => ({ ...prev, [name]: value }));
  };

  // Close class dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (classDropdownRef.current && !classDropdownRef.current.contains(event.target as Node)) {
        setOpenClassDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const applyFilters = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setCurrentPage(1);
    setActiveFilters({ 
      ...tempFilters,
      keyword: tempFilters.keyword.trim()
    });
  };

  const clearFilters = () => {
    const resetValues = { keyword: '', classId: '', status: '' };
    setTempFilters(resetValues);
    setActiveFilters(resetValues);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleViewDetail = (teacher: TeacherResponse) => {
    setDetailTeacherId(teacher.id);
  };

  const handleCreate = () => {
    setEditingTeacherId(null);
    setIsFormModalOpen(true);
  };

  const handleEdit = (teacher: TeacherResponse) => {
    setEditingTeacherId(teacher.id);
    setIsFormModalOpen(true);
  };

  const handleDeleteClick = (teacher: TeacherResponse) => {
    setSelectedTeacher({ id: teacher.id, fullName: teacher.fullName });
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (selectedTeacher) {
      setIsRefreshing(true);
      const result = await deleteTeacher(selectedTeacher.id, "admin");
      setIsRefreshing(false);
      setIsDeleteModalOpen(false);
      setSelectedTeacher(null);
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Giảng viên</h1>
          <p className="text-gray-500 mt-1">Quản lý danh sách giảng viên tại đây</p>
        </div>

        <div className="flex gap-3">
        <button
            onClick={() => setIsNotifyModalOpen(true)}
            className="bg-orange-500 text-white p-2 rounded-md hover:bg-orange-600 transition-colors shadow-sm"
            title="Gửi thông báo"
          >
            <Megaphone size={20} />
          </button>
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={`p-2 rounded-md transition-colors shadow-sm ${
              isFiltering || isFilterOpen 
                ? 'bg-orange-600 text-white' 
                : 'bg-orange-500 text-white hover:bg-orange-600'
            }`}
          >
            <Filter size={20} />
          </button>
          <button 
            onClick={handleCreate} 
            className="bg-orange-500 text-white p-2 rounded-md hover:bg-orange-600 transition-colors shadow-sm"
          >
            <Plus size={20} />
          </button>
        </div>
      </div>

       {/* Bộ lọc - Giống hệt StudentPage */}
      {isFilterOpen && (
        <form 
          onSubmit={applyFilters} 
          className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-orange-200 mb-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-5 lg:col-span-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Tìm kiếm</label>
              <div className="relative">
                <input 
                  type="text" 
                  name="keyword" 
                  value={tempFilters.keyword} 
                  onChange={handleFilterChange} 
                  placeholder="Tìm theo tên, email hoặc số điện thoại..." 
                  className="w-full border border-gray-300 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm h-11"
                />
                <Search className="absolute left-3.5 top-3.5 text-gray-400 w-5 h-5" />
              </div>
            </div>

            {/* Lớp đang giảng dạy - Custom Dropdown */}
            <div className="sm:col-span-4 lg:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">Lớp đang giảng dạy</label>
              <div className="relative" ref={classDropdownRef}>
                <button
                  type="button"
                  onClick={() => setOpenClassDropdown(!openClassDropdown)}
                  className="w-full border border-gray-300 rounded-xl p-3 text-left flex items-center justify-between bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm h-11"
                >
                  <span className={tempFilters.classId ? "text-gray-900" : "text-gray-400"}>
                    {tempFilters.classId 
                      ? classes.find(c => c.id === tempFilters.classId)?.name || "Tất cả lớp"
                      : "Tất cả lớp"}
                  </span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${openClassDropdown ? 'rotate-180' : ''}`} />
                </button>

                {openClassDropdown && (
                  <div className="absolute z-50 mt-1 w-full bg-white border border-gray-300 rounded-xl shadow-lg max-h-[280px] overflow-auto py-1 text-sm">
                    <div
                      onClick={() => {
                        setTempFilters(prev => ({ ...prev, classId: '' }));
                        setOpenClassDropdown(false);
                      }}
                      className={`px-4 py-2.5 hover:bg-orange-50 cursor-pointer flex items-center gap-2 ${!tempFilters.classId ? 'bg-orange-50 text-orange-600' : 'text-gray-700'}`}
                    >
                      {!tempFilters.classId && <Check className="w-4 h-4" />}
                      <span>Tất cả lớp</span>
                    </div>
                    {classes.map((c) => (
                      <div
                        key={c.id}
                        onClick={() => {
                          setTempFilters(prev => ({ ...prev, classId: c.id }));
                          setOpenClassDropdown(false);
                        }}
                        className={`px-4 py-2.5 hover:bg-orange-50 cursor-pointer flex items-center gap-2 ${
                          tempFilters.classId === c.id ? 'bg-orange-50 text-orange-600' : 'text-gray-700'
                        }`}
                      >
                        {tempFilters.classId === c.id && <Check className="w-4 h-4" />}
                        <span>{c.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="sm:col-span-3 lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Tình trạng</label>
              <select 
                name="status" 
                value={tempFilters.status} 
                onChange={handleFilterChange} 
                className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white text-sm h-11"
              >
                <option value="">Tất cả</option>
                <option value="true">Đang giảng dạy</option>
                <option value="false">Ngừng giảng dạy</option>
              </select>
            </div>

            <div className="sm:col-span-12 lg:col-span-3 flex gap-2 pt-1 lg:pt-0">
              <button 
                type="submit" 
                className="flex-1 px-6 py-3 text-white bg-orange-500 hover:bg-orange-600 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 shadow-sm h-11"
              >
                <Search size={18} /> Lọc
              </button>
              {isFiltering && (
                <button 
                  type="button" 
                  onClick={clearFilters} 
                  className="px-6 py-3 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 shadow-sm h-11"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>
        </form>
      )}

      {pageLoading ? (
        <div className="bg-white rounded-xl shadow-sm border border-orange-200 overflow-hidden">
          <div className="bg-orange-500 text-white font-medium px-6 py-4 rounded-t-xl flex items-center gap-3">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            Đang tải dữ liệu...
          </div>
          <div className="flex flex-col items-center justify-center py-24">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent mb-6"></div>
            <p className="text-orange-600 font-medium text-lg">Đang tải dữ liệu...</p>
          </div>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <TeacherTable
              teachers={teachers}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
              onView={handleViewDetail}
              currentPage={currentPage}
              itemsPerPage={ITEMS_PER_PAGE}
            />
            
            {teachers.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                Không tìm thấy giảng viên nào phù hợp với điều kiện lọc.
              </div>
            )}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}

      {/* Modals */}
      <TeacherModal
        open={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingTeacherId(null);
        }}
        title={editingTeacherId ? "Chỉnh sửa giảng viên" : "Thêm giảng viên mới"}
      >
        <TeacherForm
          teacherId={editingTeacherId}
          onSuccess={() => {
            setIsFormModalOpen(false);
            setEditingTeacherId(null);
            // Chỉ refresh khi thêm mới hoặc update thành công
            setIsRefreshing(true);
            setTimeout(() => {
              fetchTeachers(
                currentPage, 
                ITEMS_PER_PAGE, 
                activeFilters.keyword, 
                activeFilters.classId, 
                activeFilters.status
              ).finally(() => setIsRefreshing(false));
            }, 800);
          }}
          onCancel={() => {
            setIsFormModalOpen(false);
            setEditingTeacherId(null);
          }}
        />
      </TeacherModal>

      <TeacherModal
        open={!!detailTeacherId}
        title="Chi tiết giảng viên"
        onClose={() => setDetailTeacherId(null)}
      >
        <TeacherDetail 
          teacherId={detailTeacherId}
        />
      </TeacherModal>

      <TeacherDeleteModal
        isOpen={isDeleteModalOpen}
        teacherName={selectedTeacher?.fullName || ''}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedTeacher(null);
        }}
        onConfirm={confirmDelete}
      />
      <SendNotificationModal
        isOpen={isNotifyModalOpen}
        mode="admin"
        defaultRoleFilter="TEACHER"
        onClose={() => setIsNotifyModalOpen(false)}
        onSent={(message) => {
          setIsNotifyModalOpen(false);
          setNotify({ isOpen: true, type: 'success', title: 'Gửi thông báo thành công', message });
        }}
      />

      <NotificationModal
        isOpen={notify.isOpen}
        type={notify.type}
        title={notify.title}
        message={notify.message}
        onClose={handleCloseNotification}
      />
    </div>
  );
}

export default TeacherPage;
