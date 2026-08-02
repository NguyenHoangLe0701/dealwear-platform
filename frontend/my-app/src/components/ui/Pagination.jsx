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
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50]
}) {
  if (totalPages <= 1 && totalElements <= pageSizeOptions[0]) {
    return null;
  }

  const startItem = totalElements > 0 ? (currentPage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(currentPage * pageSize, totalElements);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-3 border-t border-surface-700/40 bg-surface-800/40 rounded-b-xl text-xs text-surface-400">
      {/* Information text */}
      <div>
        Hiển thị <span className="font-semibold text-surface-200">{startItem}</span> - <span className="font-semibold text-surface-200">{endItem}</span> trên <span className="font-semibold text-surface-200">{totalElements}</span> bản ghi
      </div>

      {/* Page Controls */}
      <div className="flex items-center gap-3">
        {/* Page Size Selector */}
        {onPageSizeChange && (
          <div className="flex items-center gap-1.5">
            <span>Hiển thị</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="bg-surface-800 border border-surface-700 text-surface-200 rounded-lg px-2 py-1 focus:outline-none focus:border-brand-500 cursor-pointer"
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
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="p-1.5 rounded-lg border border-surface-700/60 bg-surface-800 text-surface-300 hover:text-white hover:bg-surface-700 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            title="Trang trước"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="px-3 py-1 font-semibold text-surface-200 bg-surface-800 rounded-lg border border-surface-700/60">
            {currentPage} / {Math.max(totalPages, 1)}
          </span>

          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="p-1.5 rounded-lg border border-surface-700/60 bg-surface-800 text-surface-300 hover:text-white hover:bg-surface-700 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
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
  totalElements: PropTypes.number.isRequired,
  pageSize: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  onPageSizeChange: PropTypes.func,
  pageSizeOptions: PropTypes.arrayOf(PropTypes.number),
};
