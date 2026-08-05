/**
 * Reusable Production Pagination Component.
 * Supports page change, items per page selector, and page numbers.
 */
import PropTypes from 'prop-types';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  currentPage,
  totalPages,
  totalElements,
  totalItems,
  pageSize,
  itemsPerPage,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
  className = ''
}) {
  const effectiveTotal = totalElements ?? totalItems ?? 0;
  const effectiveSize = pageSize ?? itemsPerPage ?? 12;

  if (totalPages <= 1 && effectiveTotal <= (pageSizeOptions[0] || 10)) {
    return null;
  }

  const startItem = effectiveTotal > 0 ? (currentPage - 1) * effectiveSize + 1 : 0;
  const endItem = Math.min(currentPage * effectiveSize, effectiveTotal);

  return (
    <div className={`flex flex-col sm:flex-row items-center justify-between gap-4 py-3 bg-transparent text-xs text-gray-500 dark:text-surface-400 font-medium ${className}`}>
      {/* Information text */}
      <div>
        Hiển thị <span className="font-bold text-gray-900 dark:text-white">{startItem}</span> - <span className="font-bold text-gray-900 dark:text-white">{endItem}</span> trên <span className="font-bold text-gray-900 dark:text-white">{effectiveTotal}</span> bản ghi
      </div>

      {/* Page Controls */}
      <div className="flex items-center gap-3">
        {/* Page Size Selector */}
        {onPageSizeChange && (
          <div className="flex items-center gap-1.5">
            <span>Hiển thị</span>
            <select
              value={effectiveSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="bg-white dark:bg-surface-800 border border-gray-200 dark:border-surface-700 text-gray-900 dark:text-surface-200 rounded-xl px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer text-xs font-semibold shadow-xs"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt} / trang
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl border border-gray-200/80 dark:border-surface-700/80 bg-white dark:bg-surface-800 text-gray-700 dark:text-surface-200 hover:bg-gray-100 dark:hover:bg-surface-700 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer shadow-xs shrink-0"
            title="Trang trước"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="h-9 px-3.5 inline-flex items-center justify-center font-extrabold text-xs text-gray-900 dark:text-white bg-gray-100/80 dark:bg-surface-800/80 rounded-xl border border-gray-200/80 dark:border-surface-700/60 shadow-xs shrink-0 leading-none">
            {currentPage} / {Math.max(totalPages, 1)}
          </span>

          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl border border-gray-200/80 dark:border-surface-700/80 bg-white dark:bg-surface-800 text-gray-700 dark:text-surface-200 hover:bg-gray-100 dark:hover:bg-surface-700 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer shadow-xs shrink-0"
            title="Trang sau"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

Pagination.propTypes = {
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  totalElements: PropTypes.number,
  totalItems: PropTypes.number,
  pageSize: PropTypes.number,
  itemsPerPage: PropTypes.number,
  onPageChange: PropTypes.func.isRequired,
  onPageSizeChange: PropTypes.func,
  pageSizeOptions: PropTypes.arrayOf(PropTypes.number),
  className: PropTypes.string,
};
