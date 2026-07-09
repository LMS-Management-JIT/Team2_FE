import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';

interface ClassItem {
  id: string;
  name: string;
  program: string;
  startDate: string;
  endDate: string;
  status: string;
}

interface ClassTableProps {
  data: ClassItem[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onRowClick?: (id: string) => void;
  // Thêm 2 prop này để tính STT chính xác khi phân trang
  currentPage?: number;
  itemsPerPage?: number;
}

const getStatusBadge = (status: string) => {
  const normalizedStatus = status.toUpperCase();

  switch (normalizedStatus) {
    case 'ACTIVE':
      return <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">Hoạt động</span>;
    case 'INACTIVE':
      return <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">Tạm dừng</span>;
    case 'COMPLETED':
      return <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 border border-blue-200">Hoàn thành</span>;
    case 'CANCELLED':
      return <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 border border-red-200">Hủy bỏ</span>;
    default:
      return <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">{status}</span>;
  }
};

const ClassTable: React.FC<ClassTableProps> = ({
  data,
  onEdit,
  onDelete,
  onRowClick,
  currentPage = 1,
  itemsPerPage = 0 // Mặc định 0 để nếu không dùng phân trang thì tính từ 1
}) => {
  return (
    <div className="w-full bg-white rounded-xl shadow-sm border border-orange-200 overflow-x-auto">

      <table className="w-full text-sm text-left min-w-[1000px]">
        <thead className="bg-orange-500 text-white font-medium whitespace-nowrap">
          <tr>
            <th className="px-4 py-3 text-center rounded-tl-xl w-12">STT</th>
            <th className="px-4 py-3 text-center">Tên lớp</th>
            <th className="px-4 py-3 text-center">Chương trình học</th>
            <th className="px-4 py-3 text-center">Ngày bắt đầu</th>
            <th className="px-4 py-3 text-center">Dự kiến kết thúc</th>
            <th className="px-4 py-3 text-center">Trạng thái</th>
            <th className="px-4 py-3 text-center rounded-tr-xl">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => {
            // Tính toán số thứ tự dựa trên trang hiện tại
            const stt = (currentPage - 1) * itemsPerPage + index + 1;

            return (
              <tr
                key={item.id}
                onClick={() => onRowClick && onRowClick(item.id)}
                className="border-b border-gray-100 hover:bg-orange-50 cursor-pointer transition-colors"
              >
                <td className="px-4 py-4 text-center text-gray-500 font-medium">{stt}</td>
                <td className="px-4 py-4 font-medium text-center text-gray-900">{item.name}</td>
                <td className="px-4 py-4 text-center whitespace-pre-line text-gray-700">{item.program}</td>
                <td className="px-4 py-4 text-center text-gray-700">{item.startDate}</td>
                <td className="px-4 py-4 text-center text-gray-700">{item.endDate}</td>
                <td className="px-4 py-4 text-center">{getStatusBadge(item.status)}</td>
                <td className="px-4 py-4 text-center">
                  <div className="flex justify-center items-center gap-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(item.id);
                      }}
                      className="text-orange-500 hover:text-orange-700 bg-orange-100 hover:bg-orange-200 p-1.5 rounded transition-colors"
                      title="Chỉnh sửa"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(item.id);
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

export default ClassTable;