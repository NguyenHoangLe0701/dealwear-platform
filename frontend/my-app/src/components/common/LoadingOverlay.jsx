import PropTypes from 'prop-types';
import { useTheme } from '../../store/ThemeContext';
import logoDarkUrl from '../../assets/logo DW-04.png';
import logoLightUrl from '../../assets/logo DW-05.png';

export default function LoadingOverlay({ text = 'Đang xử lý...' }) {
  const { themeMode } = useTheme();

  return (
    <div className="fixed inset-0 z-[9999] bg-gradient-to-r from-surface-900/95 via-brand-500/15 to-surface-900/95 animate-gradient-x backdrop-blur-md flex items-center justify-center animate-fade-in">
      <div className="flex flex-col items-center">
        
        {/* Wrapper for the spinning ring and centered logo */}
        <div className="relative flex items-center justify-center w-48 h-48 md:w-56 md:h-56 mb-8">
          {/* Outer spinning ring - bolder and more vibrant */}
          <div className="absolute inset-0 border-[5px] border-surface-700/60 border-t-brand-500 shadow-[0_0_15px_var(--color-brand-500)] opacity-70 rounded-full animate-spin"></div>
          
          {/* Inner pulsing logo */}
          <div className="absolute flex items-center justify-center p-6 animate-pulse-glow w-full">
            <img 
              src={themeMode === 'dark' ? logoDarkUrl : logoLightUrl} 
              alt="DealWear Logo" 
              className="w-full h-auto block" 
            />
          </div>
        </div>
        
        {/* Loading text */}
        <p className="text-surface-100 font-semibold tracking-wider text-sm uppercase animate-pulse">
          {text}
        </p>
      </div>
    </div>
  );
}

LoadingOverlay.propTypes = {
  text: PropTypes.string,
};
