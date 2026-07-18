import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import type { TeacherResponse } from "../../services/teacherService";

interface TeacherTableProps {
  teachers: TeacherResponse[];
  onEdit: (teacher: TeacherResponse) => void;
  onDelete: (teacher: TeacherResponse) => void;
  onView: (teacher: TeacherResponse) => void;
  currentPage?: number;
  itemsPerPage?: number;
}

const getStatusBadge = (available: boolean | undefined) => {
  if (available === true) {
    return <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">Đang giảng dạy</span>;
  }
  return <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">Ngừng giảng dạy</span>;
};

const TeacherTable: React.FC<TeacherTableProps> = ({
  teachers,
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
            <th className="px-4 py-3 text-center w-[180px]">Họ và tên</th>
            <th className="px-4 py-3 text-center w-[140px]">Số điện thoại</th>
            <th className="px-4 py-3 text-center w-[180px]">Email</th>
            <th className="px-4 py-3 text-center w-[800px]">Lớp đang giảng dạy</th>
            <th className="px-4 py-3 text-center w-[300px]">Tình trạng</th>
            <th className="px-4 py-3 text-center w-[110px] rounded-tr-xl">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {teachers.map((teacher, index) => {
            const stt = (currentPage - 1) * itemsPerPage + index + 1;

             return (
               <tr
                 key={teacher.id}
                 onClick={() => onView(teacher)}
                 className="border-b border-gray-100 hover:bg-orange-50 cursor-pointer transition-colors"
               >
                  <td className="px-4 py-4 text-center text-gray-500 font-medium">{stt}</td>
                  <td className="px-4 py-4 font-medium text-center text-gray-900 truncate">{teacher.fullName}</td>
                  <td className="px-4 py-4 text-center text-gray-700">{teacher.phoneNumber}</td>
                  <td className="px-4 py-4 text-center text-gray-700 truncate">{teacher.email}</td>
                  <td className="px-4 py-4 text-center text-gray-700 whitespace-pre-line max-w-[180px]">
                    {teacher.classes?.map((c: any) => c.className || c.name).join(", ") || 'Chưa có lớp'}
                  </td>
                   <td className="px-4 py-4 text-center">{getStatusBadge(teacher.available)}</td>

                  <td className="px-4 py-4 text-center">
                    <div className="flex justify-center items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEdit(teacher);
                        }}
                        className="text-orange-500 hover:text-orange-700 bg-orange-100 hover:bg-orange-200 p-1.5 rounded transition-colors"
                        title="Chỉnh sửa"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(teacher);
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

          {teachers.length === 0 && (
            <tr>
              <td colSpan={7} className="py-12 text-center text-gray-500">
                Không có dữ liệu giảng viên
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TeacherTable;
