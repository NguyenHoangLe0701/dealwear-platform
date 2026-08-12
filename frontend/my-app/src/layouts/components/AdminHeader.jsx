/**
 * Admin Header bar — search, notifications, user dropdown.
 * Redesigned for professional visual weight and clarity.
 */
import { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import {
  Search, Menu, LogOut, User, Settings, ChevronDown,
  Package, Users, Zap, TrendingUp, ShoppingBag, Home,
  Plus, X
} from 'lucide-react';
import Avatar from '../../components/ui/Avatar';
import Dropdown from '../../components/ui/Dropdown';
import NotificationHub from '../../components/common/NotificationHub';
import ComplaintHub from '../../components/common/ComplaintHub';
import SearchDropdown from '../../components/common/SearchDropdown';
import useAuth from '../../hooks/useAuth';
import { useProducts } from '../../store/ProductContext';
import { useNavigate } from 'react-router-dom';


export default function AdminHeader({ onMenuToggle }) {
  const { user, logout } = useAuth();
  const { fetchProductsApi } = useProducts();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [apiProducts, setApiProducts] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const searchRef = useRef(null);
  const inputRef = useRef(null);

  // Global Ctrl + K / Cmd + K shortcut to focus search input
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (inputRef.current) {
          inputRef.current.focus();
          setIsDropdownOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 500);
    return () => clearTimeout(handler);
  }, [query]);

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
        setSelectedIndex(0);
      }
    };
    fetchSearch();
    return () => { active = false; };
  }, [debouncedQuery, fetchProductsApi]);

  // Traditional search items
  const results = (() => {
    if (!query) return [];
    const q = query.toLowerCase();
    const staticItems = [
      { id: 'n-dash', label: 'Tổng quan', category: 'Điều hướng', icon: Zap, path: '/admin/dashboard' },
      { id: 'n-users', label: 'Người dùng', category: 'Hệ thống', icon: Users, path: '/admin/users' },
      { id: 'n-reports', label: 'Báo cáo', category: 'Hệ thống', icon: TrendingUp, path: '/admin/reports' },
      { id: 'n-2nd', label: 'Hàng Secondhand', category: 'Kho', icon: ShoppingBag, path: '/admin/secondhand' },
    ];
    
    const filteredStatic = staticItems.filter(i => 
      i.label.toLowerCase().includes(q) || i.category.toLowerCase().includes(q)
    );

    const productItems = apiProducts.map(p => ({ 
      id: `p-${p.id}`, 
      label: p.name, 
      category: 'Sản phẩm', 
      icon: Package, 
      path: `/admin/products?search=${encodeURIComponent(p.name)}` 
    }));

    return [...productItems, ...filteredStatic].slice(0, 6);
  })();

  // Handle outside click to close dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e) => {
    if (results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(i => (i + 1) % results.length);
      setIsDropdownOpen(true);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(i => (i - 1 + results.length) % results.length);
      setIsDropdownOpen(true);
    } else if (e.key === 'Enter') {
      handleSelect(results[selectedIndex]);
    } else if (e.key === 'Escape') {
      setIsDropdownOpen(false);
    }
  };

  const handleSelect = (item) => {
    if (item) {
      navigate(item.path);
      setQuery('');
      setIsDropdownOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-20 flex items-center gap-4 px-5 lg:px-8 h-[var(--header-height)] bg-surface-800/70 backdrop-blur-2xl border-b border-surface-700/40 shadow-[0_1px_3px_rgba(0,0,0,0.2)]">
      {/* Mobile menu button */}
      <button type="button"
        onClick={onMenuToggle}
        className="lg:hidden p-2.5 rounded-xl text-surface-400 hover:text-surface-100 hover:bg-surface-700/60 transition-colors"
        aria-label="Mở menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Search bar — Desktop & Mobile Overlay */}
      <div 
        className={`flex-1 transition-all duration-300 ${isMobileSearchOpen ? 'absolute inset-0 z-50 bg-surface-800/95 backdrop-blur-md px-4 flex items-center' : 'hidden sm:block mr-2 lg:mr-8'}`} 
        ref={searchRef}
      >
        <div className="relative group w-full max-w-5xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-surface-500 group-focus-within:text-brand-400 transition-colors" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setIsDropdownOpen(true); setSelectedIndex(0); }}
            onFocus={() => setIsDropdownOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="Tìm kiếm nhanh..."
            aria-label="Tìm kiếm nhanh"
            className="w-full h-[42px] pl-11 pr-16 text-[13px] rounded-xl bg-surface-700/20 border border-surface-700/50 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500/50 focus:bg-surface-700/40 transition duration-200"
          />
          
          {!isMobileSearchOpen && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <kbd className="hidden md:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono font-semibold text-surface-400 bg-surface-800/80 border border-surface-600/50 rounded-md">Ctrl K</kbd>
            </div>
          )}

          {isMobileSearchOpen && (
            <button type="button"
              onClick={() => { setIsMobileSearchOpen(false); setQuery(''); setIsDropdownOpen(false); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-surface-700/50 hover:bg-surface-600 rounded-lg text-surface-300 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          
          {isDropdownOpen && query && (
            <SearchDropdown 
              results={results} 
              selectedIndex={selectedIndex} 
              query={query}
              onSelect={(item) => { handleSelect(item); setIsMobileSearchOpen(false); }}
              onHover={setSelectedIndex}
            />
          )}
        </div>
      </div>

      <div className="flex-1 sm:hidden" />

      {/* Right actions — better spacing and visual hierarchy */}
      <div className="flex items-center gap-2.5">
        {/* Mobile Search Trigger */}
        <button type="button"
          className="sm:hidden p-2 text-surface-400 hover:text-brand-400 transition-colors"
          onClick={() => {
             setIsMobileSearchOpen(true);
             setTimeout(() => inputRef.current?.focus(), 100);
          }}
        >
          <Search className="w-5 h-5" />
        </button>
        {/* Nút Thêm Nhanh (Quick Add) */}
        <Dropdown
          trigger={
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 border border-surface-500 rounded-lg text-surface-200 hover:text-black transition-colors cursor-pointer">
              <Plus className="w-4 h-4" />
              <span className="text-[13px] font-bold">Tạo mới</span>
            </div>
          }
        >
          {(close) => (
            <>
              <Dropdown.Item icon={Package} onClick={() => { close(); navigate('/admin/products'); }}>Thêm Sản phẩm</Dropdown.Item>
              <Dropdown.Item icon={Zap} onClick={() => { close(); navigate('/admin/campaigns'); }}>Tạo Chiến dịch Affiliate</Dropdown.Item>
              <Dropdown.Item icon={User} onClick={() => { close(); navigate('/admin/users'); }}>Thêm Người dùng</Dropdown.Item>
            </>
          )}
        </Dropdown>

        {/* Hộp thư Hỗ trợ / Khiếu nại */}
        <ComplaintHub />

        <NotificationHub />

        {/* View Public Site Action */}
        <button type="button"
          onClick={() => navigate('/')}
          className="p-2.5 text-surface-400 hover:text-surface-100 transition duration-200 group"
          title="Trang Chủ Website"
        >
          <Home className="w-5 h-5 group-hover:scale-110 transition-transform" />
        </button>



        {/* Vertical separator */}
        <div className="hidden md:block w-px h-8 bg-surface-600/40 mx-1" />

        <Dropdown
          trigger={
            <div className="flex items-center gap-3 py-1.5 px-2 hover:bg-surface-700/50 transition duration-200 cursor-pointer group">
              <Avatar src={user?.avatarUrl} name={user?.fullName || 'Người dùng'} size="md" status="online" />
              <div className="hidden md:block text-left">
                <p className="text-sm font-semibold text-surface-100 leading-none">
                  {user?.fullName || 'Người dùng'}
                </p>
                <p className="text-xs text-surface-400 mt-1">
                  {user?.role === 'ROLE_ADMIN' ? 'Quản trị viên' : 'Affiliate'}
                </p>
              </div>
              <ChevronDown className="hidden md:block w-4 h-4 text-surface-500 group-hover:text-surface-300 transition-colors" />
            </div>
          }
        >
          {(close) => (
            <>
              <Dropdown.Item icon={User} onClick={() => { close(); navigate('/profile'); }}>
                Hồ sơ cá nhân
              </Dropdown.Item>
              <Dropdown.Item icon={Settings} onClick={() => { close(); navigate('/admin/settings'); }}>
                Cài đặt
              </Dropdown.Item>
              <Dropdown.Item icon={Home} onClick={() => { close(); navigate('/'); }}>
                Trang Chủ Website
              </Dropdown.Item>
              <Dropdown.Separator />
              <Dropdown.Item icon={LogOut} danger onClick={() => { close(); handleLogout(); }}>
                Đăng xuất
              </Dropdown.Item>
            </>
          )}
        </Dropdown>
      </div>
    </header>
  );
}

AdminHeader.propTypes = {
  onMenuToggle: PropTypes.func.isRequired,
};
