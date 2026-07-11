import React from 'react';
import { Pencil, Trash2, Eye } from 'lucide-react';
import type { StudentResponse } from "../../services/studentService";

interface StudentTableProps {
  students: StudentResponse[];
  onEdit: (student: StudentResponse) => void;
  onDelete: (student: StudentResponse) => void;
  onView: (student: StudentResponse) => void;
  currentPage?: number;
  itemsPerPage?: number;
}

const getStatusBadge = (status: string) => {
  const normalizedStatus = status?.toUpperCase() || '';

  switch (normalizedStatus) {
    case 'ACTIVE':
      return <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">Hoạt động</span>;
    case 'INACTIVE':
      return <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">Không hoạt động</span>;
    default:
      return <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">{status}</span>;
  }
};

const StudentTable: React.FC<StudentTableProps> = ({
  students,
  onEdit,
  onDelete,
  onView,
  currentPage = 1,
  itemsPerPage = 20
}) => {
  return (
    <div className="w-full bg-white rounded-xl shadow-sm border border-orange-200 overflow-x-auto">
      <table className="w-full text-sm text-left min-w-[1100px]">
        <thead className="bg-orange-500 text-white font-medium whitespace-nowrap">
          <tr>
            <th className="px-4 py-3 text-center rounded-tl-xl w-12">STT</th>
            <th className="px-4 py-3 text-center">Họ và tên</th>
            <th className="px-4 py-3 text-center">Số điện thoại</th>
            <th className="px-4 py-3 text-center">Email</th>
            <th className="px-4 py-3 text-center">Lớp học</th>
            <th className="px-4 py-3 text-center">Trạng thái</th>
            <th className="px-4 py-3 text-center rounded-tr-xl">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student, index) => {
            const stt = (currentPage - 1) * itemsPerPage + index + 1;

            return (
              <tr
                key={student.id}
                onClick={() => onView(student)}
                className="border-b border-gray-100 hover:bg-orange-50 cursor-pointer transition-colors"
              >
                <td className="px-4 py-4 text-center text-gray-500 font-medium">{stt}</td>
                <td className="px-4 py-4 font-medium text-center text-gray-900">{student.fullName}</td>
                <td className="px-4 py-4 text-center text-gray-700">{student.phoneNumber}</td>
                <td className="px-4 py-4 text-center text-gray-700">{student.email}</td>
                <td className="px-4 py-4 text-center text-gray-700 whitespace-pre-line">
                  {student.classes?.map(c => c.className).join(", ") || 'Chưa có lớp'}
                </td>
                <td className="px-4 py-4 text-center">{getStatusBadge(student.status)}</td>
                <td className="px-4 py-4 text-center">
                  <div className="flex justify-center items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onView(student);
                      }}
                      className="text-blue-500 hover:text-blue-700 bg-blue-100 hover:bg-blue-200 p-1.5 rounded transition-colors"
                      title="Xem chi tiết"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(student);
                      }}
                      className="text-orange-500 hover:text-orange-700 bg-orange-100 hover:bg-orange-200 p-1.5 rounded transition-colors"
                      title="Chỉnh sửa"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(student);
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

          {students.length === 0 && (
            <tr>
              <td colSpan={7} className="py-12 text-center text-gray-500">
                Không có dữ liệu học viên
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default StudentTable;