import PropTypes from 'prop-types';
/**
 * Reusable Input component — text, password, search, with icons.
 */
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function Input({
  label,
  error,
  icon: Icon,
  type = 'text',
  className = '',
  id,
  rightElement,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  let inputType = type;
  if (isPassword) {
    inputType = showPassword ? 'text' : 'password';
  }

  let prClass = 'pr-3.5';
  if (isPassword && rightElement) prClass = 'pr-[72px]';
  else if (isPassword || rightElement) prClass = 'pr-10';

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-surface-300">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500 pointer-events-none" />
        )}
        <input
          id={id}
          type={inputType}
          className={`
            w-full rounded-lg border bg-surface-800/60 text-surface-100
            placeholder:text-surface-500 transition duration-200 text-sm
            focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500
            ${Icon ? 'pl-10' : 'pl-3.5'} 
            ${prClass} 
            py-2.5
            ${error ? 'border-danger-500/50' : 'border-surface-700 hover:border-surface-600'}
          `}
          {...props}
        />
        {rightElement && (
          <div className={`absolute ${isPassword ? 'right-10' : 'right-3'} top-1/2 -translate-y-1/2 flex items-center`}>
            {rightElement}
          </div>
        )}
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-500 hover:text-surface-300 transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
      {error && <p className="text-xs text-danger-400">{error}</p>}
    </div>
  );
}

Input.propTypes = {
  label: PropTypes.string,
  error: PropTypes.string,
  icon: PropTypes.elementType,
  type: PropTypes.string,
  className: PropTypes.string,
  id: PropTypes.string,
  rightElement: PropTypes.node,
};
