import React, { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useCourse } from '../../hooks/useCourse';
import type { CourseRequest } from '../../services/courseService';

interface CourseFormModalProps {
  isOpen: boolean;
  courseId: string | null;
  onClose: () => void;
  onSuccess: () => void;
}

const CourseFormModal: React.FC<CourseFormModalProps> = ({ isOpen, courseId, onClose, onSuccess }) => {
  const { courseDetail, fetchCourseById, createCourse, updateCourse } = useCourse();
  const [formData, setFormData] = useState<CourseRequest>({
    courseName: '',
    description: '',
    thumbnailUrl: '',
  });
  const [originalData, setOriginalData] = useState<CourseRequest>({
    courseName: '',
    description: '',
    thumbnailUrl: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditMode = !!courseId;

  useEffect(() => {
    if (isOpen && courseId) {
      fetchCourseById(courseId);
    } else if (isOpen && !courseId) {
      setFormData({ courseName: '', description: '', thumbnailUrl: '' });
    }
  }, [isOpen, courseId, fetchCourseById]);

  useEffect(() => {
    if (courseDetail && isEditMode) {
      const data = {
        courseName: courseDetail.courseName,
        description: courseDetail.description || '',
        thumbnailUrl: courseDetail.thumbnailUrl || '',
      };
      setFormData(data);
      setOriginalData(data);
    }
  }, [courseDetail, isEditMode]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.courseName.trim()) {
      toast.error('Tên khóa học là bắt buộc!');
      return;
    }

    setIsSubmitting(true);

    try {
      if (isEditMode && courseId) {
        const success = await updateCourse(courseId, formData);
        if (success) {
          toast.success('Cập nhật khóa học thành công!');
          onSuccess();
          onClose();
        }
      } else {
        const success = await createCourse(formData);
        if (success) {
          toast.success('Tạo khóa học mới thành công!');
          onSuccess();
          onClose();
        }
      }
    } catch (err: any) {
      toast.error(err.message || 'Có lỗi xảy ra khi lưu khóa học');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const hasChanges = isEditMode && (
    formData.courseName.trim() !== originalData.courseName.trim() ||
    formData.description.trim() !== originalData.description.trim() ||
    formData.thumbnailUrl.trim() !== originalData.thumbnailUrl.trim()
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 z-10"
        >
          <X size={24} />
        </button>

        <div className="p-6 md:p-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8">
            {isEditMode ? 'Cập nhật khóa học' : 'Thêm khóa học mới'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tên khóa học <span className="text-red-500">*</span></label>
              <input
                type="text"
                name="courseName"
                value={formData.courseName}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 text-gray-800"
                placeholder="VD: Khóa học Java Spring Boot"
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mô tả</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 text-gray-800 resize-y"
                placeholder="Nhập mô tả chi tiết về khóa học..."
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">URL ảnh đại diện</label>
              <input
                type="text"
                name="thumbnailUrl"
                value={formData.thumbnailUrl}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 text-gray-800"
                placeholder="https://example.com/images/course.jpg"
                disabled={isSubmitting}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-6 py-2.5 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isSubmitting || (isEditMode && !hasChanges)}
                className="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 text-white rounded-xl font-medium flex items-center gap-2 transition-colors disabled:cursor-not-allowed"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSubmitting ? 'Đang lưu...' : isEditMode ? 'Cập nhật' : 'Tạo mới'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CourseFormModal;
