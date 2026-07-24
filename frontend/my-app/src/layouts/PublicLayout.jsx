/**
 * PublicLayout — Master layout for all public-facing pages.
 * Completely independent from AdminLayout — no CSS leaks.
 */
import { useState, useEffect } from 'react';
import { Outlet, ScrollRestoration } from 'react-router-dom';
import PublicNavbar from './components/PublicNavbar';
import PublicFooter from './components/PublicFooter';
import LiveTickerBar from '../components/public/LiveTickerBar';
import InitialLoader from '../components/public/InitialLoader';
import CustomCursor from '../components/public/CustomCursor';
import MaintenanceView from '../components/public/MaintenanceView';
import useAuth from '../hooks/useAuth';
import api from '../services/api';

import AiSupportWidget from '../components/common/AiSupportWidget';

export default function PublicLayout() {
  const { user, logout } = useAuth();
  const [isMaintenance, setIsMaintenance] = useState(() => {
    const saved = localStorage.getItem('dealwear_maintenance_settings:v1');
    try {
      const parsed = saved ? JSON.parse(saved) : null;
      if (!saved) {
        localStorage.setItem('dealwear_maintenance_settings:v1', JSON.stringify({
          isMaintenanceMode: false,
          isScheduledEnable: false,
          scheduledDate: '2026-06-30T00:00',
          targetDate: '2026-06-30T14:08',
          message: 'Hệ thống DealWear Affiliate đang thực hiện nâng cấp cơ sở hạ tầng nhằm nâng cao chất lượng dịch vụ và tính bảo mật.'
        }));
        return false;
      }
      if (parsed) {
        if (parsed.isMaintenanceMode) return true;
        if (parsed.isScheduledEnable && parsed.scheduledDate) {
          const sched = new Date(parsed.scheduledDate).getTime();
          if (!Number.isNaN(sched) && Date.now() >= sched) return true;
        }
      }
      return false;
    } catch (e) {
      globalThis.console.error('Error parsing maintenance settings:', e);
      return false;
    }
  });

  useEffect(() => {
    const checkMaintenanceStatus = async () => {
      try {
        const res = await api.get('/auth/system-settings/maintenance');
        if (res.data) {
          let active = !!res.data.isMaintenanceMode;
          if (!active && res.data.isScheduledEnable && res.data.scheduledDate) {
            const sched = new Date(res.data.scheduledDate).getTime();
            if (!Number.isNaN(sched) && Date.now() >= sched) active = true;
          }
          setIsMaintenance(active);
          localStorage.setItem('dealwear_maintenance_settings:v1', JSON.stringify(res.data));
        }
      } catch (err) {
        globalThis.console.error('Error checking maintenance status from backend:', err);
      }
    };
    checkMaintenanceStatus();

    const handleStorage = () => {
      const saved = localStorage.getItem('dealwear_maintenance_settings:v1');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed) {
            let active = !!parsed.isMaintenanceMode;
            if (!active && parsed.isScheduledEnable && parsed.scheduledDate) {
              const sched = new Date(parsed.scheduledDate).getTime();
              if (!Number.isNaN(sched) && Date.now() >= sched) active = true;
            }
            setIsMaintenance(active);
          }
        } catch (e) {
          globalThis.console.error('Error handling storage parse:', e);
        }
      }
    };
    globalThis.addEventListener('storage', handleStorage);

    // BỘ THĂM DÒ HẸN GIỜ ĐỂ TỰ ĐỘNG BẬT KHI ĐÚNG GIỜ
    const timer = setInterval(() => {
      const saved = localStorage.getItem('dealwear_maintenance_settings:v1');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed && !parsed.isMaintenanceMode && parsed.isScheduledEnable && parsed.scheduledDate) {
            const sched = new Date(parsed.scheduledDate).getTime();
            if (!Number.isNaN(sched) && Date.now() >= sched) {
              setIsMaintenance(true);
            }
          }
        } catch (e) {
          globalThis.console.error('Error parsing storage in timer:', e);
        }
      }
    }, 5000);

    return () => {
      globalThis.removeEventListener('storage', handleStorage);
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (isMaintenance && user && user.role !== 'ROLE_ADMIN') {
      logout();
    }
  }, [isMaintenance, user, logout]);

  if (isMaintenance && user?.role !== 'ROLE_ADMIN') {
    return <MaintenanceView />;
  }

  return (
    <div className="min-h-dvh bg-white dark:bg-surface-900 flex flex-col overflow-x-hidden public-site-root cursor-default">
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
      {/* Floating AI CSKH Widget 24/7 */}
      <AiSupportWidget />
    </div>
  );
}
