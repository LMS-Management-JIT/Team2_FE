import React, { useState, useEffect } from 'react';
import { classService, type ClassItem } from '../../services/ClassService';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Loader2 } from 'lucide-react';

interface ClassFormProps {
  isEditMode: boolean;
  initialData?: ClassItem & { scheduleDays?: number[], startTime?: string, endTime?: string };
  isSubmitting?: boolean;
  onSubmit: (data: any) => void;
}

const DAYS_OF_WEEK = [
  { value: 1, label: 'Thứ 2' },
  { value: 2, label: 'Thứ 3' },
  { value: 3, label: 'Thứ 4' },
  { value: 4, label: 'Thứ 5' },
  { value: 5, label: 'Thứ 6' },
  { value: 6, label: 'Thứ 7' },
  { value: 7, label: 'CN' },
];

const ClassForm: React.FC<ClassFormProps> = ({ isEditMode = false, initialData, isSubmitting = false, onSubmit }) => {
  const [courses, setCourses] = useState<{ id: string; name: string }[]>([]);
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    program: initialData?.program || '',
    startDate: initialData?.startDate || '',
    endDate: initialData?.endDate || '',
    status: initialData?.status || 'ACTIVE',
    description: initialData?.description || '',
    note: initialData?.note || '',
    courseId: initialData?.courseId || '',
    scheduleDays: initialData?.scheduleDays || [],
    startTime: initialData?.startTime || '',
    endTime: initialData?.endTime || ''
  });

  useEffect(() => {
    if (initialData && isEditMode) {
      setFormData({
        name: initialData.name || '',
        program: initialData.program || '',
        startDate: initialData.startDate || '',
        endDate: initialData.endDate || '',
        status: initialData.status || 'ACTIVE',
        description: initialData.description || '',
        note: initialData.note || '',
        courseId: initialData.courseId || '',
        scheduleDays: initialData.scheduleDays || [],
        startTime: initialData.startTime || '',
        endTime: initialData.endTime || ''
      });
    }
  }, [initialData, isEditMode]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDayToggle = (dayValue: number) => {
    setFormData(prev => {
      const currentDays = prev.scheduleDays || [];
      if (currentDays.includes(dayValue)) {
        return { ...prev, scheduleDays: currentDays.filter(d => d !== dayValue) };
      } else {
        return { ...prev, scheduleDays: [...currentDays, dayValue].sort() };
      }
    });
  };

  const handleCourseChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedCourseId = e.target.value;
    const selectedCourse = courses.find(c => c.id === selectedCourseId);
    setFormData(prev => ({
      ...prev,
      courseId: selectedCourseId,
      program: selectedCourse ? selectedCourse.name : ''
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const data = await classService.getAllCourses();
        setCourses(data);
      } catch (err: any) {
        console.error('Lỗi lấy danh sách khóa học:', err);
      }
    };
    fetchCourses();
  }, []);

  return (
    <div className="w-full">
      <h2 className="text-2xl md:text-3xl font-bold mb-6 text-gray-800">
        {isEditMode ? initialData?.name || 'Cập nhật lớp học' : 'Tạo lớp học'}
      </h2>

      <div className="bg-white border border-orange-400 rounded-xl p-4 md:p-8 shadow-sm">
        <form className="space-y-6" onSubmit={handleSubmit}>

          {/* CÁC TRƯỜNG CŨ: TÊN LỚP, CHƯƠNG TRÌNH, NGÀY THÁNG, TRẠNG THÁI */}
          {/* ... (Giữ nguyên phần render của Name, Course, StartDate, EndDate, Status) ... */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 md:items-center">
            <label className="md:col-span-3 font-medium text-gray-700">Tên lớp <span className="text-red-500">*</span></label>
            <input
              type="text" name="name" value={formData.name} onChange={handleChange}
              className="md:col-span-9 border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-orange-500 w-full"
              placeholder="Nhập tên lớp..." required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 md:items-center">
            <label className="md:col-span-3 font-medium text-gray-700">Chương trình học <span className="text-red-500">*</span></label>
            <select
              name="courseId" value={formData.courseId} onChange={handleCourseChange}
              className="md:col-span-9 border border-gray-300 rounded-md p-2 w-full focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white" required
            >
              <option value="">-- Chọn chương trình học --</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 md:items-center">
            <div className="md:col-span-6 grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4 md:items-center">
                <label className="font-medium text-gray-700">Ngày bắt đầu <span className="text-red-500">*</span></label>
                <DatePicker
                  selected={formData.startDate ? new Date(formData.startDate) : null}
                  onChange={(date: Date | null) => setFormData(prev => ({ ...prev, startDate: date ? date.toISOString().split('T')[0] : '' }))}
                  dateFormat="dd/MM/yyyy" className="w-full border border-gray-300 rounded-md p-2 md:text-center focus:outline-none focus:ring-1 focus:ring-orange-500"
                  placeholderText="dd/mm/yyyy" required
                />
            </div>
            <div className="md:col-span-6 grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4 md:items-center">
                <label className="font-medium text-gray-700 md:text-right md:pr-2">Dự kiến kết thúc <span className="text-red-500">*</span></label>
                <DatePicker
                  selected={formData.endDate ? new Date(formData.endDate) : null}
                  onChange={(date: Date | null) => setFormData(prev => ({ ...prev, endDate: date ? date.toISOString().split('T')[0] : '' }))}
                  dateFormat="dd/MM/yyyy" className="w-full border border-gray-300 rounded-md p-2 md:text-center focus:outline-none focus:ring-1 focus:ring-orange-500"
                  placeholderText="dd/mm/yyyy" required
                />
            </div>
          </div>

          {/* TRƯỜNG MỚI: LỊCH HỌC TRONG TUẦN */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 md:items-start pt-2">
            <label className="md:col-span-3 font-medium mt-1 text-gray-700">Lịch học trong tuần <span className="text-red-500">*</span></label>
            <div className="md:col-span-9 flex flex-wrap gap-3">
              {DAYS_OF_WEEK.map(day => (
                <label key={day.value} className="flex items-center space-x-2 cursor-pointer bg-gray-50 px-3 py-2 rounded-md border border-gray-200 hover:bg-orange-50 transition-colors">
                  <input
                    type="checkbox"
                    className="w-4 h-4 text-orange-500 accent-orange-500 cursor-pointer"
                    checked={formData.scheduleDays.includes(day.value)}
                    onChange={() => handleDayToggle(day.value)}
                  />
                  <span className="text-sm font-medium text-gray-700">{day.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* TRƯỜNG MỚI: KHUNG GIỜ HỌC */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 md:items-center">
             <div className="md:col-span-6 grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4 md:items-center">
                <label className="font-medium text-gray-700">Giờ bắt đầu <span className="text-red-500">*</span></label>
                <input
                  type="time" name="startTime" value={formData.startTime} onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md p-2 text-center focus:outline-none focus:ring-1 focus:ring-orange-500" required
                />
            </div>
            <div className="md:col-span-6 grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4 md:items-center">
                <label className="font-medium text-gray-700 md:text-right md:pr-2">Giờ kết thúc <span className="text-red-500">*</span></label>
                <input
                  type="time" name="endTime" value={formData.endTime} onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md p-2 text-center focus:outline-none focus:ring-1 focus:ring-orange-500" required
                />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 md:items-center">
            <label className="md:col-span-3 font-medium text-gray-700">Trạng thái</label>
            <select name="status" value={formData.status} onChange={handleChange} className="md:col-span-9 border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-orange-500 w-full bg-white">
              <option value="ACTIVE">Hoạt động</option>
              <option value="INACTIVE">Tạm dừng</option>
              <option value="COMPLETED">Hoàn thành</option>
              <option value="CANCELLED">Hủy bỏ</option>
            </select>
          </div>

          {/* MÔ TẢ VÀ GHI CHÚ */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 md:items-start">
            <label className="md:col-span-3 font-medium md:mt-2 text-gray-700">Mô tả</label>
            <textarea name="description" value={formData.description} onChange={handleChange} className="md:col-span-9 border border-gray-300 rounded-md p-2 h-20 focus:outline-none focus:ring-1 focus:ring-orange-500 w-full" placeholder="Nhập mô tả lớp học..."></textarea>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 md:items-start">
            <label className="md:col-span-3 font-medium md:mt-2 text-gray-700">Ghi chú</label>
            <textarea name="note" value={formData.note} onChange={handleChange} className="md:col-span-9 border border-gray-300 rounded-md p-2 h-20 focus:outline-none focus:ring-1 focus:ring-orange-500 w-full" placeholder="Nhập ghi chú bổ sung..."></textarea>
          </div>

          <div className="flex justify-center mt-8 pt-4">
            <button type="submit" disabled={isSubmitting} className="bg-orange-500 hover:bg-orange-600 disabled:bg-orange-400 disabled:cursor-not-allowed text-white font-medium py-2 px-8 rounded-md shadow-sm transition-colors flex items-center justify-center gap-2 w-full md:w-auto min-w-[160px]">
              {isSubmitting && <Loader2 className="w-5 h-5 animate-spin" />}
              {isSubmitting ? (isEditMode ? 'Đang cập nhật...' : 'Đang tạo...') : (isEditMode ? 'Lưu cập nhật' : 'Tạo mới')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClassForm;