/**
 * SearchDropdown — Traditional search results dropdown attached to the search bar.
 * Clean, simple, high-contrast, Light & Dark mode friendly.
 */
import PropTypes from 'prop-types';
import { ArrowRight } from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, m } from 'framer-motion';
import { formatCurrency } from '../../utils/formatters';

export default function SearchDropdown({ results, selectedIndex, onSelect, onHover, query, className }) {
  if (!query) return null;

  return (
    <AnimatePresence>
      <m.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        className={`absolute top-full left-0 right-0 mt-2 bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-2xl shadow-2xl overflow-hidden z-[60] ${className || ''}`}
      >
        <div className="max-h-[420px] overflow-y-auto py-2 custom-scrollbar lg:[&::-webkit-scrollbar]:block [&::-webkit-scrollbar]:hidden">
          {results.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-400 dark:text-neutral-500 text-sm">
              Không tìm thấy kết quả cho &quot;{query}&quot;
            </div>
          ) : (
            <div className="space-y-1 px-2">
              <p className="px-3 py-1.5 text-[10px] font-bold text-gray-400 dark:text-neutral-500 uppercase tracking-widest">
                Kết quả tìm kiếm ({results.length})
              </p>
              {results.map((item, idx) => (
                <button 
                  type="button"
                  key={item.id}
                  onMouseEnter={() => onHover(idx)}
                  onClick={() => onSelect(item)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition text-left group border-l-4 ${
                    selectedIndex === idx 
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-gray-900 dark:text-white font-medium' 
                      : 'hover:bg-gray-100 dark:hover:bg-neutral-800/50 border-transparent text-gray-700 dark:text-neutral-300'
                  }`}
                >
                  {/* Image or Icon */}
                  {item.image ? (
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 shrink-0 relative">
                      <img 
                        src={item.image} 
                        alt={item.label} 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          if (e.target.nextSibling) {
                            e.target.nextSibling.style.display = 'flex';
                          }
                        }}
                      />
                      <div className="hidden w-full h-full items-center justify-center bg-gray-100 dark:bg-neutral-800 text-gray-400">
                        <item.icon className="w-4 h-4" />
                      </div>
                    </div>
                  ) : (
                    <div className={`p-2 rounded-lg shrink-0 border ${
                      selectedIndex === idx 
                        ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' 
                        : 'bg-gray-100 dark:bg-neutral-800 text-gray-400 border-gray-200 dark:border-neutral-700'
                    }`}>
                      <item.icon className="w-4 h-4" />
                    </div>
                  )}

                  {/* Label & Meta */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`text-sm truncate ${
                        selectedIndex === idx 
                          ? 'text-emerald-700 dark:text-emerald-300 font-bold' 
                          : 'text-gray-900 dark:text-white font-medium'
                      }`}>
                        {item.label}
                      </p>
                      {item.price > 0 && (
                        <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                          {formatCurrency(item.price)}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-500 dark:text-neutral-400 uppercase tracking-wider mt-0.5 truncate">
                      {item.meta || item.category}
                    </p>
                  </div>

                  {selectedIndex === idx && <ArrowRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                </button>
              ))}
            </div>
          )}
        </div>
        
        {/* Help Footer */}
        <div className="hidden sm:flex px-4 py-2.5 bg-gray-50 dark:bg-neutral-950 border-t border-gray-200 dark:border-neutral-800 items-center justify-between text-[10px] text-gray-500 dark:text-neutral-400 font-bold uppercase tracking-widest">
           <span>Dùng ↑↓ để di chuyển</span>
           <span>Nhấn ENTER để chọn</span>
        </div>
      </m.div>
    </AnimatePresence>
  );
}

SearchDropdown.propTypes = {
  results: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
    icon: PropTypes.elementType.isRequired,
    image: PropTypes.string,
    price: PropTypes.number,
    path: PropTypes.string.isRequired,
  })).isRequired,
  selectedIndex: PropTypes.number.isRequired,
  onSelect: PropTypes.func.isRequired,
  onHover: PropTypes.func.isRequired,
  query: PropTypes.string,
  className: PropTypes.string,
};
