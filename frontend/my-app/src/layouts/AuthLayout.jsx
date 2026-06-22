/**
 * AuthLayout — split-screen layout for Login/Register pages.
 * Left panel: branding + gradient | Right panel: form content.
 * Fully separate from AdminLayout — no CSS conflicts.
 */
import { Outlet, Link, ScrollRestoration } from 'react-router-dom';
import Logo from '../components/common/Logo';
import { TrendingUp, Shield, Zap, ArrowLeft } from 'lucide-react';

const features = [
  { icon: TrendingUp, text: 'Kiếm hoa hồng hấp dẫn từ Shopee' },
  { icon: Shield, text: 'Nền tảng bảo mật, uy tín hàng đầu' },
  { icon: Zap, text: 'Theo dõi đơn hàng & thu nhập realtime' },
];

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <ScrollRestoration />
      {/* ──── Left Branding Panel ──── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-surface-950 sticky top-0 h-screen">
        {/* Animated gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-900/80 via-surface-950 to-brand-950" />
        <div className="absolute top-0 left-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-brand-600/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-16 w-full">
          <Link to="/" className="inline-block hover:opacity-80 transition-opacity w-max">
            <Logo className="mb-12" />
          </Link>

          <h1 className="text-4xl xl:text-5xl font-bold text-surface-100 leading-tight mb-6">
            Biến mỗi lượt click{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-brand-300">
              thành thu nhập
            </span>
          </h1>

          <p className="text-lg text-surface-400 mb-10 max-w-md leading-relaxed">
            DealWear giúp bạn tạo và quản lý hệ thống affiliate marketing Shopee một cách chuyên nghiệp nhất.
          </p>

          <div className="space-y-4">
            {features.map((f) => (
              <div
                key={f.text}
                className="flex items-center gap-4 px-5 py-3.5 rounded-xl bg-surface-800/40 border border-surface-700/30 backdrop-blur-sm"
              >
                <div className="w-10 h-10 rounded-lg bg-brand-500/15 flex items-center justify-center flex-shrink-0">
                  <f.icon className="w-5 h-5 text-brand-400" />
                </div>
                <span className="text-surface-200 text-sm font-medium">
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
          className="absolute top-6 right-6 lg:top-8 lg:right-12 flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-surface-300 hover:text-white bg-surface-800/30 hover:bg-surface-800/80 border border-surface-700/50 hover:border-brand-500/50 rounded-2xl backdrop-blur-md transition-all duration-300 shadow-lg shadow-black/10 hover:shadow-brand-500/10 group uppercase tracking-widest z-50"
        >
          <ArrowLeft className="w-4 h-4 text-surface-500 group-hover:text-brand-400 group-hover:-translate-x-1 transition-all duration-300" />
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
