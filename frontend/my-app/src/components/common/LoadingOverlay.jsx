import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { useTheme } from '../../store/ThemeContext';
import logoDarkUrl from '../../assets/logo DW-04.png';
import logoLightUrl from '../../assets/logo DW-05.png';

export default function LoadingOverlay({ text = 'ĐANG XỬ LÝ...' }) {
  const { themeMode } = useTheme();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(t);
  }, []);

  return (
    <div
      style={{ transition: 'opacity 0.2s ease', opacity: visible ? 1 : 0 }}
      className="fixed inset-0 z-[9999] bg-white/60 dark:bg-surface-950/60 backdrop-blur-md flex items-center justify-center"
    >
      <div className="flex flex-col items-center">

        {/* Wrapper for the spinning ring and centered logo */}
        <div className="relative flex items-center justify-center w-40 h-40 md:w-48 md:h-48 mb-6">
          {/* Outer spinning ring */}
          <div className="absolute inset-0 border-[4px] border-gray-200/50 dark:border-surface-700/50 border-t-brand-500 dark:border-t-brand-400 rounded-full animate-spin" />

          {/* Inner pulsing logo */}
          <div className="absolute flex items-center justify-center w-20 h-20 md:w-24 md:h-24">
            <img
              loading="lazy"
              src={themeMode === 'dark' ? logoDarkUrl : logoLightUrl}
              alt="DealWear Logo"
              className="w-full h-auto block object-contain animate-pulse"
            />
          </div>
        </div>

        {/* Loading text */}
        <p className="text-gray-600 dark:text-surface-300 font-bold tracking-widest text-sm uppercase">
          {text}
        </p>
      </div>
    </div>
  );
}

LoadingOverlay.propTypes = {
  text: PropTypes.string,
};
