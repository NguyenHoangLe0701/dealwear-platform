/**
 * PublicLayout — Master layout for all public-facing pages.
 * Completely independent from AdminLayout — no CSS leaks.
 */
import { Outlet } from 'react-router-dom';
import PublicNavbar from './components/PublicNavbar';
import PublicFooter from './components/PublicFooter';

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-white flex flex-col overflow-x-hidden public-site-root">
      <PublicNavbar />
      <main className="flex-1 bg-white animate-page-enter">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}
