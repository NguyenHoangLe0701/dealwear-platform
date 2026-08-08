/**
 * Sidebar navigation for Admin layout.
 * Collapsible, responsive (drawer on mobile).
 * Professional styling with clear visual hierarchy.
 */
import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X, Bell, LogOut } from 'lucide-react';
import Logo from '../../components/common/Logo';
import Avatar from '../../components/ui/Avatar';
import adminMenuGroups from '../../constants/menuItems';
import useAuth from '../../hooks/useAuth';

const linkBase =
  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition duration-200';
const linkInactive =
  'text-surface-400 hover:text-surface-100 hover:bg-surface-700/50';
const linkActive =
  'text-white bg-linear-to-r from-brand-600 to-brand-500 shadow-lg shadow-brand-500/20';

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { user, logout } = useAuth();

  const navContent = (
    <>
      {/* Logo */}
      <div className="flex items-center justify-between px-4 pt-6 pb-5">
        <NavLink to="/" className="shrink-0 transition-opacity hover:opacity-80">
          <Logo collapsed={collapsed} role={user?.role} />
        </NavLink>
        {/* Mobile close button */}
        <button type="button"
          aria-label="Đóng menu"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-surface-400 hover:text-surface-100 hover:bg-surface-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-6 overflow-y-auto custom-scrollbar">
        {adminMenuGroups.map((group) => (
          <div key={group.group} className="space-y-1">
            {!collapsed && (
              <h3 className="px-3 text-xs font-bold uppercase tracking-wider text-surface-500 mb-2">
                {group.group}
              </h3>
            )}
            {group.items.map((item) => (
              <NavLink
                key={item.id}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `${linkBase} ${isActive ? linkActive : linkInactive} ${collapsed ? 'justify-center px-2' : ''}`
                }
                title={collapsed ? item.label : undefined}
              >
                <item.icon className="w-5 h-5 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Bottom section: Standard Dashboard User Profile & Actions */}
      <div className="px-3 py-3 border-t border-surface-700/40">
        {!collapsed ? (
          <div className="flex items-center justify-between p-2.5 rounded-2xl bg-surface-900/60 border border-surface-700/60 shadow-xs">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <Avatar src={user?.avatarUrl} name={user?.fullName || user?.username || 'Admin'} size="sm" status="online" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-surface-100 truncate">{user?.fullName || user?.username || 'Quản trị viên'}</p>
                <p className="text-[11px] text-surface-400 truncate">{user?.email || 'admin@dealwear.vn'}</p>
              </div>
            </div>
            <div className="flex items-center gap-0.5 shrink-0 ml-1">
              <NavLink
                to="/admin/notifications"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl text-surface-400 hover:text-brand-400 hover:bg-surface-800 transition relative"
                title="Thông báo"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
              </NavLink>
              <button
                type="button"
                onClick={() => logout && logout()}
                className="p-2 rounded-xl text-surface-400 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
                title="Đăng xuất"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-1">
            <Avatar src={user?.avatarUrl} name={user?.fullName || user?.username || 'Admin'} size="sm" status="online" />
            <NavLink
              to="/admin/notifications"
              onClick={() => setMobileOpen(false)}
              className="p-2.5 rounded-xl text-surface-400 hover:text-brand-400 hover:bg-surface-800 transition relative"
              title="Thông báo"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
            </NavLink>
            <button
              type="button"
              onClick={() => logout && logout()}
              className="p-2.5 rounded-xl text-surface-400 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
              title="Đăng xuất"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </>
  );

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <button type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Đóng menu"
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden border-none"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          group fixed top-0 left-0 z-50 h-dvh flex flex-col
          bg-surface-850/95 backdrop-blur-xl border-r border-surface-700/40
          transition duration-300 ease-in-out
          lg:sticky lg:z-30

          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0

          ${collapsed ? 'w-[var(--sidebar-collapsed-width)]' : 'w-[var(--sidebar-width)]'}
        `}
      >
        {navContent}

        {/* Desktop floating collapse button */}
        <button type="button"
          aria-label={collapsed ? 'Mở sidebar' : 'Thu gọn sidebar'}
          onClick={() => setCollapsed((c) => !c)}
          className={`
            hidden lg:flex items-center justify-center
            absolute top-1/2 -translate-y-1/2 -right-3.5 w-7 h-7
            bg-surface-800 border border-surface-600 rounded-full
            text-surface-400 hover:text-brand-400 hover:border-brand-500/50
            transition duration-300 shadow-lg z-50
            opacity-0 group-hover:opacity-100
          `}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </aside>
    </>
  );
}

Sidebar.propTypes = {
  collapsed: PropTypes.bool.isRequired,
  setCollapsed: PropTypes.func.isRequired,
  mobileOpen: PropTypes.bool.isRequired,
  setMobileOpen: PropTypes.func.isRequired,
};
