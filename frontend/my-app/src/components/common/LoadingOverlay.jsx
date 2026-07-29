import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { useTheme } from '../../store/ThemeContext';
import logoDarkUrl from '../../assets/logo DW-04.png';
import logoLightUrl from '../../assets/logo DW-05.png';

export default function LoadingOverlay({
  text = 'ĐANG XỬ LÝ...',
  fullScreen = true,
  className = '',
  size = 'normal',
}) {
  const { themeMode } = useTheme();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(t);
  }, []);

  const sizeClasses = {
    small: {
      ring: 'w-24 h-24 mb-4',
      logo: 'w-12 h-12',
      text: 'text-xs',
    },
    normal: {
      ring: 'w-32 h-32 md:w-40 md:h-40 mb-5',
      logo: 'w-16 h-16 md:w-20 md:h-20',
      text: 'text-xs md:text-sm',
    },
    large: {
      ring: 'w-40 h-40 md:w-48 md:h-48 mb-6',
      logo: 'w-20 h-20 md:w-24 md:h-24',
      text: 'text-sm md:text-base',
    },
  }[size] || {
    ring: 'w-32 h-32 md:w-40 md:h-40 mb-5',
    logo: 'w-16 h-16 md:w-20 md:h-20',
    text: 'text-xs md:text-sm',
  };

  const containerClasses = fullScreen
    ? `fixed inset-0 z-[9999] bg-white/60 dark:bg-surface-950/60 backdrop-blur-md flex items-center justify-center ${className}`
    : `py-20 md:py-28 flex items-center justify-center w-full ${className}`;

  return (
    <div
      style={{ transition: 'opacity 0.2s ease', opacity: visible ? 1 : 0 }}
      className={containerClasses}
    >
      <div className="flex flex-col items-center text-center select-none">
        {/* Wrapper for the spinning ring and centered logo */}
        <div className={`relative flex items-center justify-center ${sizeClasses.ring}`}>
          {/* Outer spinning ring */}
          <div className="absolute inset-0 border-[4px] border-gray-200/50 dark:border-surface-700/50 border-t-brand-500 dark:border-t-brand-400 rounded-full animate-spin" />

          {/* Inner pulsing logo */}
          <div className={`absolute flex items-center justify-center ${sizeClasses.logo}`}>
            <img
              loading="lazy"
              src={themeMode === 'dark' ? logoDarkUrl : logoLightUrl}
              alt="DealWear Logo"
              className="w-full h-auto block object-contain animate-pulse"
            />
          </div>
        </div>

        {/* Loading text */}
        {text && (
          <p className={`text-gray-600 dark:text-surface-300 font-extrabold tracking-[0.2em] uppercase ${sizeClasses.text}`}>
            {text}
          </p>
        )}
      </div>
    </div>
  );
}

LoadingOverlay.propTypes = {
  text: PropTypes.string,
  fullScreen: PropTypes.bool,
  className: PropTypes.string,
  size: PropTypes.oneOf(['small', 'normal', 'large']),
};
