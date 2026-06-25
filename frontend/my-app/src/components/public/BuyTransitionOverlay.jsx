/**
 * BuyTransitionOverlay — Fullscreen Lottie animation overlay
 * shown when user clicks "Mua ngay", then opens affiliate link.
 */
import { useEffect } from 'react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import PropTypes from 'prop-types';

export default function BuyTransitionOverlay({ onDone }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDone?.();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="fixed inset-0 z-[9999] bg-white flex flex-col items-center justify-center overlay-fade-in">
      <style>{`
        .overlay-fade-in {
          animation: overlayFadeIn 0.2s ease-out forwards;
        }
        @keyframes overlayFadeIn {
          from { opacity: 0; transform: scale(1.02); }
          to   { opacity: 1; transform: scale(1); }
        }
        @keyframes dotPulse {
          0%, 80%, 100% { opacity: 0.3; transform: scale(0.8); }
          40%            { opacity: 1;   transform: scale(1); }
        }
      `}</style>

      {/* Lottie animation */}
      <DotLottieReact
        src="https://lottie.host/98e829ca-3d40-4b44-a5cf-18d9c901a44d/u87o7uBu5v.lottie"
        loop
        autoplay
        style={{ width: 320, height: 320 }}
      />

      {/* Loading text */}
      <p className="mt-2 text-xs font-bold tracking-[0.2em] uppercase text-gray-400">
        Đang kết nối đối tác
      </p>

      {/* Animated dots */}
      <div className="flex gap-1.5 mt-3">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-indigo-500 block"
            style={{
              animation: `dotPulse 1.2s ease-in-out ${i * 0.2}s infinite`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

BuyTransitionOverlay.propTypes = {
  onDone: PropTypes.func,
};

