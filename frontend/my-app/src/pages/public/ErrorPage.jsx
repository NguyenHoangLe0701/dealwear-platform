import { useRouteError, Link } from 'react-router-dom';
import { Home, RefreshCcw, AlertTriangle } from 'lucide-react';

export default function ErrorPage() {
  const error = useRouteError();
  console.error(error);

  const is404 = error?.status === 404;

  return (
    <div className="min-h-screen bg-[#0a0a0c] flex items-center justify-center px-4 py-12">
      <div className="relative max-w-xl w-full text-center">
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-brand-500/10 rounded-full blur-[120px]" />
        
        <div className="relative z-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 mb-8 shadow-2xl">
            <AlertTriangle className="w-10 h-10 text-brand-400" />
          </div>
          
          <h1 className="text-5xl md:text-6xl font-black text-white uppercase tracking-tighter mb-4">
            {is404 ? '404' : 'Oops!'}
          </h1>
          
          <h2 className="text-xl md:text-2xl font-bold text-gray-400 mb-8 uppercase tracking-widest">
            {is404 ? 'Không tìm thấy trang' : 'Đã có lỗi xảy ra'}
          </h2>
          
          <p className="text-gray-500 dark:text-surface-400 mb-12 max-w-md mx-auto leading-relaxed">
            {is404 
              ? "Trang bạn đang tìm kiếm không tồn tại hoặc đã được chuyển sang địa chỉ mới."
              : "Chúng tôi xin lỗi vì sự bất tiện này. Vui lòng thử lại sau hoặc quay về trang chủ."}
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-brand-500 hover:bg-brand-600 text-white font-black uppercase tracking-[0.15em] rounded-2xl shadow-xl shadow-brand-500/20 transition-all active:scale-95 group"
            >
              <Home className="w-4 h-4" />
              Về trang chủ
            </Link>
            
            <button type="button"
              onClick={() => window.location.reload()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/5 hover:bg-white/10 text-white font-black uppercase tracking-[0.15em] rounded-2xl border border-white/10 transition-all active:scale-95"
            >
              <RefreshCcw className="w-4 h-4" />
              Thử lại
            </button>
          </div>
          {import.meta.env.MODE === 'development' && (
            <div className="mt-12 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-left overflow-auto max-h-40 scrollbar-none">
              <p className="text-xs font-mono text-red-400">
                {error?.statusText || error?.message}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
