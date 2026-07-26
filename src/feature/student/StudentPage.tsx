import React, { useEffect, useState, useRef } from 'react';
import { Filter, Plus, X, Search, ChevronDown, Check } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

import { Pagination } from '../../components/common/Pagination';
import StudentTable from '../../components/student/StudentTable';
import StudentDeleteModal from '../../components/student/StudentDeleteModal';
import StudentDetail from '../../components/student/StudentDetail';
import StudentModal from '../../components/student/StudentModal';
import StudentForm from '../../components/student/StudentForm';
import NotificationModal from '../../components/class/NotificationModal';

import type { StudentResponse } from '../../services/studentService';
import { useStudentList, useStudentDetail, useStudentAdmin } from '../../hooks/useStudent';
import { useClass } from '../../hooks/useClass';

const ITEMS_PER_PAGE = 20;

interface FilterState {
  keyword: string;        // Tìm theo tên, email, sdt
  classId: string;        // Tìm theo lớp học
  status: string;
}

export function StudentPage() {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<{ id: string; fullName: string } | null>(null);
  
  const [detailStudentId, setDetailStudentId] = useState<string | null>(null);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);

  const [notify, setNotify] = useState({
    isOpen: false,
    type: 'success' as 'success' | 'error',
    title: '',
    message: '',
  });

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [openClassDropdown, setOpenClassDropdown] = useState(false);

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

  const { data, isLoading, error, refetch } = useStudentList(
    currentPage,
    ITEMS_PER_PAGE,
    activeFilters.keyword,
    activeFilters.classId,
    activeFilters.status
  );

  const { data: studentDetail, isLoading: isLoadingDetail } = useStudentDetail(detailStudentId || undefined);
  const { data: editingStudentDetail, isLoading: isLoadingEdit } = useStudentDetail(editingStudentId || undefined);
  const [editingStudent, setEditingStudent] = useState<StudentResponse | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const studentAdmin = useStudentAdmin();

  // Load editing data
  useEffect(() => {
    if (editingStudentDetail) {
      setEditingStudent(editingStudentDetail);
    }
  }, [editingStudentDetail]);

  // Load full list of classes for filter dropdown (same as StudentForm)
  useEffect(() => {
    fetchClasses({ size: 100 });
  }, [fetchClasses]);

  // Load students when page or filters change (tương tự TeacherPage)
  useEffect(() => {
    setIsRefreshing(true);
    refetch().finally(() => setIsRefreshing(false));
  }, [currentPage, activeFilters, refetch]);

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

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setTempFilters(prev => ({ ...prev, [name]: value }));
  };

  // Search runs only when user clicks the "Lọc" button (no auto search on typing)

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

  const isFiltering = activeFilters.keyword || activeFilters.classId || activeFilters.status;

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= (data?.totalPages || 1)) {
      setCurrentPage(page);
    }
  };

  const handleViewDetail = (student: StudentResponse) => {
    setIsDetailLoading(true);
    setDetailStudentId(student.id);
    // Tự động tắt loading sau khi query load xong (useQuery sẽ cập nhật isLoadingDetail)
    setTimeout(() => setIsDetailLoading(false), 800);
  };

  const handleCreate = () => {
    setEditingStudentId(null);
    setEditingStudent(null);
    setIsFormModalOpen(true);
  };

  const handleEdit = (student: StudentResponse) => {
    setIsDetailLoading(true); // Dùng chung state loading
    setEditingStudentId(student.id);
    setIsFormModalOpen(true);
    setTimeout(() => setIsDetailLoading(false), 800);
  };

  const handleDeleteClick = (student: StudentResponse) => {
    setSelectedStudent({ id: student.id, fullName: student.fullName });
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (selectedStudent) {
      setIsRefreshing(true);
      await studentAdmin.deleteStudent(selectedStudent.id, "admin");
      setIsDeleteModalOpen(false);
      setSelectedStudent(null);
      setIsRefreshing(false);
    }
  };

  const handleCloseNotification = () => {
    setNotify(prev => ({ ...prev, isOpen: false }));
  };

  const students = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Học viên</h1>
          <p className="text-gray-500 mt-1">Quản lý danh sách học viên tại đây</p>
        </div>

        <div className="flex gap-3">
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

       {/* Bộ lọc */}
      {isFilterOpen && (
        <form 
          onSubmit={applyFilters} 
          className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-orange-200 mb-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            {/* Tìm kiếm chung */}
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

            {/* Lớp học - Custom Dropdown */}
            <div className="sm:col-span-4 lg:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">Lớp học</label>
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

            {/* Trạng thái */}
            <div className="sm:col-span-3 lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
              <select 
                name="status" 
                value={tempFilters.status} 
                onChange={handleFilterChange} 
                className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white text-sm h-11"
              >
                <option value="">Tất cả</option>
                <option value="ACTIVE">Hoạt động</option>
                <option value="INACTIVE">Không hoạt động</option>
              </select>
            </div>

            {/* Buttons */}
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


      {error && (
        <div className="text-red-500 mb-4 p-3 bg-red-50 rounded-md border border-red-200">
          {error.message || 'Không thể tải danh sách học viên'}
        </div>
      )}

      {isLoading || isRefreshing ? (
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
            <StudentTable
              students={students}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
              onView={handleViewDetail}
              currentPage={currentPage}
              itemsPerPage={ITEMS_PER_PAGE}
            />
            
            {students.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                Không tìm thấy học viên nào phù hợp với điều kiện lọc.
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
      <StudentModal
        open={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingStudentId(null);
          setEditingStudent(null);
        }}
        title={editingStudentId ? "Chỉnh sửa học viên" : "Thêm học viên mới"}
      >
        {(isLoadingEdit || isDetailLoading) ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-orange-500 border-t-transparent mb-4"></div>
            <p className="text-gray-500 font-medium">Đang tải thông tin học viên...</p>
          </div>
        ) : (
          <StudentForm
            student={editingStudent}
            isLoading={isLoadingEdit}
            onSuccess={() => {
              setIsFormModalOpen(false);
              setEditingStudentId(null);
              setEditingStudent(null);
              setIsRefreshing(true);
              setTimeout(() => {
                refetch().finally(() => setIsRefreshing(false));
              }, 600);
            }}
            onCancel={() => {
              setIsFormModalOpen(false);
              setEditingStudentId(null);
              setEditingStudent(null);
            }}
          />
        )}
      </StudentModal>

      <StudentModal
        open={!!detailStudentId}
        title="Chi tiết học viên"
        onClose={() => setDetailStudentId(null)}
      >
        <StudentDetail 
          studentId={detailStudentId} 
          student={studentDetail} 
          isLoading={isLoadingDetail || isDetailLoading}
        />
      </StudentModal>

      <StudentDeleteModal
        isOpen={isDeleteModalOpen}
        studentName={selectedStudent?.fullName || ''}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedStudent(null);
        }}
        onConfirm={confirmDelete}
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

export default StudentPage;