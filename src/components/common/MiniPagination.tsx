import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface MiniPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const MiniPagination: React.FC<MiniPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between gap-2 border-t border-gray-200 px-3 py-2">
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className="flex h-7 w-7 items-center justify-center rounded border border-gray-300 bg-white text-gray-600 disabled:opacity-40"
        aria-label="Trang trước"
      >
        <ChevronLeft size={14} />
      </button>
      <span className="text-xs text-gray-600">
        {currentPage} / {totalPages}
      </span>
      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="flex h-7 w-7 items-center justify-center rounded border border-gray-300 bg-white text-gray-600 disabled:opacity-40"
        aria-label="Trang sau"
      >
        <ChevronRight size={14} />
      </button>
    </div>
  );
};

export default MiniPagination;
