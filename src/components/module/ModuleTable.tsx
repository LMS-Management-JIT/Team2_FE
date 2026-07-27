import React from 'react';
import { ListPlus, Pencil, Trash2 } from 'lucide-react';
import type { ModuleResponse } from '../../services/moduleService';

interface ModuleTableProps {
  data: ModuleResponse[];
  onEdit: (id: string) => void;
  onAddTopic: (id: string, name: string, code: string) => void;
  onDelete: (id: string, name: string, code: string) => void;
  onRowClick?: (id: string) => void;
  currentPage?: number;
  itemsPerPage?: number;
}


const ModuleTable: React.FC<ModuleTableProps> = ({
  data,
  onEdit,
  onAddTopic,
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
            <th className="px-4 py-3 text-center">Mã module</th>
            <th className="px-4 py-3 text-center">Tên module</th>
            <th className="px-4 py-3 text-center rounded-tr-xl">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {data.map((module, index) => {
            const stt = (currentPage - 1) * itemsPerPage + index + 1;

            return (
              <tr
                key={module.id}
                onClick={() => onRowClick && onRowClick(module.id)}
                className="border-b border-gray-100 hover:bg-orange-50 cursor-pointer transition-colors"
              >
                <td className="px-4 py-4 text-center text-gray-500 font-medium">{stt}</td>
                <td className="px-4 py-4 font-mono text-orange-700 font-medium text-center">{module.code}</td>
                <td className="px-4 py-4 font-medium text-center text-gray-900">{module.name}</td>
                <td className="px-4 py-4 text-center">
                  <div className="flex justify-center items-center gap-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(module.id);
                      }}
                      className="text-orange-500 hover:text-orange-700 bg-orange-100 hover:bg-orange-200 p-1.5 rounded transition-colors"
                      title="Chỉnh sửa"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddTopic(module.id, module.name, module.code);
                      }}
                      className="text-sky-600 hover:text-sky-800 bg-sky-100 hover:bg-sky-200 p-1.5 rounded transition-colors"
                      title="Thêm topic"
                    >
                      <ListPlus size={16} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(module.id, module.name, module.code);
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


export default ModuleTable;
