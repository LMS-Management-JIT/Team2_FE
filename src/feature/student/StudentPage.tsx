import React, { useEffect, useState } from 'react';
import { Filter, Plus, X, Search } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

import { Pagination } from '../../components/common/Pagination';
import StudentTable from '../../components/student/StudentTable';
import StudentDeleteModal from '../../components/student/StudentDeleteModal';
import StudentDetail from '../../components/student/StudentDetail';
import StudentModal from '../../components/student/StudentModal';
import StudentForm from '../../components/student/StudentForm';
import NotificationModal from '../../components/class/NotificationModal'; // tạm dùng chung

import type { StudentResponse } from '../../services/studentService';
import { useStudent } from '../../hooks/student/useStudent';
import { useStudentDetail } from '../../hooks/student/useStudentDetail';
import { useDeleteStudent } from '../../hooks/student/useDeleteStudent';

const ITEMS_PER_PAGE = 20;

interface FilterState {
  fullName: string;
  email: string;
  phoneNumber: string;
  status: string;
}

export function StudentPage() {
  const { data, isLoading, error, refetch } = useStudent(1, ITEMS_PER_PAGE);
  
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

  const [tempFilters, setTempFilters] = useState<FilterState>({
    fullName: '', email: '', phoneNumber: '', status: ''
  });

  const [activeFilters, setActiveFilters] = useState<FilterState>({
    fullName: '', email: '', phoneNumber: '', status: ''
  });

  const { data: studentDetail, isLoading: isLoadingDetail } = useStudentDetail(detailStudentId || undefined);
  const { data: editingStudentDetail, isLoading: isLoadingEdit } = useStudentDetail(editingStudentId || undefined);
  const [editingStudent, setEditingStudent] = useState<StudentResponse | null>(null);
  const deleteStudentMutation = useDeleteStudent();

  // Load editing data
  useEffect(() => {
    if (editingStudentDetail) {
      setEditingStudent(editingStudentDetail);
    }
  }, [editingStudentDetail]);

  // Fetch data khi thay đổi page hoặc filter
  useEffect(() => {
    refetch(); // Hiện tại hook chưa hỗ trợ filter, sẽ cập nhật sau nếu cần
  }, [currentPage, activeFilters, refetch]);

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setTempFilters(prev => ({ ...prev, [name]: value }));
  };

  const applyFilters = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setCurrentPage(1);
    setActiveFilters(tempFilters);
  };

  const clearFilters = () => {
    const resetValues = { fullName: '', email: '', phoneNumber: '', status: '' };
    setTempFilters(resetValues);
    setActiveFilters(resetValues);
    setCurrentPage(1);
  };

  const isFiltering = activeFilters.fullName || activeFilters.email || 
                     activeFilters.phoneNumber || activeFilters.status;

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= (data?.totalPages || 1)) {
      setCurrentPage(page);
    }
  };

  const handleViewDetail = (student: StudentResponse) => {
    setDetailStudentId(student.id);
  };

  const handleCreate = () => {
    setEditingStudentId(null);
    setEditingStudent(null);
    setIsFormModalOpen(true);
  };

  const handleEdit = (student: StudentResponse) => {
    setEditingStudentId(student.id);
    setIsFormModalOpen(true);
  };

  const handleDeleteClick = (student: StudentResponse) => {
    setSelectedStudent({ id: student.id, fullName: student.fullName });
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (selectedStudent) {
      deleteStudentMutation.mutate({
        id: selectedStudent.id,
        deletedBy: "admin",
      });
      setIsDeleteModalOpen(false);
      setSelectedStudent(null);
      setTimeout(() => refetch(), 300);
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
          className="bg-white p-5 rounded-xl shadow-sm border border-orange-200 mb-6 flex flex-wrap gap-4 items-end"
        >
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Họ và tên</label>
            <input 
              type="text" 
              name="fullName" 
              value={tempFilters.fullName} 
              onChange={handleFilterChange} 
              placeholder="Nhập họ tên..." 
              className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-orange-500" 
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input 
              type="text" 
              name="email" 
              value={tempFilters.email} 
              onChange={handleFilterChange} 
              placeholder="Nhập email..." 
              className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-orange-500" 
            />
          </div>
          <div className="flex-1 min-w-[160px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
            <input 
              type="text" 
              name="phoneNumber" 
              value={tempFilters.phoneNumber} 
              onChange={handleFilterChange} 
              placeholder="Nhập SĐT..." 
              className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-orange-500" 
            />
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
            <select 
              name="status" 
              value={tempFilters.status} 
              onChange={handleFilterChange} 
              className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white"
            >
              <option value="">Tất cả</option>
              <option value="ACTIVE">Hoạt động</option>
              <option value="INACTIVE">Không hoạt động</option>
            </select>
          </div>

          <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0">
            <button 
              type="submit" 
              className="px-5 py-2 text-white bg-orange-500 hover:bg-orange-600 rounded-md font-medium transition-colors flex items-center gap-2 h-[42px]"
            >
              <Search size={16} /> Lọc
            </button>
            {isFiltering && (
              <button 
                type="button" 
                onClick={clearFilters} 
                className="px-5 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md font-medium transition-colors flex items-center gap-2 h-[42px]"
              >
                <X size={16} /> Bỏ lọc
              </button>
            )}
          </div>
        </form>
      )}

      {error && (
        <div className="text-red-500 mb-4 p-3 bg-red-50 rounded-md border border-red-200">
          {error.message || 'Không thể tải danh sách học viên'}
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center p-10 text-gray-500">
          Đang tải dữ liệu từ máy chủ...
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
        {isLoadingEdit ? (
          <div className="py-20 text-center text-gray-500">Đang tải thông tin...</div>
        ) : (
          <StudentForm
            student={editingStudent}
            isLoading={isLoadingEdit}
            onSuccess={() => {
              setIsFormModalOpen(false);
              setEditingStudentId(null);
              setEditingStudent(null);
              refetch();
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
          isLoading={isLoadingDetail}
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