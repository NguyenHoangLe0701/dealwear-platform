/**
 * Admin Header bar — search, notifications, user dropdown.
 * Redesigned for professional visual weight and clarity.
 */
import { useState, useEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';
import { 
  Search, Menu, LogOut, User, Settings, ChevronDown,
  Package, Users, Zap, TrendingUp, ShoppingBag, Home,
  Plus, MessageSquare
} from 'lucide-react';
import Avatar from '../../components/ui/Avatar';
import Dropdown from '../../components/ui/Dropdown';
import NotificationHub from '../../components/common/NotificationHub';
import SearchDropdown from '../../components/common/SearchDropdown';
import useAuth from '../../hooks/useAuth';
import { useProducts } from '../../store/ProductContext';
import { useNavigate } from 'react-router-dom';


export default function AdminHeader({ onMenuToggle }) {
  const { user, logout } = useAuth();
  const { products } = useProducts();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const searchRef = useRef(null);
  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    const loadComplaints = () => {
      setComplaints(JSON.parse(localStorage.getItem('dealwear_complaints') || '[]'));
    };
    loadComplaints();
    globalThis.addEventListener('storage', loadComplaints);
    globalThis.addEventListener('complaint_added', loadComplaints);
    return () => {
      globalThis.removeEventListener('storage', loadComplaints);
      globalThis.removeEventListener('complaint_added', loadComplaints);
    };
  }, []);

  const unreadCount = complaints.filter(c => !c.read).length;

  // Traditional search items
  const results = useMemo(() => {
    if (!query) return [];
    const q = query.toLowerCase();
    const items = [
      ...products.map(p => ({ id: `p-${p.id}`, label: p.name, category: 'Sản phẩm', icon: Package, path: '/admin/products' })),
      { id: 'n-dash', label: 'Tổng quan', category: 'Điều hướng', icon: Zap, path: '/admin/dashboard' },
      { id: 'n-users', label: 'Người dùng', category: 'Hệ thống', icon: Users, path: '/admin/users' },
      { id: 'n-reports', label: 'Báo cáo', category: 'Hệ thống', icon: TrendingUp, path: '/admin/reports' },
      { id: 'n-2nd', label: 'Hàng Secondhand', category: 'Kho', icon: ShoppingBag, path: '/admin/secondhand' },
    ];
    return items.filter(i => i.label.toLowerCase().includes(q)).slice(0, 6);
  }, [query, products]);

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

      {/* Search bar — Traditional Dropdown Style */}
      <div className="flex-1 hidden sm:block mr-2 lg:mr-8" ref={searchRef}>
        <div className="relative group max-w-5xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-surface-500 group-focus-within:text-brand-400 transition-colors" />
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setIsDropdownOpen(true); setSelectedIndex(0); }}
            onFocus={() => setIsDropdownOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="Tìm kiếm nhanh..."
            className="w-full pl-11 pr-4 py-2.5 text-sm rounded-xl bg-surface-700/40 border border-surface-600/40 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500/60 focus:bg-surface-700/60 transition-all duration-200"
          />
          
          {isDropdownOpen && query && (
            <SearchDropdown 
              results={results} 
              selectedIndex={selectedIndex} 
              query={query}
              onSelect={handleSelect}
              onHover={setSelectedIndex}
            />
          )}
        </div>
      </div>

      <div className="flex-1 sm:hidden" />

      {/* Right actions — better spacing and visual hierarchy */}
      <div className="flex items-center gap-2">
        {/* Nút Thêm Nhanh (Quick Add) */}
        <Dropdown
          trigger={
            <button type="button" className="hidden sm:flex items-center gap-2 px-3 py-2 bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 rounded-xl transition-all duration-200">
              <Plus className="w-4 h-4" />
              <span className="text-sm font-semibold">Tạo mới</span>
            </button>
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
        <button type="button" 
          onClick={() => navigate('/admin/complaints')}
          className="p-2.5 rounded-xl text-surface-400 hover:text-surface-100 hover:bg-surface-700/50 transition-colors relative group" 
          title="Tin nhắn / Khiếu nại"
        >
          <MessageSquare className="w-5 h-5 group-hover:scale-110 transition-transform" />
          {unreadCount > 0 && (
            <motion.span 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold text-white bg-danger-500 rounded-full ring-2 ring-surface-800"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </motion.span>
          )}
        </button>

        <NotificationHub />

        {/* View Public Site Action */}
        <button type="button"
          onClick={() => navigate('/')}
          className="p-2.5 rounded-xl text-surface-400 hover:text-brand-400 hover:bg-brand-500/10 transition-all duration-200 group"
          title="Trang Chủ Website"
        >
          <Home className="w-5 h-5 group-hover:scale-110 transition-transform" />
        </button>



        {/* Vertical separator */}
        <div className="hidden md:block w-px h-8 bg-surface-600/40 mx-1" />

        <Dropdown
          trigger={
            <div className="flex items-center gap-3 py-1.5 px-2 rounded-xl hover:bg-surface-700/50 transition-all duration-200 cursor-pointer group">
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
              <Dropdown.Item icon={User} onClick={() => { close(); navigate('/admin/settings'); }}>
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
