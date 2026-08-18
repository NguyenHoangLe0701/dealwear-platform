// eslint-disable-next-line no-unused-vars
import { m, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import logoDarkUrl from '../../assets/logo DW-04.png';
import logoLightUrl from '../../assets/logo DW-05.png';
import { useTheme } from '../../store/ThemeContext';
import useAuth from '../../hooks/useAuth';

export default function InitialLoader() {
  const { isInitializing } = useAuth();
  const { themeMode } = useTheme();

  // Thời gian tối thiểu 500ms — tránh hiệu ứng flash khi API trả về quá nhanh.
  // Loader tắt khi CẢ HAI điều kiện thỏa: auth init xong VÀ đã hiện đủ 500ms.
  const [minTimeDone, setMinTimeDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinTimeDone(true), 500);
    return () => clearTimeout(timer);
  }, []);

  // isInitializing = true: auth chưa xác minh xong
  // !minTimeDone = true: chưa qua thời gian tối thiểu
  // Hiện loader khi bất kỳ điều kiện nào còn true
  const isVisible = isInitializing || !minTimeDone;

  return (
    <AnimatePresence>
      {isVisible && (
        <m.div
          key="loader"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5, ease: "easeInOut" } }}
          className="fixed inset-0 z-[99999] bg-white/60 dark:bg-surface-950/60 backdrop-blur-md flex items-center justify-center"
        >
          <div className="flex flex-col items-center">
            
            {/* Wrapper for the spinning ring and centered logo */}
            <div className="relative flex items-center justify-center w-40 h-40 md:w-48 md:h-48 mb-6">
              {/* Outer spinning ring - elegant, thin, brand-colored top border */}
              <div className="absolute inset-0 border-[4px] border-gray-200/50 dark:border-surface-700/50 border-t-brand-500 dark:border-t-brand-400 rounded-full animate-spin"></div>
              
              {/* Inner pulsing logo */}
              <div className="absolute flex items-center justify-center w-20 h-20 md:w-24 md:h-24">
                <img loading="lazy" 
                  src={themeMode === 'dark' ? logoDarkUrl : logoLightUrl} 
                  alt="DealWear Logo" 
                  className="w-full h-auto block object-contain animate-pulse" 
                />
              </div>
            </div>
            
            {/* Loading text */}
            <p className="text-gray-600 dark:text-surface-300 font-bold tracking-widest text-sm uppercase">
              ĐANG TẢI...
            </p>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
