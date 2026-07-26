import React, { useEffect, useState } from 'react';
import { Filter, X, Search } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

import { Pagination } from '../../components/common/Pagination';
import ClassTable from '../../components/class/ClassTable';
import ClassDetailModal from '../../components/class/ClassDetailModal';
import { classService } from '../../services/classService';
import { useAuth } from '../../services/authService';
import { useTeacherId, useTeacherClasses } from '../../hooks/useTeacher';
import { useNavigate } from 'react-router-dom';
import ClassScheduleModal from '../../components/class/ClassScheduleModal';
import AttendanceModal from '../../components/class/AttendanceModal';
import SendNotificationModal from '../../components/class/SendNotificationModal';
import NotificationModal from '../../components/class/NotificationModal';

interface FilterState {
  name: string;
  program: string;
  startDate: Date | null;
  endDate: Date | null;
}

const ITEMS_PER_PAGE = 20;


const TeacherClassPage: React.FC = () => {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const teacherId = useTeacherId(currentUser?.id);

  const [currentPage, setCurrentPage] = useState(1);
  const [detailModalId, setDetailModalId] = useState<string | null>(null);
  const [courses, setCourses] = useState<{ id: string; name: string }[]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

const [scheduleRefreshKey, setScheduleRefreshKey] = useState(0);
const [scheduleModal, setScheduleModal] = useState<{ id: string; name: string } | null>(null);
const [attendanceModal, setAttendanceModal] = useState<{
  classId: string; sessionId: string; className: string; sessionDate: string; readOnly: boolean;
} | null>(null);
  const [tempFilters, setTempFilters] = useState<FilterState>({
    name: '', program: '', startDate: null, endDate: null
  });
  const [activeFilters, setActiveFilters] = useState<FilterState>({
    name: '', program: '', startDate: null, endDate: null
  });

  const { classes, totalPages, isLoading, fetchClasses } = useTeacherClasses();

  const [notifyModal, setNotifyModal] = useState<{ id: string; name: string } | null>(null);
const [sendNotifyResult, setSendNotifyResult] = useState<{
  isOpen: boolean; type: 'success' | 'error'; message: string;
}>({ isOpen: false, type: 'success', message: '' });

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
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    fetchClasses(teacherId, {
      page: currentPage,
      size: ITEMS_PER_PAGE,
      name: activeFilters.name || undefined,
      program: activeFilters.program || undefined,
      startDate: formatDateForBE(activeFilters.startDate),
      endDate: formatDateForBE(activeFilters.endDate)
    });
  }, [teacherId, currentPage, activeFilters, fetchClasses]);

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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      applyFilters(e);
    }
  };

  const clearFilters = () => {
    const resetValues = { name: '', program: '', startDate: null, endDate: null };
    setTempFilters(resetValues);
    setActiveFilters(resetValues);
    setCurrentPage(1);
  };

  const handleScheduleClick = (classId: string) => {
    const target: any = classes.find((c: any) => (c.id || c.classId) === classId);
    setScheduleModal({ id: classId, name: target?.className || target?.name || '' });
  };

  const handleNotifyClick = (classId: string) => {
    const target: any = classes.find((c: any) => (c.id || c.classId) === classId);
    setNotifyModal({ id: classId, name: target?.className || target?.name || '' });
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
        <form
          onSubmit={applyFilters}
          onKeyDown={handleKeyDown}
          className="bg-white p-5 rounded-xl shadow-sm border border-orange-200 mb-6 flex flex-wrap gap-4 items-end animate-in fade-in slide-in-from-top-4 duration-200"
        >
          <div className="flex-1 min-w-[180px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Tên lớp</label>
            <input
              type="text"
              name="name"
              value={tempFilters.name}
              onChange={handleFilterChange}
              placeholder="Nhập tên lớp..."
              className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-orange-500"
            />
          </div>
          <div className="flex-1 min-w-[180px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Chương trình học</label>
            <select
              name="program"
              value={tempFilters.program}
              onChange={handleFilterChange}
              className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white"
            >
              <option value="">Tất cả</option>
              {courses.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Ngày bắt đầu</label>
            <DatePicker
              selected={tempFilters.startDate}
              onChange={(date) => handleDateFilterChange('startDate', date)}
              dateFormat="dd/MM/yyyy"
              placeholderText="dd/mm/yyyy"
              className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-orange-500"
              isClearable
            />
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Ngày kết thúc</label>
            <DatePicker
              selected={tempFilters.endDate}
              onChange={(date) => handleDateFilterChange('endDate', date)}
              dateFormat="dd/MM/yyyy"
              placeholderText="dd/mm/yyyy"
              className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-orange-500"
              isClearable
            />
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

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-4">
        <ClassTable
          data={classes}
          onRowClick={(id) => setDetailModalId(id)}
          isTeacherMode={true}
          onSchedule={handleScheduleClick}
          onNotify={handleNotifyClick}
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
     <ClassScheduleModal
       isOpen={scheduleModal !== null}
       classId={scheduleModal?.id || null}
       className={scheduleModal?.name}
       onClose={() => setScheduleModal(null)}
       refreshTrigger={scheduleRefreshKey} // BỔ SUNG
       onAttendance={(session, isAttended) => {
         setAttendanceModal({
           classId: scheduleModal!.id,
           sessionId: session.id,
           className: scheduleModal!.name,
           sessionDate: session.sessionDate,
           readOnly: isAttended
         });
       }}
     />
      <AttendanceModal
        isOpen={attendanceModal !== null}
        classId={attendanceModal?.classId || null}
        sessionId={attendanceModal?.sessionId || null}
        className={attendanceModal?.className}
        sessionDate={attendanceModal?.sessionDate}
        readOnly={attendanceModal?.readOnly}
        onClose={() => setAttendanceModal(null)}
        onSaved={() => {
          setScheduleRefreshKey(prev => prev + 1);
        }}
      />
     <SendNotificationModal
       isOpen={notifyModal !== null}
       mode="class"
       classId={notifyModal?.id}
       className={notifyModal?.name}
       onClose={() => setNotifyModal(null)}
       onSent={(message) => {
         setNotifyModal(null);
         setSendNotifyResult({ isOpen: true, type: 'success', message });
       }}
     />

     <NotificationModal
       isOpen={sendNotifyResult.isOpen}
       type={sendNotifyResult.type}
       title="Gửi thông báo thành công"
       message={sendNotifyResult.message}
       onClose={() => setSendNotifyResult(prev => ({ ...prev, isOpen: false }))}
     />
    </div>
  );
};

export default TeacherClassPage;