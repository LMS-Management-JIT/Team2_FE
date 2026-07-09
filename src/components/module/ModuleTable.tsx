import { ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import type { ModuleResponse } from '../../services/moduleService';

interface ModuleTableProps {
  modules: ModuleResponse[];
  page: number;
  size: number;
  totalPages: number;
  totalElements: number;
  onPageChange: (page: number) => void;
  onSizeChange: (size: number) => void;
  onEdit: (module: ModuleResponse) => void;
  onDelete: (module: ModuleResponse) => void;
}

const getPaginationItems = (currentPage: number, totalPages: number): Array<number | string> => {
  const current = currentPage + 1;
  const items: Array<number | string> = [];

  for (let page = 1; page <= totalPages; page += 1) {
    if (page === 1 || page === totalPages || Math.abs(page - current) <= 1) {
      items.push(page);
    } else if (items[items.length - 1] !== '...') {
      items.push('...');
    }
  }

  return items;
};

const ModuleTable = ({
  modules,
  page,
  size,
  totalPages,
  totalElements,
  onPageChange,
  onSizeChange,
  onEdit,
  onDelete,
}: ModuleTableProps) => {
  const paginationItems = getPaginationItems(page, totalPages);
  const startIndex = totalElements === 0 ? 0 : page * size + 1;
  const endIndex = Math.min((page + 1) * size, totalElements);

  return (
    <div className="w-full">
      <div className="overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm">
        <div className="grid gap-3 p-3 md:hidden">
          {modules.map((module, index) => (
            <article key={module.id} className="rounded-lg border border-orange-100 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase text-orange-500">
                    #{page * size + index + 1} · {module.code}
                  </p>
                  <h3 className="mt-1 break-words text-base font-semibold text-gray-900">{module.name}</h3>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label="Cập nhật module"
                    onClick={() => onEdit(module)}
                    className="flex h-9 w-9 items-center justify-center rounded-md text-orange-500 transition-colors hover:bg-orange-100 hover:text-orange-600"
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    type="button"
                    aria-label="Xóa module"
                    onClick={() => onDelete(module)}
                    className="flex h-9 w-9 items-center justify-center rounded-md text-red-500 transition-colors hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <p className="break-words text-sm leading-6 text-gray-500">
                {module.description || 'Chưa có mô tả'}
              </p>
            </article>
          ))}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-orange-500 text-white">
              <tr>
                <th className="w-16 px-5 py-4 text-center font-semibold">#</th>
                <th className="px-5 py-4 font-semibold">Mã module</th>
                <th className="px-5 py-4 font-semibold">Tên module</th>
                <th className="hidden px-5 py-4 font-semibold md:table-cell">Mô tả</th>
                <th className="w-32 px-5 py-4 text-center font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {modules.map((module, index) => (
                <tr key={module.id} className="transition-colors hover:bg-orange-50/70">
                  <td className="px-5 py-4 text-center text-gray-500">{page * size + index + 1}</td>
                  <td className="px-5 py-4 font-medium text-gray-800">{module.code}</td>
                  <td className="px-5 py-4 text-gray-800">{module.name}</td>
                  <td className="hidden max-w-[360px] truncate px-5 py-4 text-gray-500 md:table-cell">
                    {module.description || 'Chưa có mô tả'}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-center gap-3">
                      <button
                        type="button"
                        aria-label="Cập nhật module"
                        onClick={() => onEdit(module)}
                        className="rounded-md p-1.5 text-orange-500 transition-colors hover:bg-orange-100 hover:text-orange-600"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        type="button"
                        aria-label="Xóa module"
                        onClick={() => onDelete(module)}
                        className="rounded-md p-1.5 text-red-500 transition-colors hover:bg-red-50 hover:text-red-600"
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

        {modules.length === 0 && (
          <div className="px-4 py-12 text-center text-sm text-gray-500">
            Không tìm thấy module nào phù hợp.
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-col items-stretch justify-between gap-4 border-t border-gray-200 pt-5 lg:flex-row lg:items-center">
        <div className="text-center text-sm text-gray-500 lg:text-left">
          Hiển thị {startIndex}-{endIndex} / {totalElements} bản ghi
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page === 0 || totalPages === 0}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronLeft size={16} />
          </button>

          {paginationItems.map((item, index) => (
            <button
              type="button"
              key={`${item}-${index}`}
              disabled={item === '...'}
              onClick={() => typeof item === 'number' && onPageChange(item - 1)}
              className={[
                'flex h-9 w-9 items-center justify-center rounded-lg border text-sm font-medium transition-colors',
                item === page + 1
                  ? 'border-orange-500 bg-orange-500 text-white'
                  : item === '...'
                    ? 'cursor-default border-transparent bg-transparent text-gray-400'
                    : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50',
              ].join(' ')}
            >
              {item}
            </button>
          ))}

          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages - 1 || totalPages === 0}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="flex flex-col items-center gap-3 text-sm text-gray-500 sm:flex-row sm:justify-center">
          <span>
            Trang {totalPages === 0 ? 0 : page + 1} / {totalPages}
          </span>
          <label className="flex items-center gap-2">
            <span>Kích thước:</span>
            <select
              value={size}
              onChange={(event) => onSizeChange(Number(event.target.value))}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-700 outline-none transition focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            >
              {[5, 10, 20, 50].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </div>
  );
};

export default ModuleTable;
