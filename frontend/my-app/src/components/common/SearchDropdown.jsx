/**
 * SearchDropdown — Traditional search results dropdown attached to the search bar.
 */
import PropTypes from 'prop-types';
import { ArrowRight } from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'framer-motion';

export default function SearchDropdown({ results, selectedIndex, onSelect, onHover, query }) {
  if (!query) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        className="absolute top-full left-0 right-0 mt-2 bg-surface-850 border border-surface-700/50 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden z-[60]"
      >
        <div className="max-h-[400px] overflow-y-auto py-2 custom-scrollbar">
          {results.length === 0 ? (
            <div className="px-6 py-8 text-center text-surface-500 text-sm">
              Không tìm thấy kết quả cho "{query}"
            </div>
          ) : (
            <div className="space-y-1 px-2">
              <p className="px-3 py-1 text-[10px] font-bold text-surface-500 uppercase tracking-widest">
                Kết quả tìm kiếm ({results.length})
              </p>
              {results.map((item, idx) => (
                <button type="button"
                  key={item.id}
                  onMouseEnter={() => onHover(idx)}
                  onClick={() => onSelect(item)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left ${
                    selectedIndex === idx ? 'bg-brand-500/10 text-white' : 'text-surface-300 hover:bg-surface-800/50'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${selectedIndex === idx ? 'bg-brand-500/20 text-brand-400' : 'bg-surface-800 text-surface-500'}`}>
                    <item.icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{item.label}</p>
                    <p className="text-[10px] text-surface-500 uppercase tracking-wider">{item.category}</p>
                  </div>
                  {selectedIndex === idx && <ArrowRight className="w-4 h-4 text-brand-400" />}
                </button>
              ))}
            </div>
          )}
        </div>
        
        {/* Help Footer */}
        <div className="px-4 py-2.5 bg-surface-900/50 border-t border-surface-700/30 flex items-center justify-between text-[10px] text-surface-500 font-bold uppercase tracking-widest">
           <span>Dùng ↑↓ để di chuyển</span>
           <span>Nhấn ENTER để chọn</span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

SearchDropdown.propTypes = {
  results: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
    icon: PropTypes.elementType.isRequired,
    path: PropTypes.string.isRequired,
  })).isRequired,
  selectedIndex: PropTypes.number.isRequired,
  onSelect: PropTypes.func.isRequired,
  onHover: PropTypes.func.isRequired,
  query: PropTypes.string,
};
