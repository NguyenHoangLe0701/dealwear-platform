/**
 * BuyTransitionOverlay — Ultra WOW 3D Glassmorphic Affiliate Transition Overlay
 * Connects DealWear ➔ Partner (Shopee/Lazada) with Cyber Energy Beam & 1.8s progress bar.
 */
import { useEffect, useState } from 'react';
import { ShieldCheck, ShoppingBag, Zap, CheckCircle2 } from 'lucide-react';
import PropTypes from 'prop-types';
import dwLogo from '../../assets/logo DW-03.png';
import shopeeLogo from '../../assets/Shopee.png';

export default function BuyTransitionOverlay({ onDone, partnerName = 'Shopee' }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const startTime = performance.now();
    const duration = 2500; // 2.5 seconds — premium UX standard
    let animFrameId = null;
    let timerId = null;

    const updateProgress = (currentTime) => {
      const elapsed = currentTime - startTime;
      const pct = Math.min(Math.round((elapsed / duration) * 100), 100);
      setProgress(pct);

      if (elapsed < duration) {
        animFrameId = requestAnimationFrame(updateProgress);
      } else {
        timerId = setTimeout(() => {
          onDone?.();
        }, 150);
      }
    };

    animFrameId = requestAnimationFrame(updateProgress);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onDone?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      if (animFrameId) cancelAnimationFrame(animFrameId);
      if (timerId) clearTimeout(timerId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onDone]);

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-950/85 backdrop-blur-2xl flex flex-col items-center justify-center p-4 overflow-hidden select-none overlay-fade-in">
      <style>{`
        .overlay-fade-in {
          animation: overlayFadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes overlayFadeIn {
          from { opacity: 0; backdrop-filter: blur(0px); }
          to   { opacity: 1; backdrop-filter: blur(24px); }
        }
        @keyframes beamFlow {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
        @keyframes particlePulse {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.3); opacity: 1; }
        }
        @keyframes orbGlow {
          0%, 100% { transform: scale(1) translate(0, 0); opacity: 0.35; }
          50% { transform: scale(1.25) translate(25px, -25px); opacity: 0.65; }
        }
      `}</style>

      {/* Ambient Cyber Orbs */}
      <div 
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-emerald-500/25 blur-[130px] pointer-events-none"
        style={{ animation: 'orbGlow 6s ease-in-out infinite' }}
      />
      <div 
        className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-orange-500/20 blur-[130px] pointer-events-none"
        style={{ animation: 'orbGlow 8s ease-in-out infinite 2s' }}
      />

      {/* Main Glassmorphic 3D Card */}
      <div className="relative z-10 w-full max-w-lg bg-slate-900/70 border border-slate-700/60 shadow-2xl shadow-emerald-950/50 rounded-3xl p-8 backdrop-blur-2xl flex flex-col items-center text-center space-y-6">
        
        {/* Top HMAC Security Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold tracking-wider uppercase shadow-inner">
          <ShieldCheck className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span>Bảo mật HMAC-SHA256 • Chuyển hướng an toàn</span>
        </div>

        {/* Brand Connection Beam (DealWear ⚡ Cyber Energy ⚡ Shopee) */}
        <div className="w-full flex items-center justify-between px-4 py-3">
          
          {/* DealWear Brand Node */}
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 p-0.5 shadow-lg shadow-emerald-500/30">
              <div className="w-full h-full bg-slate-950 rounded-[14px] overflow-hidden flex items-center justify-center">
                <img src={dwLogo} alt="DealWear" className="w-full h-full object-cover" />
              </div>
            </div>
            <span className="text-xs font-black tracking-wide text-white uppercase">DealWear</span>
          </div>

          {/* Cyber Energy Beam Connector */}
          <div className="flex-1 mx-4 relative flex items-center justify-center">
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden relative">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-slate-500 rounded-full transition-all duration-75"
                style={{ width: `${progress}%` }}
              />
              <div 
                className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.6)_50%,transparent_100%)] bg-[length:200%_100%]"
                style={{ animation: 'beamFlow 1.2s linear infinite' }}
              />
            </div>
            
            {/* Pulsing Center Icon */}
            <div className="absolute -top-3.5 bg-slate-900 border border-emerald-500/50 text-emerald-400 p-1.5 rounded-full shadow-lg shadow-emerald-500/20">
              <Zap className="w-4 h-4 fill-emerald-400 animate-bounce" />
            </div>
          </div>

          {/* Partner Brand Node (Shopee/Lazada) */}
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-600 to-slate-700 p-0.5 shadow-lg shadow-slate-800/30">
              <div className="w-full h-full bg-slate-950 rounded-[14px] overflow-hidden flex items-center justify-center">
                {partnerName.toLowerCase() === 'shopee' ? (
                  <img src={shopeeLogo} alt="Shopee" className="w-full h-full object-cover opacity-90 grayscale-[10%]" />
                ) : (
                  <ShoppingBag className="w-7 h-7 text-slate-400" />
                )}
              </div>
            </div>
            <span className="text-xs font-black tracking-wide text-slate-300 uppercase">{partnerName}</span>
          </div>

        </div>

        {/* Live Progress Bar & Percentage */}
        <div className="w-full space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span className="text-slate-400 uppercase tracking-widest text-[10px]">Đang kết nối đối tác</span>
            <span className="text-emerald-400 font-mono text-sm">{progress}%</span>
          </div>

          <div className="w-full h-2.5 bg-slate-800/80 rounded-full overflow-hidden p-0.5 border border-slate-700/50">
            <div 
              className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-slate-500 rounded-full transition-all duration-75 shadow-sm shadow-emerald-500/50"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Automated Coupon Apply Banner */}
        <div className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-800/50 border border-slate-700/40 text-[11px] text-slate-300 font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Đã tự động tối ưu ưu đãi & mã giảm giá tốt nhất</span>
        </div>

      </div>
    </div>
  );
}

BuyTransitionOverlay.propTypes = {
  onDone: PropTypes.func,
  partnerName: PropTypes.string,
};

