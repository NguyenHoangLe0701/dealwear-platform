/**
 * CommandPalette — Advanced search modal triggered by Cmd+K.
 * Searches across products, users, campaigns and settings.
 */
import PropTypes from 'prop-types';
import { useState, useEffect, useEffectEvent } from 'react';
import { 
  Search, X, Package, Users, Settings, 
  TrendingUp, ArrowRight, Zap, ShoppingBag
} from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { m, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useProducts } from '../../store/ProductContext';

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
    }, 500);
    return () => clearTimeout(handler);
  }, [query]);

  // Fetch API when debouncedQuery changes
  useEffect(() => {
    let active = true;
    const fetchSearch = async () => {
      if (!debouncedQuery) {
        setApiProducts([]);
        return;
      }
      const res = await fetchProductsApi({ keyword: debouncedQuery, page: 0, size: 5 });
      if (active && res.success) {
        setApiProducts(res.data.content || []);
      }
    };
    fetchSearch();
    return () => { active = false; };
  }, [debouncedQuery, fetchProductsApi]);

  // Search logic
  const results = (() => {
    if (!query) return [];
    
    const q = query.toLowerCase();
    
    const staticItems = [
      { id: 'nav-dashboard', label: 'Tổng quan hệ thống', category: 'Điều hướng', icon: Zap, path: '/admin/dashboard' },
      { id: 'nav-users', label: 'Quản lý người dùng', category: 'Hệ thống', icon: Users, path: '/admin/users' },
      { id: 'nav-settings', label: 'Cài đặt tài khoản', category: 'Hệ thống', icon: Settings, path: '/admin/settings' },
      { id: 'nav-reports', label: 'Báo cáo doanh thu', category: 'Phân tích', icon: TrendingUp, path: '/admin/reports' },
      { id: 'nav-secondhand', label: 'Hàng Secondhand', category: 'Kho hàng', icon: ShoppingBag, path: '/admin/secondhand' },
    ];

    const filteredStatic = staticItems.filter(item => 
      item.label.toLowerCase().includes(q) || 
      item.category.toLowerCase().includes(q)
    );

    const productItems = apiProducts.map(p => ({
        id: `prod-${p.id}`, 
        label: p.name, 
        category: 'Sản phẩm', 
        icon: Package, 
        path: `/products/${p.id}`, 
        meta: p.sku 
    }));

    return [...productItems, ...filteredStatic].slice(0, 8);
  })();

  const handleSelect = (item) => {
    navigate(item.path);
    onClose();
    setQuery('');
  };

  const onCloseEvent = useEffectEvent(() => onClose());
  const handleSelectEvent = useEffectEvent((item) => handleSelect(item));

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      if (e.key === 'ArrowDown') {
        setSelectedIndex(i => (i + 1) % results.length);
        e.preventDefault();
      } else if (e.key === 'ArrowUp') {
        setSelectedIndex(i => (i - 1 + results.length) % results.length);
        e.preventDefault();
      } else if (e.key === 'Enter' && results?.[selectedIndex]) {
        handleSelectEvent(results[selectedIndex]);
      } else if (e.key === 'Escape') {
        onCloseEvent();
      }
    };
    globalThis.addEventListener('keydown', handleKeyDown);
    return () => globalThis.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, selectedIndex]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4">
        {/* Backdrop */}
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-surface-900/80 backdrop-blur-sm"
        />

        {/* Modal */}
        <m.div
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          className="relative w-full max-w-2xl bg-surface-850 border border-surface-700/50 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden"
        >
          {/* Search Header */}
          <div className="flex items-center px-4 py-4 border-b border-surface-700/50">
            <Search className="w-5 h-5 text-surface-400 mr-3" />
            <input
              ref={(el) => { if (el && document.activeElement !== el) el.focus(); }}
              type="text"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
              placeholder="Tìm kiếm mọi thứ (Cmd+K)..."
              aria-label="Tìm kiếm mọi thứ"
              className="flex-1 bg-transparent border-none text-surface-100 placeholder:text-surface-500 focus:ring-0 text-lg"
            />
            <button type="button" aria-label="Đóng bảng tìm kiếm" onClick={onClose} className="p-1.5 rounded-lg text-surface-500 hover:text-surface-200 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Results Container */}
          <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
            {(() => {
              if (query) {
                if (results.length === 0) {
                  return (
                    <div className="p-12 text-center text-surface-500">
                      Không có kết quả nào cho "{query}"
                    </div>
                  );
                }
                return (
                  <div className="p-2">
                    {results.map((item, idx) => (
                      <button type="button"
                        key={item.id}
                        onClick={() => handleSelect(item)}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition text-left ${
                          selectedIndex === idx ? 'bg-brand-500/10 border-l-4 border-brand-500' : 'hover:bg-surface-800/50 border-l-4 border-transparent'
                        }`}
                      >
                        <div className={`p-2 rounded-lg ${selectedIndex === idx ? 'bg-brand-500/20 text-brand-400' : 'bg-surface-800 text-surface-400'}`}>
                           <item.icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                           <p className={`font-semibold truncate ${selectedIndex === idx ? 'text-white' : 'text-surface-200'}`}>{item.label}</p>
                           <p className="text-xs text-surface-500 uppercase tracking-widest mt-0.5">{item.category} {item.meta && `• ${item.meta}`}</p>
                        </div>
                        {selectedIndex === idx && (
                          <ArrowRight className="w-4 h-4 text-brand-400" />
                        )}
                      </button>
                    ))}
                  </div>
                );
              }

              return (
                <div className="p-8 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-surface-800 flex items-center justify-center mx-auto mb-4">
                     <Zap className="w-6 h-6 text-brand-400" />
                  </div>
                  <p className="text-surface-400 text-sm">Gõ để tìm nhanh sản phẩm, người dùng hoặc cài đặt...</p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2">
                     {['Báo cáo', 'Giày', 'Cài đặt'].map(tag => (
                       <button type="button" key={tag} onClick={() => setQuery(tag)} className="px-3 py-1 text-xs rounded-full bg-surface-800 text-surface-400 hover:text-white transition-colors">
                          #{tag}
                       </button>
                     ))}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Footer */}
          <div className="px-4 py-3 bg-surface-900/50 border-t border-surface-700/30 flex items-center justify-between text-[10px] font-bold text-surface-500 uppercase tracking-widest">
             <div className="flex gap-4">
                <span className="flex items-center gap-1"><span className="px-1.5 py-0.5 rounded bg-surface-800 border border-surface-700">⏎</span> Select</span>
                <span className="flex items-center gap-1"><span className="px-1.5 py-0.5 rounded bg-surface-800 border border-surface-700">↑↓</span> Navigate</span>
             </div>
             <div className="flex items-center gap-1">
                <span className="px-1.5 py-0.5 rounded bg-surface-800 border border-surface-700">ESC</span> Close
             </div>
          </div>
        </m.div>
      </div>
    </AnimatePresence>
  );
}

CommandPalette.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};
