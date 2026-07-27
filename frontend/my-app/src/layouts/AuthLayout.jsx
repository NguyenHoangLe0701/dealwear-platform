/**
 * AuthLayout — split-screen layout for Login/Register pages.
 * Left panel: branding + gradient | Right panel: form content.
 * Fully separate from AdminLayout — no CSS conflicts.
 */
import { useState, useEffect } from 'react';
import { Outlet, Link, ScrollRestoration } from 'react-router-dom';
import Logo from '../components/common/Logo';
import { TrendingUp, Shield, Zap, ArrowLeft } from 'lucide-react';
import MaintenanceView from '../components/public/MaintenanceView';
import useAuth from '../hooks/useAuth';
import api from '../services/api';

const features = [
  { icon: TrendingUp, text: 'Kiếm hoa hồng hấp dẫn từ Shopee' },
  { icon: Shield, text: 'Nền tảng bảo mật, uy tín hàng đầu' },
  { icon: Zap, text: 'Theo dõi đơn hàng & thu nhập realtime' },
];

export default function AuthLayout() {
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
    <div className="min-h-dvh flex flex-col lg:flex-row">
      <ScrollRestoration />
      {/* ──── Left Branding Panel ──── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#0A0A0B] sticky top-0 h-dvh">
        {/* Subtle glowing orbs */}
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-brand-500/20 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-brand-600/10 rounded-full blur-[150px] translate-x-1/3 translate-y-1/3" />
        
        {/* Delicate Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:48px_48px]" />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-20 w-full h-full">
          <Link to="/" className="inline-block hover:opacity-80 transition-opacity w-max mb-16">
            <div className="[&_span]:!text-white">
              <Logo isDarkTheme={true} />
            </div>
          </Link>

          <h1 className="text-4xl xl:text-5xl font-bold text-white leading-tight mb-6 tracking-tight">
            Biến mỗi lượt click<br/>
            <span className="text-transparent bg-clip-text bg-linear-to-r from-brand-400 to-emerald-400">
              thành thu nhập
            </span>
          </h1>

          <p className="text-lg text-zinc-400 mb-12 max-w-md leading-relaxed">
            DealWear giúp bạn tạo và quản lý hệ thống affiliate marketing Shopee một cách chuyên nghiệp nhất.
          </p>

          <div className="space-y-6">
            {features.map((f) => (
              <div key={f.text} className="flex items-center gap-5 group">
                <div className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center shrink-0 group-hover:bg-brand-500/20 group-hover:border-brand-500/30 transition-all duration-300 shadow-xl">
                  <f.icon strokeWidth={2.5} className="w-5 h-5 text-zinc-200 group-hover:text-brand-400 transition-colors duration-300" />
                </div>
                <span className="text-zinc-400 text-base font-medium group-hover:text-white transition-colors duration-300">
                  {f.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ──── Right Form Panel ──── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 lg:px-12 bg-surface-950 relative">
        <Link 
          to="/" 
          className="absolute top-6 right-6 lg:top-8 lg:right-12 flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-surface-300 hover:text-white bg-surface-800/30 hover:bg-surface-800/80 border border-surface-700/50 hover:border-brand-500/50 rounded-2xl backdrop-blur-md transition duration-300 shadow-lg shadow-black/10 hover:shadow-brand-500/10 group uppercase tracking-widest z-50"
        >
          <ArrowLeft className="w-4 h-4 text-surface-500 group-hover:text-brand-400 group-hover:-translate-x-1 transition duration-300" />
          Trang chủ Website
        </Link>
        
        {/* Content wrapper */}
        <div className="w-full max-w-md mt-6 lg:mt-0">
          <div className="lg:hidden mb-10 flex justify-center">
            <Link to="/" className="hover:opacity-80 transition-opacity">
              <Logo />
            </Link>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
