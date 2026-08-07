import PropTypes from 'prop-types';

import logoLight from '../../assets/logo DW-05.png';
import logoDark from '../../assets/logo DW-04.png';
import { useTheme } from '../../store/ThemeContext';

export default function Logo({ collapsed = false, className = '', role = 'Affiliate', isDarkTheme }) {
  const { themeMode } = useTheme();
  
  // Nếu prop isDarkTheme được truyền cụ thể, ưu tiên dùng nó.
  // Nếu không, tự động lấy theo giao diện Sáng/Tối của hệ thống (themeMode).
  const effectivelyDark = isDarkTheme ?? (themeMode === 'dark');
  const logoSrc = effectivelyDark ? logoDark : logoLight;
  const displayRole = role?.replace('ROLE_', '') || 'Affiliate';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img loading="lazy" 
        src={logoSrc} 
        alt="DealWear Logo" 
        className={`object-contain rounded-full transition duration-300 ${collapsed ? 'h-10 w-10' : 'h-[60px] w-[60px]'}`}
      />
      {!collapsed && (
        <div className="flex flex-col justify-center pt-1">
          <span className="text-[20px] font-black text-surface-100 tracking-tight leading-none">
            DealWear
          </span>
          <span className={`text-[11px] font-bold uppercase tracking-widest mt-1 ${
            displayRole === 'ADMIN' ? 'text-warning-400' : 'text-brand-400'
          }`}>
            {displayRole}
          </span>
        </div>
      )}
    </div>
  );
}

Logo.propTypes = {
  collapsed: PropTypes.bool,
  className: PropTypes.string,
  role: PropTypes.string,
  isDarkTheme: PropTypes.bool,
};
