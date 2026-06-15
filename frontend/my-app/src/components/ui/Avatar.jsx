import PropTypes from 'prop-types';
/**
 * User Avatar component with fallback initials + optional status dot.
 */
const sizeClasses = {
  sm: 'w-9 h-9 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
};

export default function Avatar({
  src,
  name = '',
  size = 'md',
  status,
  className = '',
}) {
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const statusColors = {
    online: 'bg-success-400',
    offline: 'bg-surface-500',
    busy: 'bg-danger-400',
  };

  const getFullSrc = (url) => {
    if (!url) return null;
    const cleanUrl = url.trim();
    if (cleanUrl.startsWith('/api')) {
      const baseUrl = import.meta.env.VITE_API_URL 
        ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
        : 'http://localhost:8080';
      return baseUrl + cleanUrl;
    }
    return cleanUrl;
  };

  const finalSrc = getFullSrc(src);

  return (
    <div className={`relative inline-flex flex-shrink-0 ${className}`}>
      {finalSrc ? (
        <img
          src={finalSrc}
          alt={name}
          className={`${sizeClasses[size]} rounded-full object-cover ring-2 ring-surface-600/50`}
        />
      ) : (
        <div
          className={`
            ${sizeClasses[size]} rounded-full
            bg-gradient-to-br from-brand-500 to-brand-600
            flex items-center justify-center font-semibold text-white
            ring-2 ring-surface-600/50
          `}
        >
          {initials || '?'}
        </div>
      )}
      {status && (
        <span
          className={`
            absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full
            border-2 border-surface-800 ${statusColors[status] || 'bg-surface-500'}
          `}
        />
      )}
    </div>
  );
}

Avatar.propTypes = {
  src: PropTypes.string,
  name: PropTypes.string,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  status: PropTypes.oneOf(['online', 'offline', 'busy']),
  className: PropTypes.string,
};
