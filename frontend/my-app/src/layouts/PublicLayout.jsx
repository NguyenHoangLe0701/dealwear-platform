/**
 * PublicLayout — Master layout for all public-facing pages.
 * Completely independent from AdminLayout — no CSS leaks.
 */
import { useState, useEffect } from 'react';
import { Outlet, ScrollRestoration } from 'react-router-dom';
import PublicNavbar from './components/PublicNavbar';
import PublicFooter from './components/PublicFooter';
import LiveTickerBar from '../components/public/LiveTickerBar';
import CustomCursor from '../components/public/CustomCursor';
import MaintenanceView from '../components/public/MaintenanceView';
import useAuth from '../hooks/useAuth';
import api from '../services/api';

import AiSupportWidget from '../components/common/AiSupportWidget';
import CommandPalette from '../components/common/CommandPalette';
import { usePageTracker } from '../hooks/usePageTracker';

function evaluateMaintenanceState(data) {
  if (!data) return { active: false, warningInfo: null };
  if (data.isMaintenanceMode) return { active: true, warningInfo: null };
  
  if (data.isScheduledEnable && data.scheduledDate) {
    const sched = new Date(data.scheduledDate).getTime();
    if (!Number.isNaN(sched)) {
      if (Date.now() >= sched) {
        return { active: true, warningInfo: null };
      }
      const diffMs = sched - Date.now();
      if (diffMs > 0 && diffMs <= 60 * 60 * 1000) {
        const mins = Math.ceil(diffMs / (60 * 1000));
        const timeStr = new Date(sched).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        return { active: false, warningInfo: { minutes: mins, timeStr } };
      }
    }
  }
  return { active: false, warningInfo: null };
}

export default function PublicLayout() {
  usePageTracker();
  const { user, logout } = useAuth();
  const [isCmdKOpen, setIsCmdKOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCmdKOpen((prev) => !prev);
      }
    };
    globalThis.addEventListener('keydown', handleKeyDown);
    return () => globalThis.removeEventListener('keydown', handleKeyDown);
  }, []);

  const [warningInfo, setWarningInfo] = useState(null);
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
      const state = evaluateMaintenanceState(parsed);
      return state.active;
    } catch (e) {
      globalThis.console.error('Error parsing maintenance settings:', e);
      return false;
    }
  });

  useEffect(() => {
    // AbortController — hủy request khi component unmount, tránh setState trên unmounted component.
    const controller = new AbortController();

    const checkMaintenanceStatus = async () => {
      try {
        const res = await api.get('/auth/system-settings/maintenance', {
          signal: controller.signal // Truyền signal vào request
        });
        if (res.data) {
          const state = evaluateMaintenanceState(res.data);
          setIsMaintenance(state.active);
          setWarningInfo(state.warningInfo);
          localStorage.setItem('dealwear_maintenance_settings:v1', JSON.stringify(res.data));
        }
      } catch (err) {
        // Bỏ qua lỗi cancel khi component unmount — đây là hành vi bình thường
        if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
          globalThis.console.error('Error checking maintenance status from backend:', err);
        }
      }
    };
    checkMaintenanceStatus();

    const handleStorage = () => {
      const saved = localStorage.getItem('dealwear_maintenance_settings:v1');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const state = evaluateMaintenanceState(parsed);
          setIsMaintenance(state.active);
          setWarningInfo(state.warningInfo);
        } catch (e) {
          globalThis.console.error('Error handling storage parse:', e);
        }
      }
    };
    globalThis.addEventListener('storage', handleStorage);

    // Poll mỗi 60 giây thay vì 5 giây — maintenance mode thay đổi rất hiếm (chỉ khi admin cập nhật thủ công).
    // Giảm từ ~720 xuống ~60 request/giờ — giảm 12x tải không cần thiết.
    const timer = setInterval(checkMaintenanceStatus, 60_000);

    return () => {
      globalThis.removeEventListener('storage', handleStorage);
      clearInterval(timer);
      controller.abort(); // Hủy request đang chờ khi component unmount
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
      <ScrollRestoration />
      {warningInfo && (
        <div className="bg-amber-500 text-black px-4 py-2 text-center text-xs font-bold flex items-center justify-center gap-2 z-[99999] shadow-md animate-pulse">
          <span>⚠️ HỆ THỐNG SẼ BẢO TRÌ NÂNG CẤP TRONG {warningInfo.minutes} PHÚT NỮA (LÚC {warningInfo.timeStr}). VUI LÒNG HOÀN TẤT CÁC THAO TÁC!</span>
        </div>
      )}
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
      {/* Global Spotlight Search Palette (Ctrl+K) */}
      <CommandPalette isOpen={isCmdKOpen} onClose={() => setIsCmdKOpen(false)} />
    </div>
  );
}
