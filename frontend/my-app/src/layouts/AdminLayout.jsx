/**
 * AdminLayout — master layout for all /admin/* pages.
 * Composed of: Sidebar + Header + Content + Footer.
 * Fully scoped — no CSS leaks to future public pages.
 */
import { useState } from 'react';
import { Outlet, Navigate, ScrollRestoration } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import AdminHeader from './components/AdminHeader';
import AdminFooter from './components/AdminFooter';
import useAuth from '../hooks/useAuth';
import { usePageTracker } from '../hooks/usePageTracker';

export default function AdminLayout() {
  usePageTracker();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isInitializing } = useAuth();

  // Chờ verifyUser() hoàn thành trước khi render guard.
  // Dùng isInitializing (không phải loading) vì loading giờ chỉ dành cho OAuth2 redirect.
  if (isInitializing) return null;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'ROLE_ADMIN') {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-dvh bg-surface-900 admin-layout">
      <ScrollRestoration />
      {/* Sidebar */}
      <Sidebar
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-h-dvh min-w-0">
        <AdminHeader onMenuToggle={() => setMobileOpen((v) => !v)} />

        <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">
          <Outlet />
        </main>

        <AdminFooter />
      </div>
    </div>
  );
}
