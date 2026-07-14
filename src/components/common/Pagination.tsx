import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
  const [jumpPageInput, setJumpPageInput] = useState('');

  // Reset ô input nhảy trang khi chuyển sang trang mới
  useEffect(() => {
    setJumpPageInput('');
  }, [currentPage]);

  const handleJumpPage = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const pageNumber = parseInt(jumpPageInput, 10);
      if (!isNaN(pageNumber) && pageNumber >= 1 && pageNumber <= totalPages) {
        onPageChange(pageNumber);
      } else {
        alert(`Vui lòng nhập trang từ 1 đến ${totalPages}`);
      }
    }
  };

  const getPaginationGroup = () => {
    const delta = 1;
    const range = [];
    const rangeWithDots = [];
    let l;

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
        range.push(i);
      }
    }

    for (let i of range) {
      if (l) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1);
        } else if (i - l !== 1) {
          rangeWithDots.push('...');
        }
      }
      rangeWithDots.push(i);
      l = i;
    }
    return rangeWithDots;
  };

  if (totalPages <= 0) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-12 pt-8 pb-4 mt-2">
      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-colors bg-white"
        >
          <ChevronLeft size={16} />
        </button>

        {getPaginationGroup().map((item, index) => (
          <button
            key={index}
            onClick={() => typeof item === 'number' && onPageChange(item)}
            disabled={item === '...'}
            className={`w-9 h-9 flex items-center justify-center rounded-lg border font-medium transition-colors ${
              item === currentPage
                ? 'bg-orange-500 text-white border-orange-500 shadow-sm'
                : item === '...'
                ? 'border-transparent text-gray-500 cursor-default bg-transparent'
                : 'border-gray-200 text-gray-600 hover:bg-gray-50 bg-white'
            }`}
          >
            {item}
          </button>
        ))}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-colors bg-white"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 text-sm text-gray-500 font-medium">
        <span className="text-center">Trang {currentPage} / {totalPages}</span>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline">Đến trang:</span>
          <span className="sm:hidden">Nhảy đến:</span>
          <input
            type="text"
            value={jumpPageInput}
            onChange={(e) => setJumpPageInput(e.target.value.replace(/[^0-9]/g, ''))}
            onKeyDown={handleJumpPage}
            placeholder="5"
            className="w-14 sm:w-16 px-3 py-1.5 border border-gray-300 rounded-lg outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 text-center text-gray-700 transition-shadow text-sm"
          />
        </div>
      </div>
    </div>
  );
};