/**
 * PublicLayout — Master layout for all public-facing pages.
 * Completely independent from AdminLayout — no CSS leaks.
 */
import { Outlet, ScrollRestoration } from 'react-router-dom';
import PublicNavbar from './components/PublicNavbar';
import PublicFooter from './components/PublicFooter';
import LiveTickerBar from '../components/public/LiveTickerBar';
import InitialLoader from '../components/public/InitialLoader';
import CustomCursor from '../components/public/CustomCursor';

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-white dark:bg-surface-900 flex flex-col overflow-x-hidden public-site-root cursor-default">
      <CustomCursor />
      <InitialLoader />
      <ScrollRestoration />
      {/* Live Deals Ticker — fixed at very top */}
      <LiveTickerBar />
      <PublicNavbar />
      {/* pt-[86px]: 30px ticker + 56px navbar (straight, no gap) */}
      <main className="flex-1 bg-white dark:bg-surface-900 pt-[86px] animate-page-enter">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}
