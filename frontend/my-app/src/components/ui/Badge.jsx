import PropTypes from 'prop-types';

/**
 * Status Badge component with predefined color variants.
 */
const variants = {
  success: 'text-success-500',
  warning: 'text-warning-500',
  danger:  'text-danger-500',
  info:    'text-info-500',
  default: 'text-surface-400',
  brand:   'text-brand-500',
};

/** Map common status strings to visual variants */
const statusMap = {
  active: 'success',
  completed: 'success',
  paid: 'success',
  pending: 'warning',
  processing: 'info',
  scheduled: 'info',
  inactive: 'default',
  cancelled: 'danger',
  suspended: 'danger',
};

export default function Badge({
  children,
  variant,
  status,
  className = '',
  dot = false,
}) {
  const resolvedVariant = variant || statusMap[status] || 'default';

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        text-xs font-bold whitespace-nowrap shrink-0
        ${variants[resolvedVariant]}
        ${className}
      `}
    >
      {dot && (
        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
      )}
      {children}
    </span>
  );
}

Badge.propTypes = {
  children: PropTypes.node,
  variant: PropTypes.string,
  status: PropTypes.string,
  className: PropTypes.string,
  dot: PropTypes.bool,
};
