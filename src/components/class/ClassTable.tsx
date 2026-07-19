import React from 'react';
import { Pencil, Trash2, Loader2, Clock, Send } from 'lucide-react';

interface ClassTableProps {
  data: any[];
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onRowClick?: (id: string) => void;
  onSchedule?: (id: string) => void;
  onNotify?: (id: string) => void;
  isTeacherMode?: boolean;
  currentPage?: number;
  itemsPerPage?: number;
  isLoading?: boolean;
}

const getStatusBadge = (status?: string) => {
  const normalizedStatus = (status || '').toUpperCase();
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
  onSchedule, // ĐÃ SỬA: Bỏ type definition ở đây
  onNotify,   // ĐÃ SỬA: Bỏ type definition ở đây
  isTeacherMode = false, // ĐÃ SỬA: Gán giá trị mặc định bình thường
  currentPage = 1,
  itemsPerPage = 0,
  isLoading = false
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
          {isLoading ? (
            <tr>
              <td colSpan={7} className="h-48 text-center">
                <div className="flex flex-col items-center justify-center gap-2 text-orange-500">
                  <Loader2 className="animate-spin" size={32} />
                  <span className="font-medium text-base">Đang tải dữ liệu...</span>
                </div>
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={7} className="p-8 text-center text-gray-500 font-medium">
                Không tìm thấy dữ liệu nào phù hợp.
              </td>
            </tr>
          ) : (
            data.map((item, index) => {
              const stt = (currentPage - 1) * itemsPerPage + index + 1;

              // Hỗ trợ cả 2 chuẩn dữ liệu từ Admin (id, name) và Teacher (classId, className)
              const currentRowId = item.id || item.classId;
              const currentRowName = item.name || item.className;

              return (
                <tr
                  key={currentRowId}
                  onClick={() => onRowClick && onRowClick(currentRowId)}
                  className="border-b border-gray-100 hover:bg-orange-50 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-4 text-center text-gray-500 font-medium">{stt}</td>
                  <td className="px-4 py-4 font-medium text-center text-gray-900">{currentRowName}</td>
                  <td className="px-4 py-4 text-center whitespace-pre-line text-gray-700">{item.program || 'Chưa cập nhật'}</td>
                  <td className="px-4 py-4 text-center text-gray-700">{item.startDate || 'N/A'}</td>
                  <td className="px-4 py-4 text-center text-gray-700">{item.endDate || 'N/A'}</td>
                  <td className="px-4 py-4 text-center">{getStatusBadge(item.status)}</td>
                  <td className="px-4 py-4 text-center">
                    <div className="flex justify-center items-center gap-3">
                      {isTeacherMode ? (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onSchedule) onSchedule(currentRowId);
                            }}
                            className="text-orange-500 hover:text-orange-700 bg-orange-100 hover:bg-orange-200 p-1.5 rounded transition-colors"
                            title="Xem lịch trình"
                          >
                            <Clock size={16} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onNotify) onNotify(currentRowId);
                            }}
                            className="text-orange-500 hover:text-orange-700 bg-orange-100 hover:bg-orange-200 p-1.5 rounded transition-colors"
                            title="Gửi thông báo"
                          >
                            <Send size={16} />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onEdit) onEdit(currentRowId);
                            }}
                            className="text-orange-500 hover:text-orange-700 bg-orange-100 hover:bg-orange-200 p-1.5 rounded transition-colors"
                            title="Chỉnh sửa"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onDelete) onDelete(currentRowId);
                            }}
                            className="text-red-500 hover:text-red-700 bg-red-100 hover:bg-red-200 p-1.5 rounded transition-colors"
                            title="Xóa"
                          >
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ClassTable;