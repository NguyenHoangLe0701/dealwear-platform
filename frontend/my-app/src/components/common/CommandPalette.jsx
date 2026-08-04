/**
 * CommandPalette — Clean, simple, high-contrast search modal.
 * Pure Product Search: Returns ONLY products with image thumbnails, prices, and direct navigation.
 */
import PropTypes from 'prop-types';
import { useState, useEffect, useCallback } from 'react';
import { 
  Search, X, Package, ArrowRight, Zap
} from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useProducts } from '../../store/ProductContext';
import { formatCurrency } from '../../utils/formatters';

export default function CommandPalette({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [apiProducts, setApiProducts] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const { fetchProductsApi } = useProducts();

  // Debounce query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => clearTimeout(handler);
  }, [query]);

  // Fetch API when debouncedQuery changes
  useEffect(() => {
    let active = true;
    const fetchSearch = async () => {
      if (!debouncedQuery || debouncedQuery.trim().length === 0) {
        setApiProducts([]);
        return;
      }
      try {
        const res = await fetchProductsApi({ keyword: debouncedQuery.trim(), page: 0, size: 8 });
        if (active && res && res.success && res.data) {
          setApiProducts(res.data.content || []);
        }
      } catch (err) {
        console.warn('Search products API error:', err);
      }
    };
    fetchSearch();
    return () => { active = false; };
  }, [debouncedQuery, fetchProductsApi]);

  // Search logic: PURE PRODUCT SEARCH ONLY (No admin/system links)
  const results = (() => {
    if (!query || !query.trim()) return [];
    
    return apiProducts.map(p => {
      const img = p.imageUrl || p.image || p.thumbnail || (Array.isArray(p.gallery) && p.gallery.length > 0 ? p.gallery[0] : null);
      const price = p.dealwearPrice || p.price || p.shopPrice || 0;
      const subtitle = p.category ? `SẢN PHẨM • ${p.category}` : (p.slug ? `SẢN PHẨM • ${p.slug.toUpperCase()}` : 'SẢN PHẨM');
      
      return {
        id: `prod-${p.id}`, 
        label: p.name, 
        category: 'Sản phẩm', 
        icon: Package, 
        image: img,
        price: price,
        path: `/products/${p.id}`, 
        meta: subtitle
      };
    }).slice(0, 8);
  })();

  const handleSelect = useCallback((item) => {
    navigate(item.path);
    onClose();
    setQuery('');
  }, [navigate, onClose]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      if (e.key === 'ArrowDown') {
        setSelectedIndex(i => (i + 1) % (results.length || 1));
        e.preventDefault();
      } else if (e.key === 'ArrowUp') {
        setSelectedIndex(i => (i - 1 + (results.length || 1)) % (results.length || 1));
        e.preventDefault();
      } else if (e.key === 'Enter' && results?.[selectedIndex]) {
        handleSelect(results[selectedIndex]);
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    globalThis.addEventListener('keydown', handleKeyDown);
    return () => globalThis.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, selectedIndex, handleSelect, onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: -10 }}
          className="relative w-full max-w-2xl bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Search Header Input */}
          <div className="flex items-center px-4 py-3.5 border-b border-gray-200 dark:border-neutral-800 bg-gray-50/50 dark:bg-neutral-900/50">
            <Search className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mr-3 shrink-0" />
            <input
              ref={(el) => { if (el && document.activeElement !== el) el.focus(); }}
              type="text"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
              placeholder="Nhập tên áo, quần, sản phẩm cần tìm..."
              aria-label="Tìm kiếm sản phẩm"
              className="flex-1 bg-transparent border-none text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-neutral-500 focus:ring-0 text-base font-medium outline-none"
            />
            {query ? (
              <button 
                type="button" 
                onClick={() => setQuery('')}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <button 
                type="button" 
                aria-label="Đóng bảng tìm kiếm" 
                onClick={onClose} 
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Results Container */}
          <div className="max-h-[55vh] overflow-y-auto custom-scrollbar p-2">
            {(() => {
              if (query) {
                if (results.length === 0) {
                  return (
                    <div className="py-12 text-center text-gray-400 dark:text-neutral-500">
                      <Package className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm font-medium">Không tìm thấy sản phẩm nào cho &quot;{query}&quot;</p>
                    </div>
                  );
                }
                return (
                  <div className="space-y-1">
                    {results.map((item, idx) => (
                      <button 
                        type="button"
                        key={item.id}
                        onClick={() => handleSelect(item)}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition text-left group border-l-4 ${
                          selectedIndex === idx 
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-gray-900 dark:text-white' 
                            : 'hover:bg-gray-100 dark:hover:bg-neutral-800/50 border-transparent text-gray-700 dark:text-neutral-300'
                        }`}
                      >
                        {/* Thumbnail Image / Icon */}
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
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${
                            selectedIndex === idx 
                              ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' 
                              : 'bg-gray-100 dark:bg-neutral-800 text-gray-400 border-gray-200 dark:border-neutral-700'
                          }`}>
                            <item.icon className="w-4 h-4" />
                          </div>
                        )}

                        {/* Title & Price */}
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
                          <p className="text-[11px] text-gray-500 dark:text-neutral-400 truncate mt-0.5">
                            {item.meta || item.category}
                          </p>
                        </div>

                        {/* Arrow Indicator */}
                        {selectedIndex === idx && (
                          <ArrowRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                );
              }

              return (
                <div className="py-10 px-4 text-center">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3">
                    <Zap className="w-5 h-5" />
                  </div>
                  <p className="text-gray-800 dark:text-neutral-200 font-medium text-sm mb-1">Tìm kiếm sản phẩm nhanh chóng</p>
                  <p className="text-gray-500 dark:text-neutral-400 text-xs">Gõ tên áo, quần, sản phẩm cần tìm...</p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {['Áo', 'Quần', 'Đầm / Váy', 'Giày & Dép'].map(tag => (
                      <button 
                        type="button" 
                        key={tag} 
                        onClick={() => setQuery(tag)} 
                        className="px-3 py-1 text-xs rounded-full bg-gray-100 dark:bg-neutral-800 text-gray-600 dark:text-neutral-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Footer Shortcuts */}
          <div className="px-4 py-2.5 bg-gray-50 dark:bg-neutral-950 border-t border-gray-200 dark:border-neutral-800 flex items-center justify-between text-[10px] font-bold text-gray-500 dark:text-neutral-400 uppercase tracking-wider">
            <div className="flex gap-3">
              <span className="flex items-center gap-1"><span className="px-1.5 py-0.5 rounded bg-gray-200 dark:bg-neutral-800 text-gray-700 dark:text-neutral-300 font-mono">⏎</span> SELECT</span>
              <span className="flex items-center gap-1"><span className="px-1.5 py-0.5 rounded bg-gray-200 dark:bg-neutral-800 text-gray-700 dark:text-neutral-300 font-mono">↑↓</span> NAVIGATE</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="px-1.5 py-0.5 rounded bg-gray-200 dark:bg-neutral-800 text-gray-700 dark:text-neutral-300 font-mono">ESC</span> CLOSE
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

CommandPalette.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};
