import toast from 'react-hot-toast';

/**
 * Show luxury Sparkle Toast & trigger Haptic Vibration when user copies a discount voucher code.
 */
export function showVoucherCopySuccess(code, discountPercent) {
  // 1. Haptic Feedback for mobile devices
  if (typeof window !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate([30, 50, 30]);
    } catch {
      // Ignore vibration unsupported error
    }
  }

  // 2. Premium Luxury Custom Toast with Sparkles
  toast.custom(
    (t) => (
      <div
        className={`${
          t.visible ? 'animate-enter opacity-100 scale-100' : 'animate-leave opacity-0 scale-95'
        } transition-all duration-300 max-w-sm w-full bg-[#111827] text-white border border-emerald-500/50 shadow-2xl rounded-2xl pointer-events-auto flex items-center gap-3.5 p-4 z-[9999]`}
      >
        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black text-lg shrink-0">
          ✨
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-black uppercase tracking-wider text-emerald-400">
            Đã chép mã giảm giá!
          </p>
          <p className="text-xs text-gray-300 mt-0.5 truncate">
            Mã <strong className="text-white font-extrabold">{code}</strong> {discountPercent ? `(−${discountPercent}%)` : ''} đã sẵn sàng dán!
          </p>
        </div>
      </div>
    ),
    { duration: 2500 }
  );
}
