import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useCourse } from '../../hooks/useCourse';

interface CourseDetailModalProps {
  isOpen: boolean;
  courseId: string | null;
  onClose: () => void;
}

const CourseDetailModal: React.FC<CourseDetailModalProps> = ({ isOpen, courseId, onClose }) => {
  const { courseDetail, isLoading, error, fetchCourseById } = useCourse();

  useEffect(() => {
    if (isOpen && courseId) {
      fetchCourseById(courseId);
    }
  }, [isOpen, courseId, fetchCourseById]);

  if (!isOpen) return null;

  const InfoRow = ({ label, value }: { label: string; value: string | number | undefined }) => (
    <div className="grid grid-cols-12 gap-4 py-3">
      <div className="col-span-4 lg:col-span-3 font-semibold text-gray-800">{label}</div>
      <div className="col-span-8 lg:col-span-9 text-gray-700 font-medium">
        : {value || 'Đang cập nhật'}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto relative p-6 md:p-8 lg:p-10">

        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
        >
          <X size={28} />
        </button>

        {isLoading ? (
          <div className="py-20 text-center text-gray-500">Đang tải thông tin khóa học...</div>
        ) : error ? (
          <div className="py-20 text-center text-red-500">{error}</div>
        ) : !courseDetail ? (
          <div className="py-20 text-center text-red-500">Không tìm thấy thông tin khóa học!</div>
        ) : (
          <>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-8 pr-8 leading-tight">{courseDetail.courseName}</h1>

            {courseDetail.thumbnailUrl && (
              <div className="mb-8 overflow-hidden rounded-2xl border border-gray-200 shadow-sm">
                <img
                  src={courseDetail.thumbnailUrl}
                  alt={courseDetail.courseName}
                  className="h-48 w-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              </div>
            )}

            <div className="border border-orange-400 rounded-2xl p-6 lg:p-8 mb-8 shadow-sm">
              <div className="flex flex-col">
                <InfoRow label="Tên khóa học" value={courseDetail.courseName} />
                <InfoRow label="Mô tả" value={courseDetail.description} />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CourseDetailModal;
