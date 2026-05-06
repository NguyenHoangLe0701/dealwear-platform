import PropTypes from 'prop-types';
import { Zap } from 'lucide-react';

export default function Logo({ collapsed = false, className = '', role = 'Affiliate' }) {
  const displayRole = role?.replace('ROLE_', '') || 'Affiliate';
  
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/25">
        <Zap className="w-5 h-5 text-white" />
      </div>
      {!collapsed && (
        <div className="flex flex-col">
          <span className="text-[17px] font-bold text-surface-100 tracking-tight leading-none">
            DealWear
          </span>
          <span className={`text-[10px] font-semibold uppercase tracking-widest mt-0.5 ${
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
};
