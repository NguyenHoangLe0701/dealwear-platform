/**
 * Admin Header bar — search, notifications, user dropdown.
 * Redesigned for professional visual weight and clarity.
 */
import { Search, Menu, LogOut, User, Settings, ChevronDown } from 'lucide-react';
import Avatar from '../../components/ui/Avatar';
import Dropdown from '../../components/ui/Dropdown';
import NotificationBell from '../../components/common/NotificationBell';
import useAuth from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export default function AdminHeader({ onMenuToggle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-20 flex items-center gap-4 px-5 lg:px-8 h-[var(--header-height)] bg-surface-800/70 backdrop-blur-2xl border-b border-surface-700/40 shadow-[0_1px_3px_rgba(0,0,0,0.2)]">
      {/* Mobile menu button */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden p-2.5 rounded-xl text-surface-400 hover:text-surface-100 hover:bg-surface-700/60 transition-colors"
        aria-label="Mở menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Search bar — wider and more prominent */}
      <div className="flex-1 max-w-xl hidden sm:block">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-surface-500 group-focus-within:text-brand-400 transition-colors" />
          <input
            type="text"
            placeholder="Tìm kiếm sản phẩm, đơn hàng, người dùng..."
            className="w-full pl-11 pr-4 py-2.5 text-sm rounded-xl bg-surface-700/40 border border-surface-600/40 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500/60 focus:bg-surface-700/60 transition-all duration-200"
          />
          <kbd className="hidden xl:flex absolute right-3 top-1/2 -translate-y-1/2 items-center gap-0.5 px-2 py-0.5 text-[10px] font-medium text-surface-500 bg-surface-700/60 border border-surface-600/40 rounded-md">
            ⌘K
          </kbd>
        </div>
      </div>

      <div className="flex-1 sm:hidden" />

      {/* Right actions — better spacing and visual hierarchy */}
      <div className="flex items-center gap-2">
        <NotificationBell count={5} />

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
