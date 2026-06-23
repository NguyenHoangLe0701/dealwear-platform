/**
 * Sidebar navigation for Admin layout.
 * Collapsible, responsive (drawer on mobile).
 * Professional styling with clear visual hierarchy.
 */
import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import Logo from '../../components/common/Logo';
import adminMenuGroups from '../../constants/menuItems';
import useAuth from '../../hooks/useAuth';

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { user } = useAuth();
  const linkBase =
    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200';
  const linkInactive =
    'text-surface-400 hover:text-surface-100 hover:bg-surface-700/50';
  const linkActive =
    'text-white bg-gradient-to-r from-brand-600 to-brand-500 shadow-lg shadow-brand-500/20';

  const navContent = (
    <>
      {/* Logo */}
      <div className="flex items-center justify-between px-4 pt-6 pb-5">
        <NavLink to="/" className="flex-shrink-0 transition-opacity hover:opacity-80">
          <Logo collapsed={collapsed} role={user?.role} />
        </NavLink>
        {/* Mobile close button */}
        <button type="button"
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
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="px-4 py-4 border-t border-surface-700/40">
        {!collapsed && (
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-gradient-to-r from-brand-600/15 to-brand-500/10 border border-brand-500/20">
            <div className="w-8 h-8 rounded-lg bg-brand-500/20 flex items-center justify-center">
              <span className="text-xs font-bold text-brand-400">PRO</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-brand-300 truncate">Nâng cấp Pro</p>
              <p className="text-[10px] text-surface-500">Mở khóa tính năng</p>
            </div>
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
          group fixed top-0 left-0 z-50 h-screen flex flex-col
          bg-surface-850/95 backdrop-blur-xl border-r border-surface-700/40
          transition-all duration-300 ease-in-out
          lg:sticky lg:z-30

          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0

          ${collapsed ? 'w-[var(--sidebar-collapsed-width)]' : 'w-[var(--sidebar-width)]'}
        `}
      >
        {navContent}

        {/* Desktop floating collapse button */}
        <button type="button"
          onClick={() => setCollapsed((c) => !c)}
          className={`
            hidden lg:flex items-center justify-center
            absolute top-1/2 -translate-y-1/2 -right-3.5 w-7 h-7
            bg-surface-800 border border-surface-600 rounded-full
            text-surface-400 hover:text-brand-400 hover:border-brand-500/50
            transition-all duration-300 shadow-lg z-50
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
