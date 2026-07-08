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
}

const ClassTable: React.FC<ClassTableProps> = ({ data, onEdit, onDelete, onRowClick }) => {
  return (
    <div className="w-full bg-white rounded-xl shadow-sm border border-orange-200 overflow-hidden">
      <table className="w-full text-sm text-left">
        <thead className="bg-orange-500 text-white font-medium">
          <tr>
            <th className="px-4 py-3 text-center rounded-tl-xl">Tên lớp</th>
            <th className="px-4 py-3 text-center">Chương trình học</th>
            <th className="px-4 py-3 text-center">Ngày bắt đầu</th>
            <th className="px-4 py-3 text-center">Dự kiến kết thúc</th>
            <th className="px-4 py-3 text-center">Trạng thái</th>
            <th className="px-4 py-3 text-center rounded-tr-xl">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => (
            <tr
              key={item.id}
              onClick={() => onRowClick && onRowClick(item.id)}
              className="border-b border-gray-100 hover:bg-orange-50 cursor-pointer transition-colors"
            >
              <td className="px-4 py-4 font-medium text-center">{item.name}</td>
              <td className="px-4 py-4 text-center whitespace-pre-line">{item.program}</td>
              <td className="px-4 py-4 text-center">{item.startDate}</td>
              <td className="px-4 py-4 text-center">{item.endDate}</td>
              <td className="px-4 py-4 text-center">{item.status}</td>
              <td className="px-4 py-4 text-center">
                <div className="flex justify-center items-center gap-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(item.id);
                    }}
                    className="text-orange-500 hover:text-orange-700"
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                    className="text-red-500 hover:text-red-700 bg-red-100 p-1 rounded"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ClassTable;