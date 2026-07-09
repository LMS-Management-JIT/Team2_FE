import React, { useState, useEffect } from 'react';
import { classService, type ClassItem } from '../../services/classService';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Loader2 } from 'lucide-react';
interface ClassFormProps {
  isEditMode: boolean;
  initialData?: ClassItem;
  isSubmitting?: boolean;
  onSubmit: (data: any) => void;
}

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
    courseId: initialData?.courseId || ''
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
        courseId: initialData.courseId || ''
      });
    }
  }, [initialData, isEditMode]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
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
        if (err.response) {
          console.error('Lỗi Server:', err.response.status);
        } else {
          console.error('Lỗi khác:', err.message);
        }
      }
    };
    fetchCourses();
  }, []);

  return (
    <div className="w-full">
      <h2 className="text-3xl font-bold mb-6 text-gray-800">
        {isEditMode ? initialData?.name || 'Cập nhật lớp học' : 'Tạo lớp học'}
      </h2>

      <div className="bg-white border border-orange-400 rounded-xl p-8 shadow-sm">
        <form className="space-y-6" onSubmit={handleSubmit}>

          {/* TÊN LỚP */}
          <div className="grid grid-cols-12 gap-6 items-center">
            <label className="col-span-3 font-medium text-gray-700">Tên lớp</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="col-span-9 border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-orange-500"
              placeholder="Nhập tên lớp..."
              required
            />
          </div>

          {/* CHỌN CHƯƠNG TRÌNH HỌC */}
          <div className="grid grid-cols-12 gap-6 items-center">
            <label className="col-span-3 font-medium text-gray-700">Chương trình học</label>
            <select
              name="courseId"
              value={formData.courseId}
              onChange={handleCourseChange}
              className="col-span-9 border rounded-md p-2"
              required
            >
              <option value="">-- Chọn chương trình học --</option>
              {courses.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* NGÀY THÁNG */}
          <div className="grid grid-cols-12 gap-6 items-center">
            <label className="col-span-3 font-medium text-gray-700">Ngày bắt đầu</label>
            <div className="col-span-3">
              <DatePicker
                selected={formData.startDate ? new Date(formData.startDate) : null}
                onChange={(date) => {
                  const formattedDate = date ? date.toISOString().split('T')[0] : '';
                  setFormData(prev => ({ ...prev, startDate: formattedDate }));
                }}
                dateFormat="dd/MM/yyyy"
                className="w-full border border-gray-300 rounded-md p-2 text-center focus:outline-none focus:ring-1 focus:ring-orange-500"
                placeholderText="dd/mm/yyyy"
                required
              />
            </div>

            <label className="col-span-3 text-right font-medium pr-4 text-gray-700">Dự kiến kết thúc</label>
            <div className="col-span-3">
              <DatePicker
                selected={formData.endDate ? new Date(formData.endDate) : null}
                onChange={(date) => {
                  const formattedDate = date ? date.toISOString().split('T')[0] : '';
                  setFormData(prev => ({ ...prev, endDate: formattedDate }));
                }}
                dateFormat="dd/MM/yyyy"
                className="w-full border border-gray-300 rounded-md p-2 text-center focus:outline-none focus:ring-1 focus:ring-orange-500"
                placeholderText="dd/mm/yyyy"
                required
              />
            </div>
          </div>

          {/* TRẠNG THÁI */}
          <div className="grid grid-cols-12 gap-6 items-center">
            <label className="col-span-3 font-medium text-gray-700">Trạng thái</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="col-span-9 border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-orange-500"
            >
              <option value="ACTIVE">Hoạt động</option>
              <option value="INACTIVE">Tạm dừng</option>
              <option value="COMPLETED">Hoàn thành</option>
              <option value="CANCELLED">Hủy bỏ</option>
            </select>
          </div>

          {/* MÔ TẢ */}
          <div className="grid grid-cols-12 gap-6 items-start">
            <label className="col-span-3 font-medium mt-2 text-gray-700">Mô tả</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="col-span-9 border border-gray-300 rounded-md p-2 h-24 focus:outline-none focus:ring-1 focus:ring-orange-500"
              placeholder="Nhập mô tả lớp học..."
            ></textarea>
          </div>

          {/* GHI CHÚ */}
          <div className="grid grid-cols-12 gap-6 items-start">
            <label className="col-span-3 font-medium mt-2 text-gray-700">Ghi chú</label>
            <textarea
              name="note"
              value={formData.note}
              onChange={handleChange}
              className="col-span-9 border border-gray-300 rounded-md p-2 h-24 focus:outline-none focus:ring-1 focus:ring-orange-500"
              placeholder="Nhập ghi chú bổ sung..."
            ></textarea>
          </div>

         <div className="flex justify-center mt-8">
                     <button
                       type="submit"
                       disabled={isSubmitting}
                       className="bg-orange-500 hover:bg-orange-600 disabled:bg-orange-400 disabled:cursor-not-allowed text-white font-medium py-2 px-8 rounded-md shadow-sm transition-colors flex items-center justify-center gap-2 min-w-[160px]"
                     >
                       {isSubmitting && <Loader2 className="w-5 h-5 animate-spin" />}
                       {isSubmitting
                         ? (isEditMode ? 'Đang cập nhật...' : 'Đang tạo...')
                         : (isEditMode ? 'Lưu cập nhật' : 'Tạo mới')}
                     </button>
                   </div>
                 </form>
      </div>
    </div>
  );
};

export default ClassForm;