import React from 'react';
import { ListPlus, Pencil, Trash2 } from 'lucide-react';
import type { CourseResponse } from '../../services/courseService';

interface CourseTableProps {
  data: CourseResponse[];
  onEdit: (id: string) => void;
  onAddModule: (id: string, name: string) => void;
  onDelete: (id: string, name: string) => void;
  onRowClick?: (id: string) => void;
  currentPage?: number;
  itemsPerPage?: number;
}

const CourseTable: React.FC<CourseTableProps> = ({
  data,
  onEdit,
  onAddModule,
  onDelete,
  onRowClick,
  currentPage = 1,
  itemsPerPage = 10,
}) => {
  return (
    <div className="w-full bg-white rounded-xl shadow-sm border border-orange-200 overflow-x-auto">
      <table className="w-full text-sm text-left min-w-[900px]">
        <thead className="bg-orange-500 text-white font-medium whitespace-nowrap">
          <tr>
            <th className="px-4 py-3 text-center rounded-tl-xl w-12">STT</th>
            <th className="px-4 py-3 text-center">Tên khóa học</th>
            <th className="px-4 py-3 text-center">Mô tả</th>
            <th className="px-4 py-3 text-center rounded-tr-xl">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {data.map((course, index) => {
            const stt = (currentPage - 1) * itemsPerPage + index + 1;

            return (
              <tr
                key={course.id}
                onClick={() => onRowClick && onRowClick(course.id)}
                className="border-b border-gray-100 hover:bg-orange-50 cursor-pointer transition-colors"
              >
                <td className="px-4 py-4 text-center text-gray-500 font-medium">{stt}</td>
                <td className="px-4 py-4 font-medium text-center text-gray-900">{course.courseName}</td>
                <td className="px-4 py-4 text-center text-gray-500 max-w-[280px] truncate">{course.description || '—'}</td>
                <td className="px-4 py-4 text-center">
                  <div className="flex justify-center items-center gap-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(course.id);
                      }}
                      className="text-orange-500 hover:text-orange-700 bg-orange-100 hover:bg-orange-200 p-1.5 rounded transition-colors"
                      title="Chỉnh sửa"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddModule(course.id, course.courseName);
                      }}
                      className="text-sky-600 hover:text-sky-800 bg-sky-100 hover:bg-sky-200 p-1.5 rounded transition-colors"
                      title="Thêm module"
                    >
                      <ListPlus size={16} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(course.id, course.courseName);
                      }}
                      className="text-red-500 hover:text-red-700 bg-red-100 hover:bg-red-200 p-1.5 rounded transition-colors"
                      title="Xóa"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default CourseTable;
