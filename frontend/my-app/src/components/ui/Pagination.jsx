/**
 * Reusable Pagination component with modern UI, ellipsis support, and summary stats.
 */
import PropTypes from 'prop-types';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  totalItems = 0,
  itemsPerPage = 10,
  className = '',
  isDark = undefined,
}) {
  if (totalPages <= 1) return null;

  const startItem = Math.min((currentPage - 1) * itemsPerPage + 1, totalItems || 1);
  const endItem = Math.min(currentPage * itemsPerPage, totalItems || currentPage * itemsPerPage);

  const getPageNumbers = () => {
    const pages = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      }
    }
    return pages;
  };

  const btnBase = 'inline-flex items-center justify-center h-8 min-w-[2rem] px-2 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer select-none active:scale-95 disabled:opacity-30 disabled:pointer-events-none';
  
  const activeBtn = isDark === true
    ? 'bg-white text-neutral-900 font-semibold shadow-xs'
    : isDark === false
    ? 'bg-gray-900 text-white font-semibold shadow-xs'
    : 'bg-gray-900 dark:bg-white text-white dark:text-neutral-900 font-semibold shadow-xs';
    
  const inactiveBtn = isDark === true
    ? 'text-neutral-400 hover:text-white hover:bg-neutral-800/80'
    : isDark === false
    ? 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
    : 'text-gray-600 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-neutral-800/80';

  return (
    <div className={`flex flex-col sm:flex-row items-center justify-between gap-3 py-3 w-full text-xs text-gray-500 dark:text-neutral-400 ${className}`}>
      {totalItems > 0 && (
        <div className="font-normal select-none">
          Hiển thị <span className="font-medium text-gray-900 dark:text-neutral-200">{startItem}–{endItem}</span> / <span className="font-medium text-gray-900 dark:text-neutral-200">{totalItems}</span> mục
        </div>
      )}

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className={`${btnBase} ${inactiveBtn} px-2.5 gap-1`}
          title="Trang trước"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Trước</span>
        </button>

        {getPageNumbers().map((page, idx) => {
          if (page === '...') {
            return (
              <span key={`ellipsis-${idx}`} className="w-6 text-center text-xs font-normal opacity-50 select-none">
                •••
              </span>
            );
          }
          const isActive = page === currentPage;
          return (
            <button
              type="button"
              key={page}
              onClick={() => onPageChange(page)}
              className={`${btnBase} ${isActive ? activeBtn : inactiveBtn}`}
            >
              {page}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className={`${btnBase} ${inactiveBtn} px-2.5 gap-1`}
          title="Trang sau"
        >
          <span>Sau</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

Pagination.propTypes = {
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  totalItems: PropTypes.number,
  itemsPerPage: PropTypes.number,
  className: PropTypes.string,
  isDark: PropTypes.bool,
};
