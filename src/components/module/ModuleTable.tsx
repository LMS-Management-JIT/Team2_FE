import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import type { ModuleResponse } from '../../services/moduleService';

interface ModuleTableProps {
  data: ModuleResponse[];
  onEdit: (id: string) => void;
  onDelete: (id: string, name: string, code: string) => void;
  onRowClick?: (id: string) => void;
  currentPage?: number;
  itemsPerPage?: number;
}


const ModuleTable: React.FC<ModuleTableProps> = ({
  data,
  onEdit,
  onDelete,
  onRowClick,
  currentPage = 1,
  itemsPerPage = 10,
}) => {

  return (
    <div className="w-full">
      <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm">
        <div className="grid gap-4 p-4 md:hidden">
          {data.map((module, index) => (
            <article 
              key={module.id} 
              onClick={() => onRowClick && onRowClick(module.id)}
              className="cursor-pointer rounded-2xl border border-orange-100 bg-white p-5 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-xs font-mono text-orange-600 font-semibold">
                    #{(currentPage - 1) * itemsPerPage + index + 1} • {module.code}
                  </div>
                  <h3 className="font-semibold text-lg text-gray-900 mt-1 leading-tight">{module.name}</h3>
                </div>
                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={(e) => { e.stopPropagation(); onEdit(module.id); }}
                    className="p-2 text-orange-500 hover:bg-orange-50 rounded-xl"
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onDelete(module.id, module.name, module.code); }}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-xl"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              {module.description && (
                <p className="text-sm text-gray-600 mt-3 line-clamp-2">{module.description}</p>
              )}
            </article>
          ))}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-orange-500 text-white">
              <tr>
                <th className="px-6 py-5 text-center w-16 font-medium">STT</th>
                <th className="px-6 py-5 text-left font-medium">Mã module</th>
                <th className="px-6 py-5 text-left font-medium">Tên module</th>
                <th className="px-6 py-5 text-left font-medium">Mô tả</th>
                <th className="px-6 py-5 text-center font-medium w-28">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.map((module, index) => {
                const stt = (currentPage - 1) * itemsPerPage + index + 1;
                return (
                  <tr 
                    key={module.id}
                    onClick={() => onRowClick && onRowClick(module.id)}
                    className="hover:bg-orange-50/70 cursor-pointer transition-colors group"
                  >
                    <td className="px-6 py-5 text-center text-gray-500 font-medium">{stt}</td>
                    <td className="px-6 py-5 font-mono text-orange-700 font-medium">{module.code}</td>
                    <td className="px-6 py-5 font-semibold text-gray-900">{module.name}</td>
                    <td className="px-6 py-5 text-gray-600 max-w-md truncate">{module.description || '—'}</td>
                    <td className="px-6 py-5">
                      <div className="flex items-center justify-center gap-2 opacity-70 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => { e.stopPropagation(); onEdit(module.id); }}
                          className="p-2 hover:bg-orange-100 rounded-xl text-orange-600"
                          title="Chỉnh sửa"
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); onDelete(module.id, module.name, module.code); }}
                          className="p-2 hover:bg-red-100 rounded-xl text-red-600"
                          title="Xóa"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default ModuleTable;
